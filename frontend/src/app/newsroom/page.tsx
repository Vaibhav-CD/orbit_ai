"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RefreshCw, Search } from "lucide-react";
import { orbitApi } from "@/lib/api";
import type { Article } from "@/lib/types";
import { NewsCard } from "@/components/NewsCard";
import { useJargon } from "@/components/JargonContext";

const CATEGORIES = [
  "All",
  "AI models and LLMs",
  "Machine learning and deep learning",
  "AI research and scientific papers",
  "AI engineering and infrastructure",
  "Multimodal AI",
  "AI agents and automation",
  "Robotics and autonomous systems",
  "AI startups and business",
  "Open-source AI",
  "AI policy and safety",
];

function NewsroomContent() {
  const { jargonLevel } = useJargon();
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";

  const [articles, setArticles] = useState<Article[]>([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState(initialSearch);
  const [dateRange, setDateRange] = useState("all");
  const [sort, setSort] = useState("importance");
  const [loading, setLoading] = useState(true);
  const [ingesting, setIngesting] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [sources, setSources] = useState<{ name: string; default_cat: string }[]>([]);

  useEffect(() => {
    orbitApi.getSources().then(setSources).catch(() => {});
  }, []);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const data = await orbitApi.getArticles({ category, search, date_range: dateRange, sort, level: jargonLevel });
      setArticles(data);
    } catch (err) {
      setStatusBanner(err instanceof Error ? err.message : "Failed to load newsroom");
    } finally {
      setLoading(false);
    }
  }, [category, search, dateRange, sort, jargonLevel]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const handleToggleBookmark = async (article: Article) => {
    if (article.is_bookmarked) {
      await orbitApi.removeBookmark(article.id);
    } else {
      await orbitApi.addBookmark(article.id);
    }
    fetchArticles();
  };

  const handleIngest = async () => {
    setIngesting(true);
    setStatusBanner(null);
    try {
      const res = await orbitApi.triggerIngest();
      setStatusBanner(
        `Ingestion complete: ${res.inserted} new items collected, ${res.duplicates_skipped} duplicates removed across ${res.sources_checked} sources.`
      );
      await fetchArticles();
    } catch (err) {
      setStatusBanner(err instanceof Error ? err.message : "Ingestion failed");
    } finally {
      setIngesting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">AI Newsroom</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Deduplicated, categorized AI intelligence with importance scoring and source attribution.
          </p>
        </div>
        <button
          onClick={handleIngest}
          disabled={ingesting}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors disabled:opacity-50 self-start"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${ingesting ? "animate-spin" : ""}`} />
          {ingesting ? "Collecting Sources..." : "Collect New Updates"}
        </button>
      </div>

      {statusBanner && (
        <div className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs text-zinc-200">
          {statusBanner}
        </div>
      )}

      {sources.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400">
          <span className="font-mono uppercase tracking-wider text-zinc-500 mr-1">Tracked Feeds:</span>
          {sources.map((s) => (
            <span
              key={s.name}
              className="px-2 py-0.5 rounded bg-slate-900/80 border border-slate-800 text-zinc-300"
            >
              {s.name}
            </span>
          ))}
        </div>
      )}

      {/* Search + Date + Sort Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="h-4 w-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search headlines, summaries, or sources..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#111114] border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#111114] border border-zinc-800 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All dates</option>
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#111114] border border-zinc-800 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="importance">Sort by Importance</option>
            <option value="recent">Sort by Most Recent</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
              category === cat
                ? "bg-indigo-600/20 border-indigo-500/50 text-indigo-300"
                : "bg-[#111114] border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-48 rounded-xl bg-zinc-900 border border-zinc-800" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-[#111114] p-10 text-center space-y-2">
          <p className="text-sm font-medium text-zinc-200">No matching developments found</p>
          <p className="text-xs text-zinc-500">Try clearing your search or switching category/date filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {articles.map((art) => (
            <NewsCard key={art.id} article={art} onToggleBookmark={handleToggleBookmark} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function NewsroomPage() {
  return (
    <Suspense fallback={<div className="text-sm text-zinc-400">Loading Newsroom...</div>}>
      <NewsroomContent />
    </Suspense>
  );
}
