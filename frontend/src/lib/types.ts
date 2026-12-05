export type ExplanationLevel = "beginner" | "intermediate" | "expert" | "advanced";

export interface Article {
  id: number;
  title: string;
  slug: string;
  source: string;
  source_url: string;
  published_at: string;
  category: string;
  importance_score: number;
  summary: string;
  tags: string[];
  is_demo: boolean;
  is_bookmarked: boolean;
  is_completed: boolean;
  created_at: string;
}

export interface LearnNextResource {
  title: string;
  type: string;
  url: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface LearningModule {
  id: number;
  article_id: number;
  level: ExplanationLevel;
  what_happened: string;
  why_it_matters: string;
  technical_deep_dive: string;
  first_principles: string;
  math_foundations: string;
  practical_applications: string;
  limitations: string;
  learn_next: LearnNextResource[];
  quiz: QuizQuestion[];
  is_ai_generated: boolean;
  created_at: string;
}

export interface ToolItem {
  id: number;
  name: string;
  slug: string;
  category: string;
  tagline: string;
  what_it_does: string;
  why_it_matters: string;
  features: string[];
  pricing: string;
  official_url: string;
  docs_url: string;
  use_cases: string[];
  is_open_source: boolean;
  is_demo: boolean;
}

export interface ReportItem {
  title: string;
  summary: string;
  source?: string | null;
  source_url?: string | null;
  kind: "factual" | "forecast";
  confidence?: string | null;
}

export interface WeeklyReport {
  id: number;
  week_label: string;
  generated_at: string;
  is_demo: boolean;
  biggest_developments: ReportItem[];
  research_breakthroughs: ReportItem[];
  new_models: ReportItem[];
  emerging_trends: ReportItem[];
  industry_movements: ReportItem[];
  open_source_updates: ReportItem[];
  technologies_to_learn: ReportItem[];
  upcoming_topics: ReportItem[];
}

export interface DashboardData {
  demo_mode: boolean;
  llm_provider: string;
  briefing_headline: string;
  briefing_points: string[];
  top_developments: Article[];
  trending_technologies: { name: string; mentions: number }[];
  research_breakthroughs: Article[];
  new_models: Article[];
  recent_tools: ToolItem[];
  recommended_learning: Article | null;
  daily_progress: {
    streak_days: number;
    today_modules: number;
    today_reads: number;
    total_completed: number;
    daily_goal: number;
  };
}

export interface BookmarkItem {
  id: number;
  article_id: number;
  note?: string | null;
  created_at: string;
  article: Article;
}

export interface GlossaryTerm {
  id: number;
  term: string;
  definition: string;
  category: string;
  source_article_id?: number | null;
  created_at: string;
}

export interface KnowledgeStats {
  streak_days: number;
  longest_streak: number;
  xp: number;
  rank_title: string;
  next_rank_xp: number;
  total_completed: number;
  total_bookmarked: number;
  total_glossary_terms: number;
  weekly_activity: { date: string; reads: number; modules: number; quizzes: number }[];
  completed_articles: Article[];
}

export interface DailyChallengeQuestion {
  question: string;
  options: string[];
  correct_index: number;
  source: string;
}
