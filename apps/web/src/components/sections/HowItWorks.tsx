"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, BrainCircuit, Database } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    id: 0,
    tag: "[ STEP 1 ]",
    title: "Ingest & Normalize Data",
    desc: "One MarketDataProvider contract unifies Live Finnhub WebSockets, Delayed yfinance + Redis, and PostgreSQL Replay with strict UTC timestamps.",
    icon: Database,
  },
  {
    id: 1,
    tag: "[ STEP 2 ]",
    title: "Evaluate Honest Models",
    desc: "Lagged technical indicators feed Linear Regression, ARIMA, and XGBoost inside chronological TimeSeriesSplit folds—always benchmarked against a naive baseline.",
    icon: BrainCircuit,
  },
  {
    id: 2,
    tag: "[ STEP 3 ]",
    title: "Ask Grounded Copilot",
    desc: "Python tool calls compute every metric while pgvector retrieves FinBERT-scored news. Answers cite timestamps and refuse buy/sell advice.",
    icon: Bot,
  },
];

/**
 * Section 4 — HOW IT WORKS (Frames 05 & 06):
 * Framed silk-wave panel with stacking glass cards per step & scroll-scrubbed 3-step progress bar.
 */
export function HowItWorks() {
  const [activeStep, setActiveStep] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const progress = Math.max(0, Math.min(1, (vh * 0.65 - rect.top) / Math.max(1, rect.height * 0.65)));
      if (progress < 0.36) setActiveStep(0);
      else if (progress < 0.72) setActiveStep(1);
      else setActiveStep(2);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      id="how-it-thinks"
      ref={sectionRef}
      className="relative border-b border-[var(--border-subtle)] px-4 py-24 sm:px-6"
    >
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <h2 className="hero-glow-text text-3xl font-light tracking-[-0.025em] text-white sm:text-5xl">
            How does it{" "}
            <span className="bg-gradient-to-r from-[#a7f3d0] to-[#34d399] bg-clip-text text-transparent">
              work?
            </span>
          </h2>
          <p className="mt-2 text-xs text-[var(--text-muted)] sm:text-sm">
            Three auditable stages from raw market ticks to grounded intelligence
          </p>
        </div>

        {/* Framed Silk-Wave Panel */}
        <div className="relative mt-10 min-h-[340px] overflow-hidden rounded-2xl border border-emerald-400/30 bg-[#070d0a] p-6 sm:p-10">
          {/* Silk green wave SVG backdrop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 360"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
          >
            <defs>
              <linearGradient id="mp-silk-a" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
                <stop offset="50%" stopColor="#34d399" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#059669" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path
              d="M 0 90 C 240 10, 420 260, 680 180 C 840 130, 920 220, 1000 280 L 1000 360 L 0 360 Z"
              fill="url(#mp-silk-a)"
            />
            <path
              d="M 0 140 C 280 240, 540 40, 1000 210"
              fill="none"
              stroke="rgba(110, 231, 183, 0.35)"
              strokeWidth="1.5"
            />
          </svg>

          {/* Step 1: Stacking Provider Glass Cards */}
          {activeStep === 0 && (
            <div className="relative z-10 flex min-h-[250px] items-center justify-center">
              <div className="relative flex w-full max-w-xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
                {[
                  { name: "LiveProvider", sub: "Finnhub WS · US", badge: "LIVE" },
                  { name: "DelayedProvider", sub: "yfinance + Redis", badge: "DELAYED" },
                  { name: "ReplayProvider", sub: "PostgreSQL · 10x", badge: "REPLAY", primary: true },
                ].map((card) => (
                  <div
                    key={card.name}
                    className={cn(
                      "rounded-2xl border p-4 backdrop-blur-md transition-all duration-300 sm:w-48",
                      card.primary
                        ? "border-[var(--border-glow)] bg-[#0b1511]/90 shadow-[0_0_28px_rgba(16,185,129,0.25)] sm:scale-105"
                        : "border-white/15 bg-black/55 opacity-85"
                    )}
                  >
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-[var(--accent-mint)]">
                      {card.badge}
                    </span>
                    <div className="mt-3 text-sm font-medium text-white">{card.name}</div>
                    <div className="mt-1 text-[11px] text-[var(--text-muted)]">{card.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Stylized Dashboard & Model Forecast Showcase */}
          {activeStep === 1 && (
            <div className="relative z-10 flex min-h-[250px] items-center justify-center">
              <div className="grid w-full max-w-2xl grid-cols-1 gap-4 rounded-2xl border border-white/15 bg-[#0a100e]/90 p-5 backdrop-blur-md sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>Walk-Forward Return Band (Sample)</span>
                    <span className="font-mono text-[var(--accent-mint)]">TimeSeriesSplit</span>
                  </div>
                  <svg viewBox="0 0 280 110" className="mt-3 h-28 w-full" aria-hidden="true">
                    <path
                      d="M 10 75 L 90 62 L 170 48 L 265 24 L 265 76 L 170 48 Z"
                      fill="rgba(52, 211, 153, 0.16)"
                    />
                    <path
                      d="M 10 75 L 60 66 L 115 70 L 170 48 L 220 44 L 265 38"
                      fill="none"
                      stroke="#34d399"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
                <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-black/40 p-3 font-mono text-xs">
                  <div className="text-[10px] uppercase text-[var(--text-muted)]">Baseline Check</div>
                  <div className="flex justify-between text-slate-300">
                    <span>Naive</span>
                    <span>50.0%</span>
                  </div>
                  <div className="flex justify-between text-slate-200">
                    <span>Linear Reg</span>
                    <span>52.4%</span>
                  </div>
                  <div className="flex justify-between text-[var(--accent-mint)]">
                    <span>XGBoost</span>
                    <span>54.2%</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Grounded Copilot Preview */}
          {activeStep === 2 && (
            <div className="relative z-10 flex min-h-[250px] items-center justify-center">
              <div className="w-full max-w-xl rounded-2xl border border-[var(--border-glow)] bg-[#0a110e]/90 p-5 backdrop-blur-md shadow-[0_0_28px_rgba(16,185,129,0.2)]">
                <div className="flex flex-wrap gap-2 font-mono text-[10px]">
                  <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[var(--accent-mint)]">
                    get_quote(&quot;RELIANCE.NS&quot;)
                  </span>
                  <span className="rounded-full border border-sky-400/40 bg-sky-500/15 px-2.5 py-0.5 text-sky-300">
                    search_news(pgvector)
                  </span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-200">
                  &ldquo;RELIANCE.NS moved +1.84% (as of 2026-12-04 UTC). Volume ratio rose to 1.9x,
                  which may be related to sector momentum. Educational use only—not investment
                  advice.&rdquo;
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 3-Step Progress Row Below */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((st) => {
            const active = activeStep === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setActiveStep(st.id)}
                className={cn(
                  "relative rounded-xl p-4 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]",
                  active ? "bg-emerald-500/[0.06]" : "opacity-55 hover:opacity-85"
                )}
              >
                {/* Top progress indicator bar */}
                <div className="mb-3 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={cn(
                      "h-full transition-all duration-300",
                      active ? "w-full bg-[var(--accent-mint)]" : "w-0"
                    )}
                  />
                </div>
                <div className="font-mono text-[11px] text-[var(--accent-mint)]">{st.tag}</div>
                <div className="mt-1 text-base font-normal text-white">{st.title}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">{st.desc}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
