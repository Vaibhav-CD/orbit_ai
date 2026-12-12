import type {
  Article,
  BookmarkItem,
  DashboardData,
  ExplanationLevel,
  GlossaryTerm,
  KnowledgeStats,
  LearningModule,
  ToolItem,
  WeeklyReport,
} from "./types";
import { getSupabaseClient } from "./supabase";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const authHeaders: Record<string, string> = {};
  if (typeof window !== "undefined") {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data } = await supabase.auth.getSession();
      if (data.session?.access_token) {
        authHeaders["Authorization"] = `Bearer ${data.session.access_token}`;
      }
    }
  }

  const requestInit: RequestInit = {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders,
      ...(init?.headers || {}),
    },
    cache: "no-store",
  };

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, requestInit);
  } catch {
    await new Promise((r) => setTimeout(r, 1500));
    res = await fetch(`${API_BASE}${path}`, requestInit);
  }
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export const orbitApi = {
  getHealth: () => apiFetch<{ status: string; app: string; demo_mode: boolean; llm_provider: string }>("/api/health"),
  getCategories: () => apiFetch<{ categories: string[] }>("/api/categories"),
  getSources: () => apiFetch<{ name: string; default_cat: string }[]>("/api/sources"),
  getDashboard: (level: ExplanationLevel = "intermediate") =>
    apiFetch<DashboardData>(`/api/dashboard?level=${level}`),
  getArticles: (params?: {
    category?: string;
    search?: string;
    date_range?: string;
    sort?: string;
    level?: ExplanationLevel;
  }) => {
    const q = new URLSearchParams();
    if (params?.category && params.category !== "All") q.set("category", params.category);
    if (params?.search) q.set("search", params.search);
    if (params?.date_range) q.set("date_range", params.date_range);
    if (params?.sort) q.set("sort", params.sort);
    if (params?.level) q.set("level", params.level);
    const qs = q.toString();
    return apiFetch<Article[]>(`/api/articles${qs ? `?${qs}` : ""}`);
  },
  getArticle: (id: number) => apiFetch<Article>(`/api/articles/${id}`),
  getLearningModule: (articleId: number, level: ExplanationLevel) =>
    apiFetch<LearningModule>(`/api/learning/${articleId}?level=${level}`),
  askAssistant: (articleId: number, level: ExplanationLevel, question: string) =>
    apiFetch<{ answer: string; provider: string; is_demo_mode: boolean }>("/api/learning/ask", {
      method: "POST",
      body: JSON.stringify({ article_id: articleId, level, question }),
    }),
  getTools: (params?: { category?: string; search?: string; open_source_only?: boolean }) => {
    const q = new URLSearchParams();
    if (params?.category && params.category !== "All") q.set("category", params.category);
    if (params?.search) q.set("search", params.search);
    if (params?.open_source_only) q.set("open_source_only", "true");
    const qs = q.toString();
    return apiFetch<ToolItem[]>(`/api/tools${qs ? `?${qs}` : ""}`);
  },
  getWeeklyReport: () => apiFetch<WeeklyReport>("/api/reports/weekly"),
  generateWeeklyReport: () => apiFetch<WeeklyReport>("/api/reports/weekly/generate", { method: "POST" }),
  triggerIngest: () =>
    apiFetch<{ inserted: number; duplicates_skipped: number; sources_checked: number; errors: string[] }>(
      "/api/pipeline/ingest",
      { method: "POST" }
    ),
  getKnowledgeStats: () => apiFetch<KnowledgeStats>("/api/knowledge"),
  getDailyChallenge: () =>
    apiFetch<{
      time_limit_seconds: number;
      questions: { question: string; options: string[]; correct_index: number; source: string }[];
    }>("/api/challenge/daily"),
  submitDailyChallenge: (score: number, secondsTaken: number) =>
    apiFetch<{ status: string; score: number; seconds_taken: number; xp: number; rank_title: string; streak_days: number }>(
      "/api/challenge/submit",
      { method: "POST", body: JSON.stringify({ score, seconds_taken: secondsTaken }) }
    ),
  getBookmarks: () => apiFetch<BookmarkItem[]>("/api/bookmarks"),
  addBookmark: (articleId: number, note?: string) =>
    apiFetch<{ status: string }>("/api/bookmarks", {
      method: "POST",
      body: JSON.stringify({ article_id: articleId, note }),
    }),
  removeBookmark: (articleId: number) =>
    apiFetch<{ status: string }>(`/api/bookmarks/${articleId}`, { method: "DELETE" }),
  recordProgress: (articleId: number, levelCompleted: ExplanationLevel, quizScore?: number) =>
    apiFetch<{ status: string }>("/api/progress", {
      method: "POST",
      body: JSON.stringify({ article_id: articleId, level_completed: levelCompleted, quiz_score: quizScore }),
    }),
  getGlossary: () => apiFetch<GlossaryTerm[]>("/api/glossary"),
  addGlossaryTerm: (payload: { term: string; definition: string; category: string }) =>
    apiFetch<GlossaryTerm>("/api/glossary", { method: "POST", body: JSON.stringify(payload) }),
  deleteGlossaryTerm: (id: number) => apiFetch<{ status: string }>(`/api/glossary/${id}`, { method: "DELETE" }),
};
