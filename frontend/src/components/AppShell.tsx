"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Compass,
  FileBarChart2,
  Flame,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Newspaper,
  Orbit,
  Radio,
  Search,
  UserCheck,
  X,
} from "lucide-react";
import { SpaceBackground3D } from "@/components/SpaceBackground3D";
import { useAuth } from "@/components/AuthContext";
import { useJargon } from "@/components/JargonContext";
import { orbitApi } from "@/lib/api";
import type { ExplanationLevel } from "@/lib/types";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Orbit },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/newsroom", label: "AI Newsroom", icon: Newspaper },
  { href: "/studio", label: "Learning Studio", icon: GraduationCap },
  { href: "/tools", label: "AI Tool Explorer", icon: Compass },
  { href: "/reports", label: "Weekly Report", icon: FileBarChart2 },
  { href: "/knowledge", label: "Knowledge Base", icon: BookOpen },
];

const JARGON_OPTIONS: { id: ExplanationLevel; label: string; hint: string }[] = [
  { id: "beginner", label: "Beginner", hint: "Plain English, zero jargon" },
  { id: "intermediate", label: "Intermediate", hint: "Engineering & tradeoffs" },
  { id: "expert", label: "Expert", hint: "Deep research & math" },
];

function MiniOrbitLogo() {
  return (
    <div className="relative h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/10 border border-white/15 flex items-center justify-center shadow-[0_0_20px_-4px_rgba(99,102,241,0.6)]">
      <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
        <circle cx="18" cy="18" r="13" fill="none" stroke="rgba(56,189,248,0.35)" strokeWidth="1" strokeDasharray="2 2" />
        <ellipse
          cx="18"
          cy="18"
          rx="14"
          ry="6"
          fill="none"
          stroke="rgba(129,140,248,0.65)"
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
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { jargonLevel, setJargonLevel } = useJargon();
  const { user, configured: supabaseReady, signIn, signUp, signOut } = useAuth();

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [streakInfo, setStreakInfo] = useState<{ streak: number; xp: number; rank: string } | null>(null);
  const [quickSearch, setQuickSearch] = useState("");

  useEffect(() => {
    orbitApi
      .getKnowledgeStats()
      .then((s) => setStreakInfo({ streak: s.streak_days, xp: s.xp, rank: s.rank_title }))
      .catch(() => {});
  }, [pathname]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthMsg(null);
    const err = authMode === "signin" ? await signIn(email, password) : await signUp(email, password);
    setAuthBusy(false);
    if (err) {
      setAuthMsg(err);
    } else if (authMode === "signup") {
      setAuthMsg("Account created! Check your email to confirm (if enabled), then sign in.");
    } else {
      setAuthModalOpen(false);
      window.location.reload();
    }
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSearch.trim()) return;
    router.push(`/newsroom?search=${encodeURIComponent(quickSearch.trim())}`);
    setQuickSearch("");
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="relative min-h-screen bg-[#04050a] text-zinc-100 flex">
      {/* 3D Starfield + Deep Space Grid Layer */}
      <SpaceBackground3D />
      <div className="pointer-events-none fixed inset-0 -z-10 space-grid-bg" />

      {/* Desktop Floating Liquid-Glass Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-3 lg:left-3 rounded-2xl liquid-glass z-30 overflow-hidden">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-[var(--border-hairline)]">
          <MiniOrbitLogo />
          <div>
            <div className="text-sm font-semibold tracking-[0.22em] text-[var(--text-primary)]">ORBIT</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-indigo-300">Spatial AI Intel</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group spring-interactive flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--text-primary)] border border-[var(--border-accent)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/[0.04] border border-transparent"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-indigo-400" : "text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-white/[0.07] space-y-2.5">
          {streakInfo && (
            <Link
              href="/knowledge"
              className="flex items-center justify-between px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/5 border border-amber-500/25 hover:border-amber-400/50 transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-300">
                <Flame className="h-3.5 w-3.5" />
                {streakInfo.streak}d streak
              </span>
              <span className="text-[11px] font-mono text-cyan-300">{streakInfo.xp} XP</span>
            </Link>
          )}

          {/* Global Jargon Level Segmented Control */}
          <div className="rounded-xl bg-black/35 border border-white/[0.07] p-2 space-y-1.5">
            <div className="flex items-center justify-between px-1 text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              <span>Jargon Depth</span>
              <span className="text-cyan-400">{jargonLevel}</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {JARGON_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setJargonLevel(opt.id)}
                  title={opt.hint}
                  className={`py-1 px-1.5 rounded-lg text-[11px] font-medium transition-all ${
                    jargonLevel === opt.id
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/40"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Account / Supabase Auth */}
          {user ? (
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.08] text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <UserCheck className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                <span className="truncate text-zinc-200">{user.email}</span>
              </div>
              <button
                onClick={async () => {
                  await signOut();
                  window.location.reload();
                }}
                title="Sign out"
                className="text-zinc-400 hover:text-white shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/30 text-xs font-medium text-indigo-200 transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              {supabaseReady ? "Sign In / Sync" : "Guest Mode"}
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Topbar (Liquid Glass) */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 h-14 liquid-glass border-x-0 border-t-0 px-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <MiniOrbitLogo />
          <span className="text-sm font-semibold tracking-[0.2em]">ORBIT</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="spring-interactive p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.06]"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer with Dimming Scrim */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-[var(--surface-scrim)] pt-14"
          onClick={() => setMobileOpen(false)}
        >
          <nav
            className="liquid-glass border-x-0 border-t-0 p-3 space-y-1"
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
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                    active ? "bg-indigo-500/20 text-white border border-indigo-400/35" : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  <Icon className="h-4 w-4 text-cyan-400" />
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2 border-t border-white/[0.08]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5 px-1">
                Jargon Depth
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {JARGON_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setJargonLevel(opt.id)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium transition-colors ${
                      jargonLevel === opt.id
                        ? "bg-indigo-600 text-white"
                        : "bg-white/[0.04] text-zinc-400 hover:text-zinc-200"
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

      {/* Main Content Area with Modern Command Header */}
      <main className="flex-1 lg:pl-[17.5rem] pt-14 lg:pt-0 min-w-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-7 space-y-6">
          {/* Desktop Docked Liquid-Glass Command Bar */}
          <header className="hidden lg:flex items-center justify-between gap-4 px-4 py-2.5 rounded-2xl liquid-glass sticky top-3 z-20">
            <form onSubmit={handleQuickSearch} className="relative flex-1 max-w-md">
              <Search className="h-3.5 w-3.5 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search AI breakthroughs, models, papers..."
                className="spring-interactive w-full pl-9 pr-4 py-1.5 rounded-xl bg-black/35 border border-[var(--border-hairline)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-accent)]"
              />
            </form>

            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
                <Radio className="h-3 w-3 animate-pulse" />
                ORBITAL LINK: ONLINE
              </span>
              {streakInfo && (
                <Link
                  href="/knowledge"
                  className="spring-interactive px-2.5 py-1 rounded-full bg-white/[0.04] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-accent)]"
                >
                  {streakInfo.rank}
                </Link>
              )}
            </div>
          </header>

          {children}
        </div>
      </main>

      {/* Supabase Auth Modal (Liquid Glass Popover + Dimming Scrim) */}
      {authModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[var(--surface-scrim)] flex items-center justify-center p-4"
          onClick={() => setAuthModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl liquid-glass p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">
                {authMode === "signin" ? "Sign in to ORBIT" : "Create ORBIT Account"}
              </h2>
              <button onClick={() => setAuthModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            {!supabaseReady ? (
              <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">
                Add <code className="text-amber-200">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code className="text-amber-200">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to enable multi-user login.
              </p>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min 6 chars)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
                {authMsg && <p className="text-xs text-cyan-300">{authMsg}</p>}
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium disabled:opacity-50"
                >
                  {authBusy ? "Please wait..." : authMode === "signin" ? "Sign In" : "Create Account"}
                </button>
              </form>
            )}

            <div className="text-center text-xs text-zinc-400">
              {authMode === "signin" ? (
                <button onClick={() => setAuthMode("signup")} className="text-cyan-400 hover:underline">
                  Need an account? Sign up
                </button>
              ) : (
                <button onClick={() => setAuthMode("signin")} className="text-cyan-400 hover:underline">
                  Already have an account? Sign in
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
