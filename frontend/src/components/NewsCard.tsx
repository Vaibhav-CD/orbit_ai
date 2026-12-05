"use client";

import React from "react";
import Link from "next/link";
import { Bookmark, CheckCircle2, ExternalLink, GraduationCap } from "lucide-react";
import type { Article } from "@/lib/types";

interface NewsCardProps {
  article: Article;
  onToggleBookmark?: (article: Article) => void;
}

export function NewsCard({ article, onToggleBookmark }: NewsCardProps) {
  const dateStr = new Date(article.published_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const scoreColor =
    article.importance_score >= 92
      ? "text-emerald-300 bg-emerald-500/10 border-emerald-500/35"
      : article.importance_score >= 85
      ? "text-cyan-300 bg-cyan-500/10 border-cyan-500/35"
      : "text-zinc-300 bg-slate-800/70 border-slate-700";

  return (
    <article className="group rounded-xl border border-slate-800/85 bg-[#0b0d16]/85 backdrop-blur-md hover:border-indigo-500/45 hover:shadow-[0_0_26px_-10px_rgba(99,102,241,0.4)] transition-all p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-slate-900/90 text-indigo-200 border border-slate-700/70">
            {article.category}
          </span>
          <div className="flex items-center gap-2">
            {article.is_completed && (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Learned
              </span>
            )}
            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono border ${scoreColor}`}>
              SIGNAL {Math.round(article.importance_score)}
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-base font-semibold text-zinc-100 leading-snug group-hover:text-white">
            {article.title}
          </h3>
          <div className="mt-1.5 flex items-center gap-2 text-xs text-zinc-500">
            <span className="text-zinc-400 font-medium">{article.source}</span>
            <span>•</span>
            <time dateTime={article.published_at}>{dateStr}</time>
            {article.is_demo && (
              <>
                <span>•</span>
                <span className="text-amber-400/90 font-mono text-[10px] uppercase tracking-wide">Demo Sample</span>
              </>
            )}
          </div>
        </div>

        <p className="text-sm text-zinc-400 leading-relaxed line-clamp-2">{article.summary}</p>
      </div>

      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link
            href={`/studio/${article.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-500/25 transition-colors"
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Deep dive
          </Link>
          <a
            href={article.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900/90 hover:bg-slate-800 text-zinc-300 border border-slate-800 transition-colors"
          >
            Read more
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        {onToggleBookmark && (
          <button
            onClick={() => onToggleBookmark(article)}
            title={article.is_bookmarked ? "Remove bookmark" : "Bookmark article"}
            className={`p-2 rounded-lg border transition-colors ${
              article.is_bookmarked
                ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                : "bg-slate-900/70 border-slate-800 text-zinc-400 hover:text-zinc-200 hover:border-slate-700"
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${article.is_bookmarked ? "fill-current" : ""}`} />
          </button>
        )}
      </div>
    </article>
  );
}
