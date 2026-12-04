"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BookOpen, ExternalLink, Search } from "lucide-react";
import { orbitApi } from "@/lib/api";
import type { ToolItem } from "@/lib/types";

const TOOL_CATEGORIES = [
  "All",
  "AI developer tools",
  "ML frameworks",
  "LLM APIs",
  "Agent frameworks",
  "Image and video generation tools",
  "Coding assistants",
  "Open-source projects",
  "Deployment and inference tools",
];

export default function ToolsPage() {
  const [tools, setTools] = useState<ToolItem[]>([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [ossOnly, setOssOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadTools = useCallback(async () => {
    setLoading(true);
    try {
      const res = await orbitApi.getTools({ category, search, open_source_only: ossOnly });
      setTools(res);
    } finally {
      setLoading(false);
    }
  }, [category, search, ossOnly]);

  useEffect(() => {
    loadTools();
  }, [loadTools]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">AI Tool Explorer</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Curated discovery directory of AI frameworks, inference engines, LLM APIs, and developer tools.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tools, frameworks, or capabilities..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#111114] border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <button
          onClick={() => setOssOnly(!ossOnly)}
          className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
            ossOnly
              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
              : "bg-[#111114] border-zinc-800 text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Open-Source Only
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {TOOL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              category === cat
                ? "bg-indigo-600/20 border-indigo-500/50 text-indigo-300"
                : "bg-[#111114] border-zinc-800 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-64 rounded-xl bg-zinc-900 border border-zinc-800" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {tools.map((tool) => (
            <article
              key={tool.id}
              className="rounded-xl border border-zinc-800/90 bg-[#111114] p-6 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-semibold text-white">{tool.name}</h2>
                      {tool.is_open_source && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          Open Source
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5">{tool.tagline}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-md text-[11px] bg-zinc-900 border border-zinc-800 text-zinc-300 shrink-0">
                    {tool.category}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-zinc-500 uppercase tracking-wider text-[10px]">What it does</span>
                    <p className="text-zinc-300 mt-0.5 leading-relaxed">{tool.what_it_does}</p>
                  </div>
                  <div>
                    <span className="text-zinc-500 uppercase tracking-wider text-[10px]">Why it matters</span>
                    <p className="text-zinc-300 mt-0.5 leading-relaxed">{tool.why_it_matters}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-zinc-950/60 border border-zinc-800/80 p-3 space-y-1.5">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-500">Main Features</div>
                    <ul className="space-y-1 text-zinc-300">
                      {tool.features.map((f, i) => (
                        <li key={i}>• {f}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg bg-zinc-950/60 border border-zinc-800/80 p-3 space-y-1.5">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-500">Example Use Cases</div>
                    <ul className="space-y-1 text-zinc-300">
                      {tool.use_cases.map((u, i) => (
                        <li key={i}>• {u}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="text-xs text-zinc-400">
                  <span className="text-zinc-500">Pricing: </span>
                  {tool.pricing}
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-800/70 flex items-center gap-3">
                <a
                  href={tool.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                >
                  Official Site
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={tool.docs_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Documentation
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
