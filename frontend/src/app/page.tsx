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
  Satellite,
} from "lucide-react";
import { OrbitalTelemetryGraphic } from "@/components/OrbitalTelemetryGraphic";

const MODULES = [
  {
    href: "/dashboard",
    title: "Command Briefing",
    desc: "Today's top AI developments, trending tech, research breakthroughs, and daily progress.",
    icon: LayoutDashboard,
  },
  {
    href: "/newsroom",
    title: "AI Newsroom",
    desc: "10-category live feed with deduplication, importance scoring, and search.",
    icon: Newspaper,
  },
  {
    href: "/studio",
    title: "Learning Studio",
    desc: "9-section deep dives, math foundations, quizzes, and an AI tutor across 3 jargon levels.",
    icon: GraduationCap,
  },
  {
    href: "/tools",
    title: "AI Tool Explorer",
    desc: "Curated directory of ML frameworks, inference engines, LLM APIs, and agent stacks.",
    icon: Compass,
  },
  {
    href: "/reports",
    title: "Weekly Report",
    desc: "Synthesized intelligence cycles clearly separating factual reporting from AI forecasts.",
    icon: FileBarChart2,
  },
  {
    href: "/knowledge",
    title: "Knowledge Base",
    desc: "Daily streaks, XP ranks, 60s AI Blitz sprints, bookmarks, and personal AI glossary.",
    icon: BookOpen,
  },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      {/* Hero Section with Prominent 3D Revolving Orbit Visualization */}
      <section className="relative rounded-2xl border border-indigo-500/25 bg-[#070914]/80 backdrop-blur-xl p-6 sm:p-8 lg:p-10 overflow-hidden space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-[11px] font-mono uppercase tracking-wider text-cyan-300">
              <Satellite className="h-3.5 w-3.5" />
              Personal AI Intelligence &amp; Learning Platform
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white">
              ORBIT
            </h1>
            <p className="text-base sm:text-lg text-zinc-300">
              Stay informed. Understand deeply. Think ahead.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 transition-all"
            >
              Enter Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/studio"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium bg-slate-900/90 hover:bg-slate-800 text-zinc-200 border border-slate-700/80 transition-colors"
            >
              <GraduationCap className="h-4 w-4 text-cyan-400" />
              Learning Studio
            </Link>
          </div>
        </div>

        {/* Full-Width 3D Revolving Earth, Satellites & AI Buzzwords */}
        <OrbitalTelemetryGraphic
          demoMode={false}
          signalCount={10}
          heightClass="h-[340px] sm:h-[420px] lg:h-[460px]"
        />
      </section>

      {/* Quick Navigation Grid to Remaining Pages */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-mono uppercase tracking-wider text-zinc-400">
            Explore ORBIT Modules
          </h2>
          <Link
            href="/dashboard"
            className="text-xs text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1"
          >
            Open Briefing Dashboard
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
                className="group rounded-xl border border-slate-800/85 bg-[#0b0d16]/85 backdrop-blur-md hover:border-indigo-500/45 p-5 space-y-2.5 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-cyan-400" />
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
