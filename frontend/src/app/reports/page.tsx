"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, FileBarChart2, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";
import { orbitApi } from "@/lib/api";
import type { ReportItem, WeeklyReport } from "@/lib/types";

function ReportSection({ title, items }: { title: string; items: ReportItem[] }) {
  return (
    <section className="rounded-xl border border-zinc-800/90 bg-[#111114] p-5 space-y-3">
      <h2 className="text-base font-semibold text-white">{title}</h2>
      <div className="space-y-3">
        {items.map((item, idx) => {
          const isForecast = item.kind === "forecast";
          return (
            <div
              key={idx}
              className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-zinc-100">{item.title}</h3>
                {isForecast ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/30">
                    <Sparkles className="h-3 w-3" />
                    AI Forecast {item.confidence ? `• ${item.confidence}` : ""}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                    <ShieldCheck className="h-3 w-3" />
                    Factual Report
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">{item.summary}</p>
              {item.source_url && (
                <a
                  href={item.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:underline"
                >
                  Source: {item.source || "Reference"}
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function WeeklyReportPage() {
  const [report, setReport] = useState<WeeklyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    orbitApi
      .getWeeklyReport()
      .then(setReport)
      .finally(() => setLoading(false));
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const fresh = await orbitApi.generateWeeklyReport();
      setReport(fresh);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <div className="h-64 rounded-xl bg-zinc-900 border border-zinc-800 animate-pulse" />;
  }

  if (!report) {
    return <div className="text-sm text-zinc-400">No weekly intelligence report found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-medium uppercase tracking-wider">
            <FileBarChart2 className="h-4 w-4" />
            Weekly Intelligence Report
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white mt-1">{report.week_label}</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Generated {new Date(report.generated_at).toLocaleString()} • Factual reporting and AI forecasts are explicitly separated.
          </p>
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50 self-start"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${generating ? "animate-spin" : ""}`} />
          {generating ? "Synthesizing..." : "Generate Fresh Report"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ReportSection title="1. Biggest Developments" items={report.biggest_developments} />
        <ReportSection title="2. Significant Research Breakthroughs" items={report.research_breakthroughs} />
        <ReportSection title="3. New Models & Capabilities" items={report.new_models} />
        <ReportSection title="4. Emerging Technology Trends" items={report.emerging_trends} />
        <ReportSection title="5. Important Industry Movements" items={report.industry_movements} />
        <ReportSection title="6. Open-Source Developments" items={report.open_source_updates} />
        <ReportSection title="7. Technologies Worth Learning" items={report.technologies_to_learn} />
        <ReportSection title="8. Topics Likely to Become Important" items={report.upcoming_topics} />
      </div>
    </div>
  );
}
