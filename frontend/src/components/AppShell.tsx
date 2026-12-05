"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  FileBarChart2,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Newspaper,
  Radio,
  X,
} from "lucide-react";
import { SpaceBackground3D } from "@/components/SpaceBackground3D";
import { useJargon } from "@/components/JargonContext";
import type { ExplanationLevel } from "@/lib/types";

const JARGON_OPTIONS: { id: ExplanationLevel; label: string; hint: string }[] = [
  { id: "beginner", label: "Beginner", hint: "Plain English, zero jargon" },
  { id: "intermediate", label: "Intermediate", hint: "Engineering & tradeoffs" },
  { id: "expert", label: "Expert", hint: "Deep research & math" },
];

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/newsroom", label: "AI Newsroom", icon: Newspaper },
  { href: "/studio", label: "Learning Studio", icon: GraduationCap },
  { href: "/tools", label: "AI Tool Explorer", icon: Compass },
  { href: "/reports", label: "Weekly Report", icon: FileBarChart2 },
  { href: "/knowledge", label: "Knowledge Base", icon: BookOpen },
];

function MiniOrbitLogo() {
  return (
    <div className="relative h-9 w-9 rounded-lg bg-[#0d1021] border border-indigo-500/35 flex items-center justify-center shadow-[0_0_16px_-4px_rgba(99,102,241,0.6)]">
      <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
        <circle cx="18" cy="18" r="13" fill="none" stroke="rgba(56,189,248,0.35)" strokeWidth="1" strokeDasharray="2 2" />
        <ellipse
          cx="18"
          cy="18"
          rx="14"
          ry="6"
          fill="none"
          stroke="rgba(129,140,248,0.6)"
          strokeWidth="1"
          transform="rotate(-25 18 18)"
        />
        <circle cx="18" cy="18" r="4.5" fill="#6366f1" />
        <g className="animate-orbit-med" style={{ transformOrigin: "18px 18px" }}>
          <circle cx="18" cy="5" r="2" fill="#22d3ee" />
        </g>
      </svg>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { jargonLevel, setJargonLevel } = useJargon();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="relative min-h-screen bg-[#05060b] text-zinc-100 flex">
      {/* 3D Starfield + Deep Space Nebula Layer */}
      <SpaceBackground3D />
      <div className="pointer-events-none fixed inset-0 -z-10 space-grid-bg" />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-800/80 bg-[#070912]/90 backdrop-blur-xl">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-800/80">
          <MiniOrbitLogo />
          <div>
            <div className="text-sm font-semibold tracking-[0.18em] text-white">ORBIT</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-400/80">AI Telemetry</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? "bg-indigo-500/15 text-white border border-indigo-500/40 shadow-[0_0_20px_-8px_rgba(99,102,241,0.7)]"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-slate-900/70 border border-transparent"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-cyan-400" : "text-zinc-500"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80 space-y-3">
          {/* Global Jargon / Language Level Selector */}
          <div className="rounded-lg bg-slate-900/70 border border-slate-800/90 p-2.5 space-y-2">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              <span>Jargon Level</span>
              <span className="text-cyan-400">{jargonLevel}</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {JARGON_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setJargonLevel(opt.id)}
                  title={opt.hint}
                  className={`py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                    jargonLevel === opt.id
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-950/70 text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-mono text-emerald-300">
            <Radio className="h-3 w-3 animate-pulse" />
            <span>ORBITAL LINK: ONLINE</span>
          </div>
          <div className="rounded-lg bg-slate-900/60 border border-slate-800/80 p-3">
            <p className="text-xs font-medium text-zinc-200">Stay informed.</p>
            <p className="text-xs text-zinc-400">Understand deeply. Think ahead.</p>
          </div>
        </div>
      </aside>

      {/* Mobile Topbar */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 h-14 bg-[#070912]/95 backdrop-blur-xl border-b border-slate-800/80 px-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <MiniOrbitLogo />
          <span className="text-sm font-semibold tracking-[0.18em]">ORBIT</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-slate-800"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-30 bg-black/75 pt-14" onClick={() => setMobileOpen(false)}>
          <nav
            className="bg-[#070912] border-b border-slate-800 p-3 space-y-1"
            onClick={(e) => e.stopPropagation()}
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                    active ? "bg-indigo-500/15 text-white border border-indigo-500/40" : "text-zinc-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4 text-cyan-400" />
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2 border-t border-slate-800/80">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5 px-1">
                Jargon Level
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {JARGON_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setJargonLevel(opt.id)}
                    className={`py-1.5 px-2 rounded text-xs font-medium transition-colors ${
                      jargonLevel === opt.id
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-900 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pt-14 lg:pt-0 min-w-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
