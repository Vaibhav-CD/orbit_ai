from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, JSON, String, Text, UniqueConstraint
from sqlalchemy.orm import relationship

from app.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Article(Base):
    __tablename__ = "articles"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=False)
    slug = Column(String(550), unique=True, index=True, nullable=False)
    source = Column(String(120), nullable=False, index=True)
    source_url = Column(String(1000), unique=True, nullable=False)
    published_at = Column(DateTime(timezone=True), nullable=False, index=True)
    category = Column(String(120), nullable=False, index=True)
    importance_score = Column(Float, nullable=False, default=50.0, index=True)
    summary = Column(Text, nullable=False)
    content_raw = Column(Text, nullable=True)
    tags = Column(JSON, nullable=False, default=list)
    is_demo = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    learning_modules = relationship(
        "LearningModule", back_populates="article", cascade="all, delete-orphan"
    )
    bookmark = relationship(
        "Bookmark", back_populates="article", uselist=False, cascade="all, delete-orphan"
    )
    progress = relationship(
        "LearningProgress", back_populates="article", uselist=False, cascade="all, delete-orphan"
    )


class LearningModule(Base):
    __tablename__ = "learning_modules"
    __table_args__ = (UniqueConstraint("article_id", "level", name="uq_article_level"),)

    id = Column(Integer, primary_key=True, index=True)
    article_id = Column(Integer, ForeignKey("articles.id", ondelete="CASCADE"), nullable=False)
    level = Column(String(32), nullable=False)  # beginner | intermediate | advanced
    what_happened = Column(Text, nullable=False)
    why_it_matters = Column(Text, nullable=False)
    technical_deep_dive = Column(Text, nullable=False)
    first_principles = Column(Text, nullable=False)
    math_foundations = Column(Text, nullable=False)
    practical_applications = Column(Text, nullable=False)
    limitations = Column(Text, nullable=False)
    learn_next = Column(JSON, nullable=False, default=list)
    quiz = Column(JSON, nullable=False, default=list)
    is_ai_generated = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    article = relationship("Article", back_populates="learning_modules")


class Tool(Base):
    __tablename__ = "tools"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, unique=True)
    slug = Column(String(220), nullable=False, unique=True, index=True)
    category = Column(String(120), nullable=False, index=True)
    tagline = Column(String(300), nullable=False)
    what_it_does = Column(Text, nullable=False)
    why_it_matters = Column(Text, nullable=False)
    features = Column(JSON, nullable=False, default=list)
    pricing = Column(String(300), nullable=False, default="Unverified — check official site")
    official_url = Column(String(500), nullable=False)
    docs_url = Column(String(500), nullable=False)
    use_cases = Column(JSON, nullable=False, default=list)
    is_open_source = Column(Boolean, nullable=False, default=False)
    is_demo = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)


class WeeklyReport(Base):
    __tablename__ = "weekly_reports"

    id = Column(Integer, primary_key=True, index=True)
    week_label = Column(String(120), nullable=False, unique=True)
    generated_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    is_demo = Column(Boolean, nullable=False, default=False)
    biggest_developments = Column(JSON, nullable=False, default=list)
    research_breakthroughs = Column(JSON, nullable=False, default=list)
    new_models = Column(JSON, nullable=False, default=list)
    emerging_trends = Column(JSON, nullable=False, default=list)
    industry_movements = Column(JSON, nullable=False, default=list)
    open_source_updates = Column(JSON, nullable=False, default=list)
    technologies_to_learn = Column(JSON, nullable=False, default=list)
    upcoming_topics = Column(JSON, nullable=False, default=list)


class Bookmark(Base):
    __tablename__ = "bookmarks"
    __table_args__ = (UniqueConstraint("user_id", "article_id", name="uq_bookmark_user_article"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(120), nullable=False, default="public", index=True)
    article_id = Column(Integer, ForeignKey("articles.id", ondelete="CASCADE"), nullable=False)
    note = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    article = relationship("Article", back_populates="bookmark")


class LearningProgress(Base):
    __tablename__ = "learning_progress"
    __table_args__ = (UniqueConstraint("user_id", "article_id", name="uq_progress_user_article"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(120), nullable=False, default="public", index=True)
    article_id = Column(Integer, ForeignKey("articles.id", ondelete="CASCADE"), nullable=False)
    level_completed = Column(String(32), nullable=False, default="beginner")
    quiz_score = Column(Integer, nullable=True)
    completed_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    article = relationship("Article", back_populates="progress")


class GlossaryTerm(Base):
    __tablename__ = "glossary_terms"
    __table_args__ = (UniqueConstraint("user_id", "term", name="uq_glossary_user_term"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(120), nullable=False, default="public", index=True)
    term = Column(String(200), nullable=False)
    definition = Column(Text, nullable=False)
    category = Column(String(120), nullable=False, default="General AI")
    source_article_id = Column(Integer, ForeignKey("articles.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)


class DailyActivity(Base):
    __tablename__ = "daily_activity"
    __table_args__ = (UniqueConstraint("user_id", "activity_date", name="uq_activity_user_date"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(120), nullable=False, default="public", index=True)
    activity_date = Column(String(10), nullable=False)  # YYYY-MM-DD
    articles_read = Column(Integer, nullable=False, default=0)
    modules_completed = Column(Integer, nullable=False, default=0)
    quizzes_passed = Column(Integer, nullable=False, default=0)
