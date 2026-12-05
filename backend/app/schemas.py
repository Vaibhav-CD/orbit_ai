from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, Field


ExplanationLevel = Literal["beginner", "intermediate", "advanced", "expert"]


class LearnNextResource(BaseModel):
    title: str
    type: str  # Documentation | Tutorial | Paper | Exercise
    url: str


class QuizQuestion(BaseModel):
    question: str
    options: list[str]
    correct_index: int
    explanation: str


class LearningModuleOut(BaseModel):
    id: int
    article_id: int
    level: ExplanationLevel
    what_happened: str
    why_it_matters: str
    technical_deep_dive: str
    first_principles: str
    math_foundations: str
    practical_applications: str
    limitations: str
    learn_next: list[LearnNextResource]
    quiz: list[QuizQuestion]
    is_ai_generated: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class ArticleOut(BaseModel):
    id: int
    title: str
    slug: str
    source: str
    source_url: str
    published_at: datetime
    category: str
    importance_score: float
    summary: str
    tags: list[str]
    is_demo: bool
    is_bookmarked: bool = False
    is_completed: bool = False
    created_at: datetime

    model_config = {"from_attributes": True}


class ToolOut(BaseModel):
    id: int
    name: str
    slug: str
    category: str
    tagline: str
    what_it_does: str
    why_it_matters: str
    features: list[str]
    pricing: str
    official_url: str
    docs_url: str
    use_cases: list[str]
    is_open_source: bool
    is_demo: bool

    model_config = {"from_attributes": True}


class ReportItem(BaseModel):
    title: str
    summary: str
    source: Optional[str] = None
    source_url: Optional[str] = None
    kind: Literal["factual", "forecast"] = "factual"
    confidence: Optional[str] = None


class WeeklyReportOut(BaseModel):
    id: int
    week_label: str
    generated_at: datetime
    is_demo: bool
    biggest_developments: list[ReportItem]
    research_breakthroughs: list[ReportItem]
    new_models: list[ReportItem]
    emerging_trends: list[ReportItem]
    industry_movements: list[ReportItem]
    open_source_updates: list[ReportItem]
    technologies_to_learn: list[ReportItem]
    upcoming_topics: list[ReportItem]

    model_config = {"from_attributes": True}


class AskAssistantRequest(BaseModel):
    article_id: int
    level: ExplanationLevel = "intermediate"
    question: str = Field(..., min_length=2, max_length=1000)


class AskAssistantResponse(BaseModel):
    answer: str
    provider: str
    is_demo_mode: bool


class BookmarkCreate(BaseModel):
    article_id: int
    note: Optional[str] = None


class BookmarkOut(BaseModel):
    id: int
    article_id: int
    note: Optional[str]
    created_at: datetime
    article: ArticleOut


class ProgressCreate(BaseModel):
    article_id: int
    level_completed: ExplanationLevel = "intermediate"
    quiz_score: Optional[int] = None


class GlossaryCreate(BaseModel):
    term: str = Field(..., min_length=1, max_length=200)
    definition: str = Field(..., min_length=2)
    category: str = "General AI"
    source_article_id: Optional[int] = None


class GlossaryOut(BaseModel):
    id: int
    term: str
    definition: str
    category: str
    source_article_id: Optional[int]
    created_at: datetime

    model_config = {"from_attributes": True}


class KnowledgeStatsOut(BaseModel):
    streak_days: int
    longest_streak: int = 0
    xp: int = 0
    rank_title: str = "Cadet"
    next_rank_xp: int = 200
    total_completed: int
    total_bookmarked: int
    total_glossary_terms: int
    weekly_activity: list[dict]
    completed_articles: list[ArticleOut]


class DailyChallengeSubmit(BaseModel):
    score: int = Field(..., ge=0, le=5)
    seconds_taken: int = Field(..., ge=1, le=300)


class DashboardOut(BaseModel):
    demo_mode: bool
    llm_provider: str
    briefing_headline: str
    briefing_points: list[str]
    top_developments: list[ArticleOut]
    trending_technologies: list[dict]
    research_breakthroughs: list[ArticleOut]
    new_models: list[ArticleOut]
    recent_tools: list[ToolOut]
    recommended_learning: Optional[ArticleOut]
    daily_progress: dict
