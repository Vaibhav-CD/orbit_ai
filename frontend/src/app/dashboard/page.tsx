"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Flame,
  FlaskConical,
  GraduationCap,
  RefreshCw,
  Satellite,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { orbitApi } from "@/lib/api";
import type { Article, DashboardData } from "@/lib/types";
import { NewsCard } from "@/components/NewsCard";
import { useJargon } from "@/components/JargonContext";

export default function DashboardPage() {
  const { jargonLevel } = useJargon();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [slowWake, setSlowWake] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  const loadDashboard = async () => {
    try {
      setError(null);
      const res = await orbitApi.getDashboard(jargonLevel);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect to ORBIT API");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => setSlowWake(true), 3500);
    loadDashboard().finally(() => window.clearTimeout(timer));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jargonLevel]);

  const handleToggleBookmark = async (article: Article) => {
    try {
      if (article.is_bookmarked) {
        await orbitApi.removeBookmark(article.id);
      } else {
        await orbitApi.addBookmark(article.id);
      }
      await loadDashboard();
    } catch {
      // handled gracefully
    }
  };

  const handleSyncFeeds = async () => {
    setSyncing(true);
    setSyncMsg(null);
    try {
      const res = await orbitApi.triggerIngest();
      setSyncMsg(
        `Telemetry sync: ${res.sources_checked} orbital feeds scanned — ${res.inserted} new signals acquired, ${res.duplicates_skipped} duplicates filtered.`
      );
      await loadDashboard();
    } catch (err) {
      setSyncMsg(err instanceof Error ? err.message : "Feed sync failed");
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {slowWake && (
          <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-xs font-mono text-cyan-200">
            Waking up ORBIT orbital backend (free-tier cold start can take ~30s)...
          </div>
        )}
        <div className="space-y-6 animate-pulse">
          <div className="h-56 rounded-xl bg-slate-900/70 border border-slate-800" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-52 rounded-xl bg-slate-900/70 border border-slate-800" />
            <div className="h-52 rounded-xl bg-slate-900/70 border border-slate-800" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 space-y-3">
        <h2 className="text-base font-semibold text-red-300">Unable to reach ORBIT Telemetry Core</h2>
        <p className="text-sm text-zinc-300">{error || "Backend returned no data."}</p>
        <button
          onClick={loadDashboard}
          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 border border-slate-700 text-zinc-100 hover:bg-slate-800"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const progressPct = Math.min(
    100,
    Math.round((data.daily_progress.today_modules / Math.max(1, data.daily_progress.daily_goal)) * 100)
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-white">Orbital Command Briefing</h1>
            {data.demo_mode && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/30">
                Demo Mode ({data.llm_provider})
              </span>
            )}
          </div>
          <p className="text-sm text-zinc-400 mt-1">Stay informed. Understand deeply. Think ahead.</p>
        </div>

        <button
          onClick={handleSyncFeeds}
          disabled={syncing}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-200 transition-colors disabled:opacity-50 self-start"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
          {syncing ? "Scanning Orbital Feeds..." : "Sync Live Feeds"}
        </button>
      </div>

      {syncMsg && (
        <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs font-mono text-cyan-200">
          {syncMsg}
        </div>
      )}

      {/* Briefing + Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-8 rounded-2xl surface-card p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-indigo-300">
              <Satellite className="h-3.5 w-3.5" />
              Today&apos;s AI Briefing
            </div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)] leading-snug">{data.briefing_headline}</h2>
            <ul className="space-y-2">
              {data.briefing_points.map((pt, idx) => (
                <li key={idx} className="text-xs sm:text-sm text-[var(--text-secondary)] flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="lg:col-span-4 space-y-4">
          <section className="rounded-2xl surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">Daily Progress</span>
              <span className="inline-flex items-center gap-1 text-xs font-mono text-amber-300">
                <Flame className="h-3.5 w-3.5" />
                {data.daily_progress.streak_days}d streak
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-semibold text-[var(--text-primary)]">
                {data.daily_progress.today_modules}/{data.daily_progress.daily_goal}
              </span>
              <span className="text-xs text-[var(--text-muted)]">{data.daily_progress.total_completed} completed</span>
            </div>
            <div className="h-2 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </section>

          {data.recommended_learning && (
            <section className="rounded-2xl surface-card border-[var(--border-accent)] p-5 space-y-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-indigo-300">
                <GraduationCap className="h-3.5 w-3.5" />
                Recommended Study
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)] line-clamp-2">{data.recommended_learning.title}</p>
              <Link
                href={`/studio/${data.recommended_learning.id}`}
                className="spring-interactive inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300 hover:text-indigo-200"
              >
                Enter Learning Studio
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </section>
          )}
        </div>
      </div>

      {/* Trending Technologies */}
      <section className="rounded-2xl surface-card p-5">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mb-3">
          <TrendingUp className="h-3.5 w-3.5 text-indigo-400" />
          Trending Technologies
        </div>
        <div className="flex flex-wrap gap-2">
          {data.trending_technologies.map((tech) => (
            <Link
              key={tech.name}
              href={`/newsroom?search=${encodeURIComponent(tech.name)}`}
              className="spring-interactive inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-card)] hover:border-[var(--border-accent)] text-xs text-[var(--text-primary)]"
            >
              <span>{tech.name}</span>
              <span className="text-[10px] font-mono text-indigo-300">{tech.mentions}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Top Important Developments */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Top AI Developments</h2>
          <Link href="/newsroom" className="text-xs text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1">
            View all in Newsroom
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.top_developments.map((article) => (
            <NewsCard key={article.id} article={article} onToggleBookmark={handleToggleBookmark} />
          ))}
        </div>
      </section>

      {/* Research Breakthroughs & New Models */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl surface-card p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <FlaskConical className="h-4 w-4 text-indigo-400" />
            Latest Research Breakthroughs
          </div>
          <div className="space-y-3">
            {data.research_breakthroughs.map((art) => (
              <Link
                key={art.id}
                href={`/studio/${art.id}`}
                className="block p-3.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-card)] spring-interactive hover:border-[var(--border-accent)]"
              >
                <div className="text-sm font-medium text-[var(--text-primary)]">{art.title}</div>
                <div className="text-xs text-[var(--text-muted)] mt-1">
                  {art.source} • Signal {Math.round(art.importance_score)}
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-2xl surface-card p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Cpu className="h-4 w-4 text-indigo-400" />
            New Model Releases & Architectures
          </div>
          <div className="space-y-3">
            {data.new_models.map((art) => (
              <Link
                key={art.id}
                href={`/studio/${art.id}`}
                className="block p-3.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-card)] spring-interactive hover:border-[var(--border-accent)]"
              >
                <div className="text-sm font-medium text-[var(--text-primary)]">{art.title}</div>
                <div className="text-xs text-[var(--text-muted)] mt-1">
                  {art.source} • Signal {Math.round(art.importance_score)}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Recently Featured AI Tools */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-indigo-400" />
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Featured AI Tools & Frameworks</h2>
          </div>
          <Link href="/tools" className="text-xs text-indigo-300 hover:text-indigo-200 inline-flex items-center gap-1">
            Explore all tools
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.recent_tools.map((tool) => (
            <Link
              key={tool.id}
              href="/tools"
              className="rounded-2xl surface-card spring-interactive hover:border-[var(--border-accent)] p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-zinc-100">{tool.name}</span>
                {tool.is_open_source && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    OSS
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 line-clamp-2">{tool.tagline}</p>
              <div className="text-[11px] text-zinc-500">{tool.category}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
