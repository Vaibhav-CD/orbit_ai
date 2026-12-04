import asyncio
import os
import sys
from pathlib import Path

import httpx
import pytest

BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))
os.environ["DATABASE_URL"] = f"sqlite:///{BACKEND_DIR / 'test_orbit.db'}"
os.environ["ENABLE_SCHEDULER"] = "false"
os.environ["LLM_PROVIDER"] = "mock"

from app.database import SessionLocal, engine, init_db  # noqa: E402
from app.main import app  # noqa: E402
from app.services.seed_data import seed_initial_data  # noqa: E402


@pytest.fixture(scope="module", autouse=True)
def setup_test_db():
    test_db = BACKEND_DIR / "test_orbit.db"
    if test_db.exists():
        test_db.unlink()
    init_db()
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield
    engine.dispose()
    if test_db.exists():
        test_db.unlink()


async def _req(method: str, path: str, **kwargs) -> httpx.Response:
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
        return await client.request(method, path, **kwargs)


def req(method: str, path: str, **kwargs) -> httpx.Response:
    return asyncio.run(_req(method, path, **kwargs))


def test_health_and_dashboard():
    res = req("GET", "/api/health")
    assert res.status_code == 200
    assert res.json()["app"] == "ORBIT"

    dash = req("GET", "/api/dashboard")
    assert dash.status_code == 200
    data = dash.json()
    assert len(data["top_developments"]) >= 5
    assert data["demo_mode"] is True


def test_newsroom_filtering_and_search():
    all_res = req("GET", "/api/articles")
    assert all_res.status_code == 200
    assert len(all_res.json()) >= 10

    cat_res = req("GET", "/api/articles", params={"category": "AI models and LLMs"})
    assert cat_res.status_code == 200
    assert all(a["category"] == "AI models and LLMs" for a in cat_res.json())

    search_res = req("GET", "/api/articles", params={"search": "FlashAttention"})
    assert search_res.status_code == 200
    assert any("FlashAttention" in a["title"] for a in search_res.json())


def test_learning_studio_levels_and_assistant():
    for level in ("beginner", "intermediate", "advanced"):
        mod = req("GET", f"/api/learning/1?level={level}")
        assert mod.status_code == 200
        body = mod.json()
        assert body["level"] == level
        assert len(body["quiz"]) >= 3
        assert body["what_happened"]
        assert body["math_foundations"]

    ask = req(
        "POST",
        "/api/learning/ask",
        json={"article_id": 1, "level": "intermediate", "question": "Why does KV cache matter?"},
    )
    assert ask.status_code == 200
    assert "answer" in ask.json()


def test_tools_reports_and_knowledge_base():
    tools = req("GET", "/api/tools")
    assert tools.status_code == 200
    assert len(tools.json()) >= 8

    rep = req("GET", "/api/reports/weekly")
    assert rep.status_code == 200
    assert len(rep.json()["biggest_developments"]) >= 1

    bm = req("POST", "/api/bookmarks", json={"article_id": 1, "note": "Key reasoning paper"})
    assert bm.status_code == 200
    assert len(req("GET", "/api/bookmarks").json()) == 1

    prog = req("POST", "/api/progress", json={"article_id": 1, "level_completed": "advanced", "quiz_score": 3})
    assert prog.status_code == 200

    gloss = req("POST", "/api/glossary", json={"term": "RLVR", "definition": "RL with Verifiable Rewards", "category": "AI models and LLMs"})
    assert gloss.status_code == 200
    assert any(g["term"] == "RLVR" for g in req("GET", "/api/glossary").json())

    kb = req("GET", "/api/knowledge")
    assert kb.status_code == 200
    assert kb.json()["total_completed"] >= 1
    assert kb.json()["total_bookmarked"] == 1
