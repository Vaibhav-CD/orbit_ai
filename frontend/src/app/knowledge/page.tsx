"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Bookmark, BookOpen, CheckCircle2, Flame, Plus, Timer, Trash2, Trophy, Zap } from "lucide-react";
import { orbitApi } from "@/lib/api";
import type { BookmarkItem, DailyChallengeQuestion, GlossaryTerm, KnowledgeStats } from "@/lib/types";

export default function KnowledgeBasePage() {
  const [stats, setStats] = useState<KnowledgeStats | null>(null);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [glossary, setGlossary] = useState<GlossaryTerm[]>([]);
  const [loading, setLoading] = useState(true);

  const [newTerm, setNewTerm] = useState("");
  const [newDef, setNewDef] = useState("");
  const [newCat, setNewCat] = useState("AI models and LLMs");

  // Matiks-style 60s Daily AI Sprint state
  const [sprintActive, setSprintActive] = useState(false);
  const [sprintQuestions, setSprintQuestions] = useState<DailyChallengeQuestion[]>([]);
  const [sprintIdx, setSprintIdx] = useState(0);
  const [sprintScore, setSprintScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [sprintResult, setSprintResult] = useState<{ score: number; xp: number; rank_title: string; streak_days: number } | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const [s, b, g] = await Promise.all([
        orbitApi.getKnowledgeStats(),
        orbitApi.getBookmarks(),
        orbitApi.getGlossary(),
      ]);
      setStats(s);
      setBookmarks(b);
      setGlossary(g);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!sprintActive || timeLeft <= 0) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setSprintActive(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sprintActive, timeLeft]);

  const startSprint = async () => {
    const res = await orbitApi.getDailyChallenge();
    setSprintQuestions(res.questions);
    setSprintIdx(0);
    setSprintScore(0);
    setTimeLeft(res.time_limit_seconds);
    setSprintResult(null);
    setSprintActive(true);
  };

  const answerSprint = async (optionIdx: number) => {
    const current = sprintQuestions[sprintIdx];
    const nextScore = optionIdx === current.correct_index ? sprintScore + 1 : sprintScore;
    setSprintScore(nextScore);
    if (sprintIdx + 1 < sprintQuestions.length) {
      setSprintIdx(sprintIdx + 1);
    } else {
      setSprintActive(false);
      const elapsed = Math.max(1, 60 - timeLeft);
      const res = await orbitApi.submitDailyChallenge(nextScore, elapsed);
      setSprintResult({ score: res.score, xp: res.xp, rank_title: res.rank_title, streak_days: res.streak_days });
      loadAll();
    }
  };

  const handleRemoveBookmark = async (articleId: number) => {
    await orbitApi.removeBookmark(articleId);
    loadAll();
  };

  const handleAddTerm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTerm.trim() || !newDef.trim()) return;
    await orbitApi.addGlossaryTerm({ term: newTerm, definition: newDef, category: newCat });
    setNewTerm("");
    setNewDef("");
    loadAll();
  };

  const handleDeleteTerm = async (id: number) => {
    await orbitApi.deleteGlossaryTerm(id);
    loadAll();
  };

  if (loading || !stats) {
    return <div className="h-64 rounded-xl bg-zinc-900 border border-zinc-800 animate-pulse" />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">My Knowledge Base</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Personal AI glossary, bookmarked intelligence, completed learning modules, and daily study streaks.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-amber-500/30 bg-[#0b0d16]/90 p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            Daily Streak
          </div>
          <div className="text-2xl font-semibold text-white mt-1">{stats.streak_days} days</div>
          <div className="text-[11px] text-zinc-500 mt-0.5">Best: {stats.longest_streak} days</div>
        </div>
        <div className="rounded-xl border border-indigo-500/30 bg-[#0b0d16]/90 p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <Trophy className="h-3.5 w-3.5 text-cyan-400" />
            {stats.rank_title}
          </div>
          <div className="text-2xl font-semibold text-white mt-1">{stats.xp} XP</div>
          <div className="h-1.5 rounded-full bg-slate-800 mt-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400"
              style={{ width: `${Math.min(100, Math.round((stats.xp / Math.max(1, stats.next_rank_xp)) * 100))}%` }}
            />
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-[#0b0d16]/90 p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            Modules Completed
          </div>
          <div className="text-2xl font-semibold text-white mt-1">{stats.total_completed}</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-[#0b0d16]/90 p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <Bookmark className="h-3.5 w-3.5 text-indigo-400" />
            Bookmarked Articles
          </div>
          <div className="text-2xl font-semibold text-white mt-1">{stats.total_bookmarked}</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-[#0b0d16]/90 p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-violet-400" />
            Glossary Terms
          </div>
          <div className="text-2xl font-semibold text-white mt-1">{stats.total_glossary_terms}</div>
        </div>
      </div>

      {/* Matiks-Inspired Daily 60s AI Sprint */}
      <section className="rounded-xl border border-cyan-500/30 bg-gradient-to-r from-[#0b0f1f] to-[#0b0d16] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
              <Zap className="h-3.5 w-3.5" />
              Daily 60s AI Blitz
            </div>
            <h2 className="text-base font-semibold text-white mt-0.5">
              Fast 5-question sprint to sharpen AI domain recall &amp; extend your streak
            </h2>
          </div>
          {!sprintActive && (
            <button
              onClick={startSprint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors self-start"
            >
              <Timer className="h-3.5 w-3.5" />
              {sprintResult ? "Play Again" : "Start 60s Sprint"}
            </button>
          )}
        </div>

        {sprintActive && sprintQuestions[sprintIdx] && (
          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-zinc-400">
                Question {sprintIdx + 1} / {sprintQuestions.length}
              </span>
              <span className={timeLeft <= 15 ? "text-red-400" : "text-cyan-300"}>{timeLeft}s left</span>
            </div>
            <p className="text-sm font-medium text-white">{sprintQuestions[sprintIdx].question}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {sprintQuestions[sprintIdx].options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => answerSprint(idx)}
                  className="text-left px-3.5 py-2.5 rounded-lg bg-slate-900 hover:bg-indigo-600/25 border border-slate-800 hover:border-indigo-500/50 text-xs text-zinc-200 transition-colors"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {sprintResult && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-2">
            <span>
              Sprint complete! Score: <strong>{sprintResult.score}/5</strong>
            </span>
            <span className="font-mono">
              {sprintResult.rank_title} • {sprintResult.xp} XP • {sprintResult.streak_days}d streak
            </span>
          </div>
        )}
      </section>

      {/* Activity Chart */}
      <section className="rounded-xl border border-zinc-800/90 bg-[#111114] p-5 space-y-4">
        <h2 className="text-base font-semibold text-white">7-Day Learning Activity</h2>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.weekly_activity}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="date" stroke="#71717a" fontSize={12} />
              <YAxis stroke="#71717a" fontSize={12} allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: "#111114", borderColor: "#27272a", borderRadius: "8px", fontSize: "12px" }}
              />
              <Bar dataKey="reads" name="Articles Read" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="modules" name="Modules Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Bookmarks & Completed History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-zinc-800/90 bg-[#111114] p-5 space-y-4">
          <h2 className="text-base font-semibold text-white">Bookmarked Articles</h2>
          {bookmarks.length === 0 ? (
            <p className="text-xs text-zinc-500">No bookmarks yet. Bookmark articles from the Dashboard or Newsroom.</p>
          ) : (
            <div className="space-y-3">
              {bookmarks.map((bm) => (
                <div
                  key={bm.id}
                  className="p-3.5 rounded-lg bg-zinc-950/60 border border-zinc-800 flex items-start justify-between gap-3"
                >
                  <div>
                    <Link href={`/studio/${bm.article_id}`} className="text-sm font-medium text-zinc-100 hover:text-indigo-300">
                      {bm.article.title}
                    </Link>
                    <div className="text-xs text-zinc-500 mt-0.5">{bm.article.source}</div>
                  </div>
                  <button
                    onClick={() => handleRemoveBookmark(bm.article_id)}
                    className="p-1.5 text-zinc-500 hover:text-red-400"
                    title="Remove bookmark"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-zinc-800/90 bg-[#111114] p-5 space-y-4">
          <h2 className="text-base font-semibold text-white">Completed Learning Modules</h2>
          {stats.completed_articles.length === 0 ? (
            <p className="text-xs text-zinc-500">Complete a Knowledge Check in the Learning Studio to record progress.</p>
          ) : (
            <div className="space-y-3">
              {stats.completed_articles.map((art) => (
                <Link
                  key={art.id}
                  href={`/studio/${art.id}`}
                  className="block p-3.5 rounded-lg bg-zinc-950/60 border border-zinc-800 hover:border-zinc-700"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-zinc-100">{art.title}</span>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  </div>
                  <div className="text-xs text-zinc-500 mt-0.5">{art.category}</div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Personal Glossary */}
      <section className="rounded-xl border border-zinc-800/90 bg-[#111114] p-5 space-y-5">
        <h2 className="text-base font-semibold text-white">Personal AI Glossary</h2>

        <form onSubmit={handleAddTerm} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            value={newTerm}
            onChange={(e) => setNewTerm(e.target.value)}
            placeholder="Concept or term (e.g. Speculative Decoding)"
            className="md:col-span-3 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            value={newDef}
            onChange={(e) => setNewDef(e.target.value)}
            placeholder="Clear definition in your own words..."
            className="md:col-span-6 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            placeholder="Category"
            className="md:col-span-2 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="md:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5" />
            Save
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {glossary.map((g) => (
            <div key={g.id} className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-indigo-300">{g.term}</span>
                <button
                  onClick={() => handleDeleteTerm(g.id)}
                  className="text-zinc-500 hover:text-red-400"
                  title="Delete term"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">{g.definition}</p>
              <div className="text-[10px] text-zinc-500">{g.category}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
