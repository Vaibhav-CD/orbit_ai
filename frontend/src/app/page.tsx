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
  },
  {
    href: "/newsroom",
    title: "AI Newsroom",
    desc: "10-category live feed with deduplication, signal scoring, and instant search.",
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
      {/* Crisp Opaque Hero Container (no blur behind dense text) */}
      <section className="relative rounded-3xl surface-card p-6 sm:p-8 lg:p-10 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-soft)] border border-[var(--border-accent)] text-[11px] font-mono uppercase tracking-wider text-indigo-300">
              <Sparkles className="h-3 w-3" />
              Personal AI Intelligence
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[var(--text-primary)]">
                ORBIT
              </h1>
              <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
                Stay informed. Understand deeply. Think ahead.
              </p>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                Your personal AI command center combining live research feeds, 3-level first-principles learning, and daily mastery sprints.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="spring-interactive inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white shadow-lg shadow-indigo-500/20"
              >
                Enter Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/studio"
                className="spring-interactive inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium bg-[var(--surface-elevated)] hover:bg-white/[0.08] text-[var(--text-primary)] border border-[var(--border-card)]"
              >
                <GraduationCap className="h-4 w-4 text-indigo-400" />
                Learning Studio
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <div className="rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-card)] p-3">
                <div className="text-lg font-semibold text-[var(--text-primary)]">8+</div>
                <div className="text-[11px] text-[var(--text-muted)]">Live Feeds</div>
              </div>
              <div className="rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-card)] p-3">
                <div className="text-lg font-semibold text-[var(--text-primary)]">3</div>
                <div className="text-[11px] text-[var(--text-muted)]">Jargon Levels</div>
              </div>
              <div className="rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-card)] p-3">
                <div className="text-lg font-semibold text-[var(--text-primary)]">60s</div>
                <div className="text-[11px] text-[var(--text-muted)]">AI Blitz</div>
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

      {/* Primary Module Cards (Opaque High-Contrast Surfaces) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Explore Modules
          </h2>
          <Link
            href="/dashboard"
            className="text-xs text-indigo-300 hover:text-indigo-200 inline-flex items-center gap-1"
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
                className="group rounded-2xl surface-card spring-interactive hover:border-[var(--border-accent)] p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-[var(--accent-soft)] border border-[var(--border-accent)] text-indigo-300 flex items-center justify-center">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-semibold text-[var(--text-primary)]">{mod.title}</span>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-indigo-300 transition-colors" />
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{mod.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
