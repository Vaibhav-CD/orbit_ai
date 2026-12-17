"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  FileBarChart2,
  GraduationCap,
  LayoutDashboard,
  Newspaper,
  Sparkles,
} from "lucide-react";
import { OrbitalTelemetryGraphic } from "@/components/OrbitalTelemetryGraphic";

const MODULES = [
  {
    href: "/dashboard",
    title: "Command Briefing",
    desc: "Today's top AI developments, trending tech, research breakthroughs, and daily progress.",
    icon: LayoutDashboard,
    accent: "from-indigo-500/20 to-cyan-500/10 text-cyan-300",
  },
  {
    href: "/newsroom",
    title: "AI Newsroom",
    desc: "10-category live feed with deduplication, signal scoring, and instant search.",
    icon: Newspaper,
    accent: "from-cyan-500/20 to-emerald-500/10 text-emerald-300",
  },
  {
    href: "/studio",
    title: "Learning Studio",
    desc: "9-section deep dives, math foundations, quizzes, and an AI tutor across 3 jargon levels.",
    icon: GraduationCap,
    accent: "from-violet-500/20 to-indigo-500/10 text-indigo-300",
  },
  {
    href: "/tools",
    title: "AI Tool Explorer",
    desc: "Curated directory of ML frameworks, inference engines, LLM APIs, and agent stacks.",
    icon: Compass,
    accent: "from-sky-500/20 to-indigo-500/10 text-sky-300",
  },
  {
    href: "/reports",
    title: "Weekly Report",
    desc: "Synthesized intelligence cycles clearly separating factual reporting from AI forecasts.",
    icon: FileBarChart2,
    accent: "from-amber-500/20 to-orange-500/10 text-amber-300",
  },
  {
    href: "/knowledge",
    title: "Knowledge Base",
    desc: "Daily streaks, XP ranks, 60s AI Blitz sprints, bookmarks, and personal AI glossary.",
    icon: BookOpen,
    accent: "from-emerald-500/20 to-cyan-500/10 text-emerald-300",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      {/* Next-Gen Spatial Bento Hero */}
      <section className="relative rounded-3xl glass-panel p-6 sm:p-8 lg:p-10 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-mono uppercase tracking-wider text-cyan-300">
              <Sparkles className="h-3 w-3" />
              Next-Gen AI Intelligence
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight bg-gradient-to-br from-white via-zinc-100 to-indigo-300 bg-clip-text text-transparent">
                ORBIT
              </h1>
              <p className="text-base sm:text-lg text-zinc-300 leading-relaxed">
                Stay informed. Understand deeply. Think ahead.
              </p>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Your personal AI command center combining live research feeds, 3-level first-principles learning, and daily mastery sprints.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-lg shadow-indigo-500/25 transition-all"
              >
                Enter Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 border border-white/10 transition-colors"
              >
                <GraduationCap className="h-4 w-4 text-cyan-400" />
                Learning Studio
              </Link>
            </div>

            {/* Compact Telemetry Highlights */}
            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <div className="rounded-2xl bg-black/30 border border-white/[0.06] p-3">
                <div className="text-lg font-semibold text-white">8+</div>
                <div className="text-[11px] text-zinc-400">Live Feeds</div>
              </div>
              <div className="rounded-2xl bg-black/30 border border-white/[0.06] p-3">
                <div className="text-lg font-semibold text-white">3</div>
                <div className="text-[11px] text-zinc-400">Jargon Levels</div>
              </div>
              <div className="rounded-2xl bg-black/30 border border-white/[0.06] p-3">
                <div className="text-lg font-semibold text-white">60s</div>
                <div className="text-[11px] text-zinc-400">AI Blitz</div>
              </div>
            </div>
          </div>

          {/* Right 3D Orbital Viewport */}
          <div className="lg:col-span-7">
            <OrbitalTelemetryGraphic
              demoMode={false}
              signalCount={10}
              heightClass="h-[340px] sm:h-[420px] lg:h-[460px]"
            />
          </div>
        </div>
      </section>

      {/* Bento Module Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-400">
            Explore Modules
          </h2>
          <Link
            href="/dashboard"
            className="text-xs text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1"
          >
            Open Briefing
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="group rounded-2xl bento-card p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`h-9 w-9 rounded-xl bg-gradient-to-br ${mod.accent} border border-white/10 flex items-center justify-center`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-semibold text-white">{mod.title}</span>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-all" />
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">{mod.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
