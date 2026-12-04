"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, GraduationCap } from "lucide-react";
import { orbitApi } from "@/lib/api";
import type { Article } from "@/lib/types";

export default function StudioIndexPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orbitApi
      .getArticles({ sort: "importance" })
      .then(setArticles)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-indigo-400 text-xs font-medium uppercase tracking-wider">
          <GraduationCap className="h-4 w-4" />
          Learning Studio
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-white mt-1">
          Deep-Dive Curriculum
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Select any AI development to study its first principles, math foundations, architecture, limitations, and knowledge check across 3 depth levels.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-36 rounded-xl bg-zinc-900 border border-zinc-800" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {articles.map((art) => (
            <Link
              key={art.id}
              href={`/studio/${art.id}`}
              className="group rounded-xl border border-zinc-800/90 bg-[#111114] hover:border-indigo-500/50 p-5 flex flex-col justify-between gap-4 transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                    {art.category}
                  </span>
                  {art.is_completed && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Completed
                    </span>
                  )}
                </div>
                <h2 className="text-base font-semibold text-zinc-100 group-hover:text-white">{art.title}</h2>
                <p className="text-xs text-zinc-400 line-clamp-2">{art.summary}</p>
              </div>
              <div className="flex items-center justify-between text-xs text-indigo-400 font-medium pt-2 border-t border-zinc-800/70">
                <span>Launch 9-Section Study Module</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
