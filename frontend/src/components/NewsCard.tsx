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

  const score = Math.round(article.importance_score);
  const scoreColor =
    score >= 92
      ? "text-emerald-300 bg-emerald-500/10 border-emerald-500/30"
      : score >= 85
      ? "text-cyan-300 bg-cyan-500/10 border-cyan-500/30"
      : "text-zinc-300 bg-white/[0.04] border-white/10";

  return (
    <article className="group rounded-2xl bento-card p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-indigo-500/10 text-indigo-200 border border-indigo-400/20">
            {article.category}
          </span>
          <div className="flex items-center gap-2">
            {article.is_completed && (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Learned
              </span>
            )}
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono border ${scoreColor}`}>
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {score}
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-base font-semibold text-zinc-100 leading-snug group-hover:text-white transition-colors">
            {article.title}
          </h3>
          <div className="mt-1.5 flex items-center gap-2 text-xs text-zinc-500">
            <span className="text-zinc-300 font-medium">{article.source}</span>
            <span>•</span>
            <time dateTime={article.published_at}>{dateStr}</time>
            {article.is_demo && (
              <>
                <span>•</span>
                <span className="text-amber-400/90 font-mono text-[10px] uppercase tracking-wide">Demo</span>
              </>
            )}
          </div>
        </div>

        <p className="text-sm text-zinc-400 leading-relaxed line-clamp-2">{article.summary}</p>
      </div>

      <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link
            href={`/studio/${article.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-500/25 transition-colors"
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Deep dive
          </Link>
          <a
            href={article.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/[0.08] transition-colors"
          >
            Read more
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        {onToggleBookmark && (
          <button
            onClick={() => onToggleBookmark(article)}
            title={article.is_bookmarked ? "Remove bookmark" : "Bookmark article"}
            className={`p-2 rounded-xl border transition-colors ${
              article.is_bookmarked
                ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                : "bg-white/[0.03] border-white/[0.08] text-zinc-400 hover:text-zinc-200 hover:border-white/20"
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${article.is_bookmarked ? "fill-current" : ""}`} />
          </button>
        )}
      </div>
    </article>
  );
}
