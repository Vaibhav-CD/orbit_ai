"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  HelpCircle,
  Plus,
  Send,
  Sparkles,
} from "lucide-react";
import { orbitApi } from "@/lib/api";
import type { Article, ExplanationLevel, LearningModule } from "@/lib/types";
import { useJargon } from "@/components/JargonContext";

const LEVELS: { id: ExplanationLevel; label: string; desc: string }[] = [
  { id: "beginner", label: "Beginner", desc: "Plain English & analogies" },
  { id: "intermediate", label: "Intermediate", desc: "Engineering & tradeoffs" },
  { id: "expert", label: "Expert", desc: "Architecture & math" },
];

export function LearningStudioView({ articleId }: { articleId: number }) {
  const { jargonLevel, setJargonLevel } = useJargon();
  const [article, setArticle] = useState<Article | null>(null);
  const level = jargonLevel === "advanced" ? "expert" : jargonLevel;
  const setLevel = setJargonLevel;
  const [moduleData, setModuleData] = useState<LearningModule | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Quiz state
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  // AI Assistant state
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ q: string; a: string; demo: boolean }[]>([]);

  // Quick Copy & Glossary state
  const [copied, setCopied] = useState(false);
  const [showGlossaryForm, setShowGlossaryForm] = useState(false);
  const [termName, setTermName] = useState("");
  const [termDef, setTermDef] = useState("");
  const [termSaved, setTermSaved] = useState(false);

  const handleCopyBrief = async () => {
    if (!article || !moduleData) return;
    const text = `# ${article.title}\nSource: ${article.source} (${article.source_url})\n\n## What happened?\n${moduleData.what_happened}\n\n## Why does it matter?\n${moduleData.why_it_matters}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveTerm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!article || !termName.trim() || !termDef.trim()) return;
    await orbitApi.addGlossaryTerm({ term: termName, definition: termDef, category: article.category });
    setTermName("");
    setTermDef("");
    setShowGlossaryForm(false);
    setTermSaved(true);
    window.setTimeout(() => setTermSaved(false), 2500);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([orbitApi.getArticle(articleId), orbitApi.getLearningModule(articleId, level)])
      .then(([art, mod]) => {
        if (!active) return;
        setArticle(art);
        setModuleData(mod);
        setAnswers({});
        setQuizSubmitted(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load learning module");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [articleId, level]);

  const handleToggleBookmark = async () => {
    if (!article) return;
    if (article.is_bookmarked) {
      await orbitApi.removeBookmark(article.id);
    } else {
      await orbitApi.addBookmark(article.id);
    }
    const updated = await orbitApi.getArticle(article.id);
    setArticle(updated);
  };

  const handleSubmitQuiz = async () => {
    if (!moduleData || !article) return;
    setQuizSubmitted(true);
    const score = moduleData.quiz.reduce(
      (acc, q, idx) => (answers[idx] === q.correct_index ? acc + 1 : acc),
      0
    );
    setSavingProgress(true);
    try {
      await orbitApi.recordProgress(article.id, level, score);
      setSavedBanner(`Module completed (${level}) — Quiz score ${score}/${moduleData.quiz.length} saved to Knowledge Base.`);
      const updated = await orbitApi.getArticle(article.id);
      setArticle(updated);
    } finally {
      setSavingProgress(false);
    }
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !article) return;
    const qText = question.trim();
    setQuestion("");
    setAsking(true);
    try {
      const res = await orbitApi.askAssistant(article.id, level, qText);
      setChatHistory((prev) => [...prev, { q: qText, a: res.answer, demo: res.is_demo_mode }]);
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        { q: qText, a: err instanceof Error ? err.message : "Assistant error", demo: true },
      ]);
    } finally {
      setAsking(false);
    }
  };

  if (loading && !article) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-28 rounded-xl bg-zinc-900 border border-zinc-800" />
        <div className="h-64 rounded-xl bg-zinc-900 border border-zinc-800" />
      </div>
    );
  }

  if (error || !article || !moduleData) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 space-y-3">
        <p className="text-sm text-red-300">{error || "Learning module not found."}</p>
        <Link href="/studio" className="text-xs text-indigo-400 hover:underline">
          ← Back to Learning Studio
        </Link>
      </div>
    );
  }

  const sections = [
    { num: "01", title: "What happened?", body: moduleData.what_happened },
    { num: "02", title: "Why does it matter?", body: moduleData.why_it_matters },
    { num: "03", title: "Technical deep dive", body: moduleData.technical_deep_dive },
    { num: "04", title: "First-principles explanation", body: moduleData.first_principles },
    { num: "05", title: "Mathematical foundations", body: moduleData.math_foundations, mono: true },
    { num: "06", title: "Practical applications", body: moduleData.practical_applications },
    { num: "07", title: "Limitations", body: moduleData.limitations },
  ];

  const quizScore = moduleData.quiz.reduce(
    (acc, q, idx) => (answers[idx] === q.correct_index ? acc + 1 : acc),
    0
  );

  return (
    <div className="space-y-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/studio"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Learning Modules
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleCopyBrief}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied Brief" : "Copy Brief"}
          </button>
          <button
            onClick={() => setShowGlossaryForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700"
          >
            <Plus className="h-3.5 w-3.5 text-cyan-400" />
            Save to Glossary
          </button>
          <button
            onClick={handleToggleBookmark}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              article.is_bookmarked
                ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700"
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${article.is_bookmarked ? "fill-current" : ""}`} />
            {article.is_bookmarked ? "Bookmarked" : "Bookmark"}
          </button>
          <a
            href={article.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700"
          >
            Primary Source
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {termSaved && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
          Saved concept to your Personal AI Glossary.
        </div>
      )}

      {showGlossaryForm && (
        <form
          onSubmit={handleSaveTerm}
          className="rounded-xl border border-cyan-500/30 bg-[#0b0d16] p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5"
        >
          <input
            type="text"
            required
            value={termName}
            onChange={(e) => setTermName(e.target.value)}
            placeholder="Concept name (e.g. RLVR)"
            className="sm:col-span-4 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-zinc-100 focus:outline-none focus:border-cyan-500"
          />
          <input
            type="text"
            required
            value={termDef}
            onChange={(e) => setTermDef(e.target.value)}
            placeholder="Short definition in your own words..."
            className="sm:col-span-6 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-zinc-100 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            className="sm:col-span-2 px-3 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-medium"
          >
            Save Term
          </button>
        </form>
      )}

      {/* Article Header + Level Selector */}
      <header className="rounded-xl border border-zinc-800/90 bg-gradient-to-br from-[#121218] to-[#0d0d10] p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
            {article.category}
          </span>
          <span className="text-xs text-zinc-400">{article.source}</span>
          {article.is_completed && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Completed
            </span>
          )}
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-white leading-snug">{article.title}</h1>

        {/* 3 Explanation Levels */}
        <div className="pt-2">
          <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-2">Explanation Depth</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {LEVELS.map((lvl) => {
              const active = level === lvl.id;
              return (
                <button
                  key={lvl.id}
                  onClick={() => setLevel(lvl.id)}
                  className={`text-left px-4 py-2.5 rounded-lg border transition-all ${
                    active
                      ? "bg-indigo-600/20 border-indigo-500 text-white"
                      : "bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                  }`}
                >
                  <div className="text-sm font-medium">{lvl.label}</div>
                  <div className="text-[11px] text-zinc-400">{lvl.desc}</div>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {savedBanner && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          {savedBanner}
        </div>
      )}

      {/* Main 2-Column Layout: 9 Sections + Sticky AI Assistant */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-4">
          {sections.map((sec) => (
            <section
              key={sec.num}
              className="rounded-xl border border-zinc-800/90 bg-[#111114] p-5 space-y-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono text-indigo-400">{sec.num}</span>
                <h2 className="text-base font-semibold text-white">{sec.title}</h2>
              </div>
              <p
                className={`text-sm text-zinc-300 leading-relaxed whitespace-pre-line ${
                  sec.mono ? "font-mono text-xs bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3.5" : ""
                }`}
              >
                {sec.body}
              </p>
            </section>
          ))}

          {/* 08. What should I learn next? */}
          <section className="rounded-xl border border-zinc-800/90 bg-[#111114] p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-mono text-indigo-400">08</span>
              <h2 className="text-base font-semibold text-white">What should I learn next?</h2>
            </div>
            <div className="space-y-2">
              {moduleData.learn_next.map((res, idx) => (
                <a
                  key={idx}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-lg bg-zinc-900/70 border border-zinc-800 hover:border-zinc-700 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <BookOpen className="h-4 w-4 text-indigo-400 shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-zinc-100">{res.title}</div>
                      <div className="text-[11px] text-zinc-500">{res.type}</div>
                    </div>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-500" />
                </a>
              ))}
            </div>
          </section>

          {/* 09. Knowledge check */}
          <section className="rounded-xl border border-zinc-800/90 bg-[#111114] p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono text-indigo-400">09</span>
                <h2 className="text-base font-semibold text-white">Knowledge check</h2>
              </div>
              {quizSubmitted && (
                <span className="text-xs font-mono px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  Score: {quizScore}/{moduleData.quiz.length}
                </span>
              )}
            </div>

            <div className="space-y-5">
              {moduleData.quiz.map((q, qIdx) => (
                <div key={qIdx} className="space-y-2.5">
                  <div className="text-sm font-medium text-zinc-100 flex items-start gap-2">
                    <HelpCircle className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span>
                      {qIdx + 1}. {q.question}
                    </span>
                  </div>
                  <div className="space-y-1.5 pl-6">
                    {q.options.map((opt, oIdx) => {
                      const selected = answers[qIdx] === oIdx;
                      const isCorrect = oIdx === q.correct_index;
                      let cls = "bg-zinc-900/70 border-zinc-800 text-zinc-300 hover:border-zinc-700";
                      if (quizSubmitted) {
                        if (isCorrect) cls = "bg-emerald-500/10 border-emerald-500/40 text-emerald-200";
                        else if (selected) cls = "bg-red-500/10 border-red-500/40 text-red-200";
                      } else if (selected) {
                        cls = "bg-indigo-600/20 border-indigo-500 text-white";
                      }

                      return (
                        <button
                          key={oIdx}
                          disabled={quizSubmitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                          className={`w-full text-left px-3.5 py-2 rounded-lg border text-xs transition-colors ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="pl-6 text-xs text-zinc-400 italic">{q.explanation}</p>
                  )}
                </div>
              ))}
            </div>

            {!quizSubmitted && (
              <button
                onClick={handleSubmitQuiz}
                disabled={savingProgress || Object.keys(answers).length < moduleData.quiz.length}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 transition-colors"
              >
                {savingProgress ? "Saving Progress..." : "Check Answers & Complete Module"}
              </button>
            )}
          </section>
        </div>

        {/* AI Follow-Up Assistant */}
        <aside className="rounded-xl border border-zinc-800/90 bg-[#111114] p-5 space-y-4 lg:sticky lg:top-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Bot className="h-4 w-4 text-indigo-400" />
              AI Research Assistant
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
              {level}
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            Ask follow-up questions about this development. Responses adapt to your selected explanation level.
          </p>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {chatHistory.length === 0 ? (
              <div className="rounded-lg border border-dashed border-zinc-800 p-3 text-xs text-zinc-500 flex items-start gap-2">
                <Sparkles className="h-3.5 w-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <span>Try asking: &ldquo;What is the main bottleneck in production?&rdquo;</span>
              </div>
            ) : (
              chatHistory.map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="rounded-lg bg-indigo-600/15 border border-indigo-500/30 p-2.5 text-xs text-indigo-100">
                    {item.q}
                  </div>
                  <div className="rounded-lg bg-zinc-900 border border-zinc-800 p-3 text-xs text-zinc-300 whitespace-pre-line leading-relaxed">
                    {item.a}
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAsk} className="flex gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a follow-up question..."
              className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={asking || !question.trim()}
              className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 transition-colors"
              aria-label="Send question"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
