from collections import Counter
from datetime import datetime, timedelta, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import desc, or_
from sqlalchemy.orm import Session

from app.auth import get_current_user_id
from app.config import get_settings
from app.database import get_db
from app.models import (
    Article,
    Bookmark,
    DailyActivity,
    GlossaryTerm,
    LearningModule,
    LearningProgress,
    Tool,
    WeeklyReport,
)
from app.schemas import (
    ArticleOut,
    AskAssistantRequest,
    AskAssistantResponse,
    BookmarkCreate,
    BookmarkOut,
    DailyChallengeSubmit,
    DashboardOut,
    ExplanationLevel,
    GlossaryCreate,
    GlossaryOut,
    KnowledgeStatsOut,
    LearningModuleOut,
    ProgressCreate,
    ToolOut,
    WeeklyReportOut,
)
from app.services.ingestion import FEED_SOURCES, run_ingestion_pipeline
from app.services.intelligence import (
    CATEGORIES,
    adapt_summary_for_level,
    answer_followup_question,
    generate_learning_module_content,
)

router = APIRouter(prefix="/api", tags=["ORBIT"])


def _normalize_level(level: str) -> str:
    return "advanced" if level == "expert" else level


def _enrich_article(
    article: Article, bookmarked_ids: set[int], completed_ids: set[int], level: str = "intermediate"
) -> ArticleOut:
    return ArticleOut(
        id=article.id,
        title=article.title,
        slug=article.slug,
        source=article.source,
        source_url=article.source_url,
        published_at=article.published_at,
        category=article.category,
        importance_score=article.importance_score,
        summary=adapt_summary_for_level(article.summary, article.category, level),
        tags=article.tags or [],
        is_demo=article.is_demo,
        is_bookmarked=article.id in bookmarked_ids,
        is_completed=article.id in completed_ids,
        created_at=article.created_at,
    )


def _user_sets(db: Session, user_id: str) -> tuple[set[int], set[int]]:
    bookmarked = {b[0] for b in db.query(Bookmark.article_id).filter(Bookmark.user_id == user_id).all()}
    completed = {p[0] for p in db.query(LearningProgress.article_id).filter(LearningProgress.user_id == user_id).all()}
    return bookmarked, completed


def _record_daily_activity(db: Session, user_id: str, reads: int = 0, modules: int = 0, quizzes: int = 0) -> None:
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    act = (
        db.query(DailyActivity)
        .filter(DailyActivity.user_id == user_id, DailyActivity.activity_date == today_str)
        .first()
    )
    if not act:
        act = DailyActivity(
            user_id=user_id,
            activity_date=today_str,
            articles_read=reads,
            modules_completed=modules,
            quizzes_passed=quizzes,
        )
        db.add(act)
    else:
        act.articles_read += reads
        act.modules_completed += modules
        act.quizzes_passed += quizzes


def _compute_streak(db: Session, user_id: str) -> tuple[int, int]:
    rows = db.query(DailyActivity).filter(DailyActivity.user_id == user_id).order_by(desc(DailyActivity.activity_date)).all()
    if not rows:
        return 0, 0
    active_dates = sorted(
        {r.activity_date for r in rows if (r.articles_read + r.modules_completed + r.quizzes_passed) > 0}
    )
    if not active_dates:
        return 0, 0

    # Current streak
    active_set = set(active_dates)
    today = datetime.now(timezone.utc).date()
    current = 0
    cursor = today
    if cursor.strftime("%Y-%m-%d") not in active_set:
        cursor = today - timedelta(days=1)
    while cursor.strftime("%Y-%m-%d") in active_set:
        current += 1
        cursor -= timedelta(days=1)

    # Longest streak
    longest = 1
    run = 1
    parsed = [datetime.strptime(d, "%Y-%m-%d").date() for d in active_dates]
    for i in range(1, len(parsed)):
        if (parsed[i] - parsed[i - 1]).days == 1:
            run += 1
            longest = max(longest, run)
        else:
            run = 1

    return current, max(longest, current)


def _compute_xp_and_rank(db: Session, user_id: str, streak: int) -> tuple[int, str, int]:
    rows = db.query(DailyActivity).filter(DailyActivity.user_id == user_id).all()
    reads = sum(r.articles_read for r in rows)
    mods = sum(r.modules_completed for r in rows)
    quizzes = sum(r.quizzes_passed for r in rows)
    xp = reads * 10 + mods * 50 + quizzes * 40 + streak * 25
    tiers = [
        (0, "Cadet", 200),
        (200, "Orbital Analyst", 500),
        (500, "Signal Architect", 1000),
        (1000, "Mission Specialist", 2000),
        (2000, "Chief AI Strategist", 5000),
    ]
    rank_title = "Cadet"
    next_xp = 200
    for threshold, title, nxt in tiers:
        if xp >= threshold:
            rank_title = title
            next_xp = nxt
    return xp, rank_title, next_xp


@router.get("/health")
def health():
    settings = get_settings()
    return {
        "status": "ok",
        "app": "ORBIT",
        "demo_mode": settings.is_demo_llm,
        "llm_provider": settings.llm_provider,
    }


@router.get("/categories")
def list_categories():
    return {"categories": CATEGORIES}


@router.get("/sources")
def list_sources():
    return [{"name": s["name"], "default_cat": s["default_cat"]} for s in FEED_SOURCES]


@router.get("/dashboard", response_model=DashboardOut)
def get_dashboard(
    level: str = Query("intermediate"),
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    settings = get_settings()
    bookmarked_ids, completed_ids = _user_sets(db, user_id)

    top_arts = db.query(Article).order_by(desc(Article.importance_score), desc(Article.published_at)).limit(8).all()
    research_arts = (
        db.query(Article)
        .filter(Article.category.in_(["AI research and scientific papers", "Machine learning and deep learning"]))
        .order_by(desc(Article.published_at))
        .limit(4)
        .all()
    )
    model_arts = (
        db.query(Article)
        .filter(Article.category.in_(["AI models and LLMs", "Multimodal AI", "Open-source AI"]))
        .order_by(desc(Article.published_at))
        .limit(4)
        .all()
    )
    recent_tools = db.query(Tool).order_by(Tool.id.asc()).limit(4).all()

    all_tags = Counter()
    for a in db.query(Article).all():
        for tag in (a.tags or []):
            all_tags[tag] += 1
    trending = [{"name": tag, "mentions": count} for tag, count in all_tags.most_common(6)]

    recommended = next((a for a in top_arts if a.id not in completed_ids), top_arts[0] if top_arts else None)

    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    today_act = (
        db.query(DailyActivity)
        .filter(DailyActivity.user_id == user_id, DailyActivity.activity_date == today_str)
        .first()
    )
    streak, longest_streak = _compute_streak(db, user_id)

    briefing_points = [
        f"{a.title} ({a.source}) — Importance {int(a.importance_score)}/100"
        for a in top_arts[:3]
    ]

    norm_level = _normalize_level(level)
    briefing_by_level = {
        "beginner": "Today's focus: AI models are learning to double-check their own work, connect to apps more easily, and run on smaller hardware.",
        "intermediate": "Reasoning efficiency, standardized agent protocols, and open-weight distillation lead today's intelligence cycle.",
        "advanced": "Test-time compute scaling (RLVR/GRPO), Hopper FP8 kernel pipelining, and MCP tool-use topologies dominate frontier systems.",
    }

    return DashboardOut(
        demo_mode=any(a.is_demo for a in top_arts) or settings.is_demo_llm,
        llm_provider=settings.llm_provider,
        briefing_headline=briefing_by_level.get(norm_level, briefing_by_level["intermediate"]),
        briefing_points=briefing_points,
        top_developments=[_enrich_article(a, bookmarked_ids, completed_ids, norm_level) for a in top_arts],
        trending_technologies=trending,
        research_breakthroughs=[_enrich_article(a, bookmarked_ids, completed_ids, norm_level) for a in research_arts],
        new_models=[_enrich_article(a, bookmarked_ids, completed_ids, norm_level) for a in model_arts],
        recent_tools=[ToolOut.model_validate(t) for t in recent_tools],
        recommended_learning=_enrich_article(recommended, bookmarked_ids, completed_ids, norm_level) if recommended else None,
        daily_progress={
            "streak_days": streak,
            "today_modules": today_act.modules_completed if today_act else 0,
            "today_reads": today_act.articles_read if today_act else 0,
            "total_completed": len(completed_ids),
            "daily_goal": 2,
        },
    )


@router.get("/articles", response_model=list[ArticleOut])
def list_articles(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    date_range: str = Query("all"),  # 24h | 7d | 30d | all
    sort: str = Query("importance"),  # importance | recent
    level: str = Query("intermediate"),
    limit: int = Query(50, ge=1, le=200),
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    bookmarked_ids, completed_ids = _user_sets(db, user_id)
    q = db.query(Article)

    if category and category != "All":
        q = q.filter(Article.category == category)

    if search:
        pattern = f"%{search.strip()}%"
        q = q.filter(or_(Article.title.ilike(pattern), Article.summary.ilike(pattern), Article.source.ilike(pattern)))

    now = datetime.now(timezone.utc)
    if date_range == "24h":
        q = q.filter(Article.published_at >= now - timedelta(hours=24))
    elif date_range == "7d":
        q = q.filter(Article.published_at >= now - timedelta(days=7))
    elif date_range == "30d":
        q = q.filter(Article.published_at >= now - timedelta(days=30))

    if sort == "recent":
        q = q.order_by(desc(Article.published_at))
    else:
        q = q.order_by(desc(Article.importance_score), desc(Article.published_at))

    articles = q.limit(limit).all()
    return [_enrich_article(a, bookmarked_ids, completed_ids, level) for a in articles]


@router.get("/articles/{article_id}", response_model=ArticleOut)
def get_article(article_id: int, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    bookmarked_ids, completed_ids = _user_sets(db, user_id)
    return _enrich_article(article, bookmarked_ids, completed_ids)


@router.get("/learning/{article_id}", response_model=LearningModuleOut)
async def get_learning_module(
    article_id: int,
    level: str = Query("intermediate"),
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    norm_level = _normalize_level(level)
    if norm_level not in ("beginner", "intermediate", "advanced"):
        norm_level = "intermediate"
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    existing = (
        db.query(LearningModule)
        .filter(LearningModule.article_id == article_id, LearningModule.level == norm_level)
        .first()
    )
    if existing:
        _record_daily_activity(db, user_id, reads=1)
        db.commit()
        return existing

    generated = await generate_learning_module_content(article, norm_level)
    module = LearningModule(
        article_id=article_id,
        level=norm_level,
        what_happened=generated["what_happened"],
        why_it_matters=generated["why_it_matters"],
        technical_deep_dive=generated["technical_deep_dive"],
        first_principles=generated["first_principles"],
        math_foundations=generated["math_foundations"],
        practical_applications=generated["practical_applications"],
        limitations=generated["limitations"],
        learn_next=generated["learn_next"],
        quiz=generated["quiz"],
        is_ai_generated=generated.get("is_ai_generated", False),
    )
    db.add(module)
    _record_daily_activity(db, user_id, reads=1)
    db.commit()
    db.refresh(module)
    return module


@router.post("/learning/ask", response_model=AskAssistantResponse)
async def ask_learning_assistant(
    payload: AskAssistantRequest,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    article = db.query(Article).filter(Article.id == payload.article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    answer, provider, is_demo = await answer_followup_question(article, payload.level, payload.question)
    _record_daily_activity(db, user_id, reads=1)
    db.commit()
    return AskAssistantResponse(answer=answer, provider=provider, is_demo_mode=is_demo)


@router.get("/tools", response_model=list[ToolOut])
def list_tools(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    open_source_only: bool = Query(False),
    db: Session = Depends(get_db),
):
    q = db.query(Tool)
    if category and category != "All":
        q = q.filter(Tool.category == category)
    if open_source_only:
        q = q.filter(Tool.is_open_source.is_(True))
    if search:
        pat = f"%{search.strip()}%"
        q = q.filter(or_(Tool.name.ilike(pat), Tool.tagline.ilike(pat), Tool.what_it_does.ilike(pat)))
    return q.order_by(Tool.id.asc()).all()


@router.get("/reports/weekly", response_model=WeeklyReportOut)
def get_weekly_report(db: Session = Depends(get_db)):
    report = db.query(WeeklyReport).order_by(desc(WeeklyReport.generated_at)).first()
    if not report:
        raise HTTPException(status_code=404, detail="No weekly report available")
    return report


@router.post("/reports/weekly/generate", response_model=WeeklyReportOut)
def generate_weekly_report(db: Session = Depends(get_db)):
    top_arts = db.query(Article).order_by(desc(Article.importance_score)).limit(10).all()
    now_label = f"Cycle {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}"

    def to_item(a: Article) -> dict:
        return {
            "title": a.title,
            "summary": a.summary,
            "source": a.source,
            "source_url": a.source_url,
            "kind": "factual",
        }

    research = [to_item(a) for a in top_arts if "research" in a.category.lower() or "learning" in a.category.lower()][:4]
    models = [to_item(a) for a in top_arts if "model" in a.category.lower() or "multimodal" in a.category.lower()][:4]
    oss = [to_item(a) for a in top_arts if "open-source" in a.category.lower()][:4]
    industry = [to_item(a) for a in top_arts if "business" in a.category.lower() or "policy" in a.category.lower()][:4]

    report = WeeklyReport(
        week_label=now_label,
        is_demo=all(a.is_demo for a in top_arts),
        biggest_developments=[to_item(a) for a in top_arts],
        research_breakthroughs=research or [to_item(a) for a in top_arts[:2]],
        new_models=models or [to_item(a) for a in top_arts[:2]],
        emerging_trends=[
            {
                "title": "Inference-time verification & compound agent routing",
                "summary": "AI Forecast: Systems combining small fast models with verifiable test-time search will dominate cost-sensitive production deployments.",
                "kind": "forecast",
                "confidence": "High",
            }
        ],
        industry_movements=industry or [to_item(a) for a in top_arts[-2:]],
        open_source_updates=oss or [to_item(a) for a in top_arts[:2]],
        technologies_to_learn=[
            {
                "title": "Agentic tool protocols (MCP) & evaluation harnesses",
                "summary": "AI Forecast: Reliability engineering and eval-driven development are becoming the primary bottleneck for AI teams.",
                "kind": "forecast",
                "confidence": "High",
            }
        ],
        upcoming_topics=[
            {
                "title": "Long-horizon autonomous coding & computer-use benchmarks",
                "summary": "AI Forecast: Expect standardized sandboxed benchmarks measuring multi-hour autonomous task completion.",
                "kind": "forecast",
                "confidence": "Medium-High",
            }
        ],
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


@router.post("/pipeline/ingest")
async def trigger_ingestion(db: Session = Depends(get_db)):
    result = await run_ingestion_pipeline(db)
    return result


@router.get("/knowledge", response_model=KnowledgeStatsOut)
def get_knowledge_base(user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    bookmarked_ids, completed_ids = _user_sets(db, user_id)
    streak, longest_streak = _compute_streak(db, user_id)
    xp, rank_title, next_rank_xp = _compute_xp_and_rank(db, user_id, streak)

    completed_rows = (
        db.query(Article)
        .join(LearningProgress, LearningProgress.article_id == Article.id)
        .filter(LearningProgress.user_id == user_id)
        .order_by(desc(LearningProgress.completed_at))
        .all()
    )
    activity_rows = (
        db.query(DailyActivity)
        .filter(DailyActivity.user_id == user_id)
        .order_by(DailyActivity.activity_date.asc())
        .all()
    )
    weekly_activity = [
        {
            "date": r.activity_date[-5:],
            "reads": r.articles_read,
            "modules": r.modules_completed,
            "quizzes": r.quizzes_passed,
        }
        for r in activity_rows[-14:]
    ]

    return KnowledgeStatsOut(
        streak_days=streak,
        longest_streak=longest_streak,
        xp=xp,
        rank_title=rank_title,
        next_rank_xp=next_rank_xp,
        total_completed=len(completed_ids),
        total_bookmarked=len(bookmarked_ids),
        total_glossary_terms=db.query(GlossaryTerm).filter(GlossaryTerm.user_id == user_id).count(),
        weekly_activity=weekly_activity,
        completed_articles=[_enrich_article(a, bookmarked_ids, completed_ids) for a in completed_rows],
    )


@router.get("/challenge/daily")
def get_daily_challenge(db: Session = Depends(get_db)):
    """Matiks-style 5-question timed AI Knowledge Sprint grounded in tracked articles."""
    top_arts = db.query(Article).order_by(desc(Article.importance_score)).limit(5).all()
    all_cats = [
        "AI models and LLMs",
        "AI agents and automation",
        "Open-source AI",
        "AI engineering and infrastructure",
        "Robotics and autonomous systems",
    ]
    questions = []
    for idx, art in enumerate(top_arts):
        distractors = [c for c in all_cats if c != art.category][:3]
        options = [art.category] + distractors
        shift = idx % len(options)
        rotated = options[shift:] + options[:shift]
        correct_idx = rotated.index(art.category)
        questions.append(
            {
                "question": f"Which AI domain is '{art.title}' primarily advancing?",
                "options": rotated,
                "correct_index": correct_idx,
                "source": art.source,
            }
        )
    return {"time_limit_seconds": 60, "questions": questions}


@router.post("/challenge/submit")
def submit_daily_challenge(
    payload: DailyChallengeSubmit,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    passed = 1 if payload.score >= 3 else 0
    _record_daily_activity(db, user_id, reads=1, modules=0, quizzes=passed)
    db.commit()
    streak, _ = _compute_streak(db, user_id)
    xp, rank_title, _ = _compute_xp_and_rank(db, user_id, streak)
    return {
        "status": "recorded",
        "score": payload.score,
        "seconds_taken": payload.seconds_taken,
        "xp": xp,
        "rank_title": rank_title,
        "streak_days": streak,
    }


@router.get("/bookmarks", response_model=list[BookmarkOut])
def list_bookmarks(user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    bookmarked_ids, completed_ids = _user_sets(db, user_id)
    rows = db.query(Bookmark).filter(Bookmark.user_id == user_id).order_by(desc(Bookmark.created_at)).all()
    return [
        BookmarkOut(
            id=b.id,
            article_id=b.article_id,
            note=b.note,
            created_at=b.created_at,
            article=_enrich_article(b.article, bookmarked_ids, completed_ids),
        )
        for b in rows
    ]


@router.post("/bookmarks")
def add_bookmark(payload: BookmarkCreate, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    article = db.query(Article).filter(Article.id == payload.article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    existing = db.query(Bookmark).filter(Bookmark.user_id == user_id, Bookmark.article_id == payload.article_id).first()
    if existing:
        existing.note = payload.note
        db.commit()
        return {"status": "updated", "article_id": payload.article_id}
    bm = Bookmark(user_id=user_id, article_id=payload.article_id, note=payload.note)
    db.add(bm)
    _record_daily_activity(db, user_id, reads=1)
    db.commit()
    return {"status": "bookmarked", "article_id": payload.article_id}


@router.delete("/bookmarks/{article_id}")
def remove_bookmark(article_id: int, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    bm = db.query(Bookmark).filter(Bookmark.user_id == user_id, Bookmark.article_id == article_id).first()
    if bm:
        db.delete(bm)
        db.commit()
    return {"status": "removed", "article_id": article_id}


@router.post("/progress")
def record_progress(payload: ProgressCreate, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    article = db.query(Article).filter(Article.id == payload.article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    existing = (
        db.query(LearningProgress)
        .filter(LearningProgress.user_id == user_id, LearningProgress.article_id == payload.article_id)
        .first()
    )
    if existing:
        existing.level_completed = payload.level_completed
        if payload.quiz_score is not None:
            existing.quiz_score = payload.quiz_score
        existing.completed_at = datetime.now(timezone.utc)
    else:
        db.add(
            LearningProgress(
                user_id=user_id,
                article_id=payload.article_id,
                level_completed=payload.level_completed,
                quiz_score=payload.quiz_score,
            )
        )

    _record_daily_activity(
        db,
        user_id,
        reads=1,
        modules=1,
        quizzes=1 if (payload.quiz_score or 0) >= 2 else 0,
    )
    db.commit()
    return {"status": "recorded", "article_id": payload.article_id}


@router.get("/glossary", response_model=list[GlossaryOut])
def list_glossary(user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    return (
        db.query(GlossaryTerm)
        .filter(GlossaryTerm.user_id.in_([user_id, "public"]))
        .order_by(GlossaryTerm.term.asc())
        .all()
    )


@router.post("/glossary", response_model=GlossaryOut)
def add_glossary_term(payload: GlossaryCreate, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    existing = (
        db.query(GlossaryTerm)
        .filter(GlossaryTerm.user_id == user_id, GlossaryTerm.term.ilike(payload.term.strip()))
        .first()
    )
    if existing:
        existing.definition = payload.definition
        existing.category = payload.category
        db.commit()
        db.refresh(existing)
        return existing
    term = GlossaryTerm(
        user_id=user_id,
        term=payload.term.strip(),
        definition=payload.definition.strip(),
        category=payload.category.strip(),
        source_article_id=payload.source_article_id,
    )
    db.add(term)
    _record_daily_activity(db, user_id, reads=1)
    db.commit()
    db.refresh(term)
    return term


@router.delete("/glossary/{term_id}")
def delete_glossary_term(term_id: int, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    row = db.query(GlossaryTerm).filter(GlossaryTerm.id == term_id, GlossaryTerm.user_id == user_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Term not found")
    db.delete(row)
    db.commit()
    return {"status": "deleted"}
