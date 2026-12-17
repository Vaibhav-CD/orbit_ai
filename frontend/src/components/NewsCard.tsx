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
      ? "text-indigo-300 bg-[var(--accent-soft)] border-[var(--border-accent)]"
      : "text-[var(--text-secondary)] bg-white/[0.04] border-[var(--border-card)]";

  return (
    <article className="group rounded-2xl surface-card spring-interactive hover:border-[var(--border-accent)] p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[var(--accent-soft)] text-indigo-200 border border-[var(--border-accent)]">
            {article.category}
          </span>
          <div className="flex items-center gap-2">
            {article.is_completed && (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300 font-medium">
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
          <h3 className="text-base font-semibold text-[var(--text-primary)] leading-snug">
            {article.title}
          </h3>
          <div className="mt-1.5 flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="text-[var(--text-secondary)] font-medium">{article.source}</span>
            <span>•</span>
            <time dateTime={article.published_at}>{dateStr}</time>
            {article.is_demo && (
              <>
                <span>•</span>
                <span className="text-amber-300 font-mono text-[10px] uppercase tracking-wide">Demo</span>
              </>
            )}
          </div>
        </div>

        <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">{article.summary}</p>
      </div>

      <div className="pt-3 border-t border-[var(--border-card)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link
            href={`/studio/${article.id}`}
            className="spring-interactive inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white"
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Deep dive
          </Link>
          <a
            href={article.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="spring-interactive inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[var(--surface-elevated)] hover:bg-white/[0.08] text-[var(--text-secondary)] border border-[var(--border-card)]"
          >
            Read more
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        {onToggleBookmark && (
          <button
            onClick={() => onToggleBookmark(article)}
            title={article.is_bookmarked ? "Remove bookmark" : "Bookmark article"}
            className={`spring-interactive p-2 rounded-xl border ${
              article.is_bookmarked
                ? "bg-amber-500/15 border-amber-500/35 text-amber-300"
                : "bg-[var(--surface-elevated)] border-[var(--border-card)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${article.is_bookmarked ? "fill-current" : ""}`} />
          </button>
        )}
      </div>
    </article>
  );
}
