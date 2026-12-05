import re
from datetime import datetime, timezone
from difflib import SequenceMatcher
from typing import Optional
import feedparser
import httpx
from bs4 import BeautifulSoup
from sqlalchemy.orm import Session

from app.models import Article
from app.services.intelligence import classify_category, score_importance

FEED_SOURCES = [
    {"name": "arXiv cs.AI", "url": "https://export.arxiv.org/api/query?search_query=cat:cs.AI&sortBy=submittedDate&sortOrder=descending&max_results=5", "default_cat": "AI research and scientific papers"},
    {"name": "arXiv cs.LG", "url": "https://export.arxiv.org/api/query?search_query=cat:cs.LG&sortBy=submittedDate&sortOrder=descending&max_results=5", "default_cat": "Machine learning and deep learning"},
    {"name": "arXiv cs.CL", "url": "https://export.arxiv.org/api/query?search_query=cat:cs.CL&sortBy=submittedDate&sortOrder=descending&max_results=5", "default_cat": "AI models and LLMs"},
    {"name": "Hugging Face Blog", "url": "https://huggingface.co/blog/feed.xml", "default_cat": "Open-source AI"},
    {"name": "OpenAI News", "url": "https://openai.com/news/rss.xml", "default_cat": "AI models and LLMs"},
    {"name": "Google DeepMind", "url": "https://deepmind.google/blog/rss.xml", "default_cat": "AI research and scientific papers"},
    {"name": "MIT Technology Review AI", "url": "https://www.technologyreview.com/topic/artificial-intelligence/feed", "default_cat": "AI startups and business"},
    {"name": "TechCrunch AI", "url": "https://techcrunch.com/category/artificial-intelligence/feed/", "default_cat": "AI startups and business"},
]


def slugify(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9\s-]", "", text.lower()).strip()
    s = re.sub(r"[\s_-]+", "-", s)
    return s[:120] or "ai-update"


def clean_html(raw: str) -> str:
    if not raw:
        return ""
    soup = BeautifulSoup(raw, "html.parser")
    text = " ".join(soup.get_text(" ").split())
    return text


def two_line_summary(text: str, max_len: int = 240) -> str:
    cleaned = clean_html(text)
    if not cleaned:
        return "Summary unavailable in source feed. Open the original source for full details."
    if len(cleaned) <= max_len:
        return cleaned
    cut = cleaned[:max_len].rsplit(" ", 1)[0]
    return f"{cut}..."


def parse_published(entry) -> datetime:
    for attr in ("published_parsed", "updated_parsed"):
        val = getattr(entry, attr, None)
        if val:
            try:
                return datetime(*val[:6], tzinfo=timezone.utc)
            except Exception:
                pass
    return datetime.now(timezone.utc)


def is_duplicate_title(new_title: str, existing_titles: list[str], threshold: float = 0.86) -> bool:
    norm_new = re.sub(r"\s+", " ", new_title.lower().strip())
    for existing in existing_titles:
        norm_ex = re.sub(r"\s+", " ", existing.lower().strip())
        if norm_new == norm_ex:
            return True
        if SequenceMatcher(None, norm_new, norm_ex).ratio() >= threshold:
            return True
    return False


async def run_ingestion_pipeline(db: Session, max_per_source: int = 5) -> dict:
    existing_urls = {row[0] for row in db.query(Article.source_url).all()}
    existing_titles = [row[0] for row in db.query(Article.title).all()]
    existing_slugs = {row[0] for row in db.query(Article.slug).all()}

    inserted = 0
    duplicates_skipped = 0
    errors: list[str] = []

    async with httpx.AsyncClient(timeout=12.0, follow_redirects=True, headers={"User-Agent": "ORBIT-AI-Radar/1.0"}) as client:
        for src in FEED_SOURCES:
            try:
                resp = await client.get(src["url"])
                if resp.status_code >= 400:
                    errors.append(f"{src['name']}: HTTP {resp.status_code}")
                    continue
                parsed = feedparser.parse(resp.text)
                for entry in parsed.entries[:max_per_source]:
                    title = (getattr(entry, "title", "") or "").strip()
                    link = (getattr(entry, "link", "") or "").strip()
                    if not title or not link:
                        continue
                    if link in existing_urls or is_duplicate_title(title, existing_titles):
                        duplicates_skipped += 1
                        continue

                    raw_summary = getattr(entry, "summary", "") or getattr(entry, "description", "")
                    summary = two_line_summary(raw_summary)
                    category = classify_category(title, summary) or src["default_cat"]
                    score = score_importance(title, summary, src["name"])
                    published_at = parse_published(entry)

                    base_slug = slugify(title)
                    slug = base_slug
                    idx = 1
                    while slug in existing_slugs:
                        slug = f"{base_slug}-{idx}"
                        idx += 1

                    article = Article(
                        title=title[:500],
                        slug=slug,
                        source=src["name"],
                        source_url=link[:1000],
                        published_at=published_at,
                        category=category,
                        importance_score=score,
                        summary=summary,
                        content_raw=clean_html(raw_summary)[:4000],
                        tags=[src["name"], category.split(" ")[0]],
                        is_demo=False,
                    )
                    db.add(article)
                    existing_urls.add(link)
                    existing_titles.append(title)
                    existing_slugs.add(slug)
                    inserted += 1
            except Exception as exc:
                errors.append(f"{src['name']}: {type(exc).__name__}")

    if inserted > 0:
        db.commit()

    return {
        "inserted": inserted,
        "duplicates_skipped": duplicates_skipped,
        "sources_checked": len(FEED_SOURCES),
        "errors": errors,
    }
