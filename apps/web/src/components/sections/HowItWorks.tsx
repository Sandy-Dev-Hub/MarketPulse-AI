"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    id: 0,
    tag: "[ STEP 1 ]",
    shortLabel: "STEP 1",
    title: "Ingest & Normalize Data",
    desc: "One MarketDataProvider contract unifies Live Finnhub WebSockets, Delayed yfinance + Redis, and PostgreSQL Replay with strict UTC timestamps.",
  },
  {
    id: 1,
    tag: "[ STEP 2 ]",
    shortLabel: "STEP 2",
    title: "Evaluate Honest Models",
    desc: "Lagged technical indicators feed Linear Regression, ARIMA, and XGBoost inside chronological TimeSeriesSplit folds—always benchmarked against a naive baseline.",
  },
  {
    id: 2,
    tag: "[ STEP 3 ]",
    shortLabel: "STEP 3",
    title: "Ask Grounded Copilot",
    desc: "Python tool calls compute every metric while pgvector retrieves FinBERT-scored news. Answers cite timestamps and refuse buy/sell advice.",
  },
];

/**
 * Section 4 — HOW IT WORKS (Frames 05, 06 & ref5_clip):
 * Header grid with glowing L-bracket; framed panel with flowing multi-layer silk wave;
 * auto-advancing 4s cycle (Step 1 -> Step 2 -> Step 3 -> repeat) + clickable tabs.
 */
export function HowItWorks() {
  const [activeStep, setActiveStep] = useState(0);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Auto-advance every 4s while visible (respects prefers-reduced-motion)
  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !inView) return;

    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STEPS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [inView]);

  return (
    <section
      id="how-it-thinks"
      ref={sectionRef}
      className="relative border-b border-[var(--border-subtle)] px-4 py-24 sm:px-6"
    >
      <div className="relative mx-auto max-w-5xl">
        {/* Background hairline grid + glowing L-bracket behind header (matches ref5_clip) */}
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto -mb-16 h-24 w-72 overflow-hidden"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 1px, transparent 1px)
            `,
            backgroundSize: "36px 36px",
            maskImage: "radial-gradient(ellipse at center, black 45%, transparent 90%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, black 45%, transparent 90%)",
          }}
        >
          <svg viewBox="0 0 72 72" className="ml-auto mr-6 mt-2 h-12 w-12" style={{ filter: "drop-shadow(0 0 8px #34d399)" }}>
            <path d="M 10 10 L 46 10 L 46 46" fill="none" stroke="#34d399" strokeWidth="1.75" />
          </svg>
        </div>

        <div className="relative z-10 text-center">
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
        <div className="relative mt-10 min-h-[380px] overflow-hidden rounded-2xl border border-emerald-400/35 bg-[#050b08] p-6 sm:p-10 shadow-[0_0_45px_rgba(16,185,129,0.1)]">
          {/* Flowing multi-layered emerald silk ribbons (matches ref5_clip) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex w-[200%]"
            style={{
              animation: "waveDrift 10s linear infinite",
              animationPlayState: inView ? "running" : "paused",
            }}
          >
            <svg viewBox="0 0 1200 380" preserveAspectRatio="none" className="h-full w-full">
              <defs>
                <linearGradient id="mp-silk-wave1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.52" />
                  <stop offset="45%" stopColor="#34d399" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="#047857" stopOpacity="0.06" />
                </linearGradient>
                <linearGradient id="mp-silk-wave2" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#059669" stopOpacity="0.14" />
                  <stop offset="50%" stopColor="#34d399" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#a7f3d0" stopOpacity="0.18" />
                </linearGradient>
                <linearGradient id="mp-silk-wave3" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.12" />
                  <stop offset="50%" stopColor="#10b981" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#064e3b" stopOpacity="0.08" />
                </linearGradient>
              </defs>
              <path
                d="M 0 55 C 190 5, 390 280, 600 175 C 810 70, 1010 275, 1200 55 L 1200 380 L 0 380 Z"
                fill="url(#mp-silk-wave1)"
              />
              <path
                d="M 0 145 C 220 275, 430 40, 660 155 C 890 270, 1040 65, 1200 145 L 1200 380 L 0 380 Z"
                fill="url(#mp-silk-wave2)"
              />
              <path
                d="M 0 210 C 260 110, 480 300, 760 190 C 980 105, 1090 250, 1200 210 L 1200 380 L 0 380 Z"
                fill="url(#mp-silk-wave3)"
              />
              <path
                d="M 0 105 C 210 210, 460 35, 710 140 C 960 245, 1070 55, 1200 105"
                fill="none"
                stroke="rgba(167, 243, 208, 0.72)"
                strokeWidth="1.6"
              />
              <path
                d="M 0 165 C 250 75, 490 250, 740 160 C 990 70, 1090 205, 1200 165"
                fill="none"
                stroke="rgba(52, 211, 153, 0.48)"
                strokeWidth="1.2"
              />
            </svg>
          </div>

          {/* Step 1: 4 Fanned Glass Cards (matches ref5_clip f_02) */}
          {activeStep === 0 && (
            <div className="relative z-10 flex min-h-[280px] items-center justify-center">
              <div className="relative flex w-full max-w-2xl items-center justify-center">
                {[
                  {
                    name: "LiveProvider",
                    sub: "Finnhub WS · US",
                    badge: "LIVE",
                    offset: "-translate-x-32 -translate-y-8 scale-[0.86] opacity-55",
                  },
                  {
                    name: "DelayedProvider",
                    sub: "yfinance + Redis",
                    badge: "DELAYED",
                    offset: "-translate-x-16 -translate-y-4 scale-[0.92] opacity-75",
                  },
                  {
                    name: "PostgreSQL",
                    sub: "pgvector + OHLCV",
                    badge: "STORE",
                    offset: "translate-x-2 translate-y-1 scale-[0.96] opacity-90",
                  },
                  {
                    name: "ReplayProvider",
                    sub: "Deterministic · 10x",
                    badge: "REPLAY",
                    offset:
                      "translate-x-16 translate-y-6 scale-100 border-[var(--border-glow)] shadow-[0_0_32px_rgba(16,185,129,0.34)]",
                  },
                ].map((card) => (
                  <div
                    key={card.name}
                    className={cn(
                      "absolute w-56 rounded-2xl border border-white/15 bg-[#08120e]/92 p-5 backdrop-blur-md transition-all duration-500 sm:w-68",
                      card.offset
                    )}
                  >
                    <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] text-[var(--accent-mint)]">
                      {card.badge}
                    </span>
                    <div className="mt-3 text-base font-light text-white sm:text-lg">{card.name}</div>
                    <div className="mt-1 text-xs text-[var(--text-muted)]">{card.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Stylized Dashboard + 2 Overlapping Floating Cards (matches ref5_clip f_05) */}
          {activeStep === 1 && (
            <div className="relative z-10 flex min-h-[280px] items-center justify-center">
              <div className="relative w-full max-w-2xl">
                <div className="rounded-2xl border border-white/15 bg-[#0a100e]/92 p-5 backdrop-blur-md sm:mr-20">
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>Walk-Forward Return Band (Sample)</span>
                    <span className="font-mono text-[var(--accent-mint)]">TimeSeriesSplit</span>
                  </div>
                  <svg viewBox="0 0 280 110" className="mt-3 h-32 w-full" aria-hidden="true">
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

                {/* Overlapping floating card 1 (top-right) */}
                <div className="mt-3 rounded-xl border border-emerald-400/35 bg-[#07110d]/95 p-3.5 font-mono text-xs shadow-[0_0_24px_rgba(16,185,129,0.2)] backdrop-blur-md sm:absolute sm:-top-3 sm:right-0 sm:mt-0 sm:w-52">
                  <div className="text-[10px] uppercase text-[var(--text-muted)]">Baseline Check</div>
                  <div className="mt-2 flex justify-between text-slate-300">
                    <span>Naive</span>
                    <span>50.0%</span>
                  </div>
                  <div className="mt-1 flex justify-between text-slate-200">
                    <span>Linear Reg</span>
                    <span>52.4%</span>
                  </div>
                </div>

                {/* Overlapping floating card 2 (bottom-right) */}
                <div className="mt-2 rounded-xl border border-white/15 bg-[#0a1410]/95 p-3.5 font-mono text-xs backdrop-blur-md sm:absolute sm:-bottom-3 sm:right-6 sm:mt-0 sm:w-48">
                  <div className="text-[10px] uppercase text-[var(--text-muted)]">Top Walk-Forward</div>
                  <div className="mt-1.5 flex justify-between text-[var(--accent-mint)]">
                    <span>XGBoost</span>
                    <span>54.2%</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Centered Vertical Copilot Card (matches ref5_clip f_08) */}
          {activeStep === 2 && (
            <div className="relative z-10 flex min-h-[280px] items-center justify-center">
              <div className="w-full max-w-xs rounded-3xl border border-[var(--border-glow)] bg-[#08110d]/95 p-5 backdrop-blur-md shadow-[0_0_36px_rgba(16,185,129,0.28)]">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[10px] font-mono text-[var(--text-muted)]">
                  <span>COPILOT · GROUNDED</span>
                  <span className="text-[var(--accent-mint)]">● UTC</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10px]">
                  <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[var(--accent-mint)]">
                    get_quote(&quot;RELIANCE.NS&quot;)
                  </span>
                  <span className="rounded-full border border-sky-400/40 bg-sky-500/15 px-2.5 py-0.5 text-sky-300">
                    search_news(pgvector)
                  </span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-200">
                  &ldquo;RELIANCE.NS moved +1.84% (as of 2026-12-04 UTC). Volume ratio rose to 1.9x,
                  which may be related to sector momentum.&rdquo;
                </p>
                <div className="mt-3 border-t border-white/10 pt-2 text-[10px] text-slate-400">
                  Educational use only · Not investment advice
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3-Step Progress Row Below (only active step expands its description, like ref5_clip) */}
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
                  active
                    ? "bg-emerald-500/[0.06] shadow-[0_12px_30px_rgba(16,185,129,0.12)]"
                    : "opacity-50 hover:opacity-85"
                )}
              >
                <div className="mb-3 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={cn(
                      "h-full transition-all duration-500",
                      active ? "w-full bg-[var(--accent-mint)]" : "w-0"
                    )}
                  />
                </div>
                <div className="font-mono text-[11px] text-[var(--accent-mint)]">
                  {active ? st.tag : st.shortLabel}
                </div>
                {active && (
                  <>
                    <div className="mt-1 text-base font-normal text-white">{st.title}</div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                      {st.desc}
                    </p>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
