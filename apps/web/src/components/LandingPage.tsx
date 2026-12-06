"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  BrainCircuit,
  CandlestickChart as CandleIcon,
  Clock,
  Newspaper,
  PieChart,
  Radar,
} from "lucide-react";
import { GlowButton } from "@/components/design/GlowButton";
import { FloatingMetric, LiveNumberField } from "@/components/design/LiveNumberField";
import { RadialGlow } from "@/components/design/RadialGlow";
import { SparkleFrame } from "@/components/design/SparkleFrame";
import { AuroraCones } from "@/components/motion/AuroraCones";
import { BlurRevealHeadline } from "@/components/motion/BlurRevealHeadline";
import { HeroCandles } from "@/components/motion/HeroCandles";
import { HeroGridBracket } from "@/components/motion/HeroGridBracket";
import { api } from "@/lib/api";

interface IndexQuote {
  label: string;
  symbol: string;
  points: number;
  changePct: number;
}

const SAMPLE_INDICES: IndexQuote[] = [
  { label: "NIFTY 50", symbol: "^NSEI", points: 24677.8, changePct: 0.64 },
  { label: "SENSEX", symbol: "^BSESN", points: 81709.12, changePct: 0.58 },
  { label: "NASDAQ", symbol: "^IXIC", points: 19859.77, changePct: 0.81 },
  { label: "S&P 500", symbol: "^GSPC", points: 6090.27, changePct: -0.19 },
];

const HERO_WORDS = [
  { text: "Beyond" },
  { text: "Numbers." },
  { text: "Into" },
  { text: "Intelligence.", highlight: true },
];

const HERO_NAV_ITEMS: { label: string; href?: string; soon?: boolean }[] = [
  { label: "Overview", href: "/" },
  { label: "Lab", href: "/forecast" },
  { label: "Radar", soon: true },
  { label: "Time Machine", soon: true },
  { label: "Copilot", soon: true },
];

const STORY_STEPS = [
  {
    step: "01",
    title: "Data",
    subtitle: "Unified Strategy Pattern",
    body: "Live Finnhub WebSockets, delayed yfinance quotes, and deterministic SQLite/Postgres replay all flow through one MarketDataProvider contract with UTC timestamps.",
  },
  {
    step: "02",
    title: "Models",
    subtitle: "Honest Walk-Forward ML",
    body: "Causal indicators feed Ridge, ARIMA, and XGBoost inside chronological TimeSeriesSplit folds—benchmarked against a naive baseline with zero future leakage.",
  },
  {
    step: "03",
    title: "Anomalies",
    subtitle: "Statistical + Isolation Radar",
    body: "Rolling Z-scores and Isolation Forests scan returns, volume ratios, and volatility to flag unusual market regimes and jump charts straight to the event.",
  },
  {
    step: "04",
    title: "Copilot",
    subtitle: "Tool Calls + pgvector RAG",
    body: "Every number is computed by Python tools; news context comes from pgvector similarity search. Responses cite timestamps, hedge claims, and refuse buy/sell advice.",
  },
];

const FEATURES = [
  {
    title: "Market Dashboard",
    desc: "Live index strip, candlesticks, sector heatmap, and gainers/losers.",
    icon: CandleIcon,
  },
  {
    title: "ML Forecasting Lab",
    desc: "Walk-forward return models with scenario bands & naive baseline.",
    icon: BrainCircuit,
  },
  {
    title: "News & FinBERT Sentiment",
    desc: "Batch NLP scoring plus +1d/+3d event-study return averages.",
    icon: Newspaper,
  },
  {
    title: "Anomaly Radar",
    desc: "Ranked Z-score & Isolation Forest alerts with evidence breakdowns.",
    icon: Radar,
  },
  {
    title: "Market Time Machine",
    desc: "Play, pause, seek, and speed-replay historical sessions as if live.",
    icon: Clock,
  },
  {
    title: "AI Copilot",
    desc: "Grounded function-calling assistant with evidence chips & citations.",
    icon: Bot,
  },
  {
    title: "Virtual Portfolio",
    desc: "Paper trading, risk scanner, correlation matrix, and what-if shocks.",
    icon: PieChart,
  },
];

const TECH_STACK = [
  "Next.js + TypeScript",
  "Tailwind CSS",
  "TradingView Lightweight Charts",
  "FastAPI (Python)",
  "PostgreSQL + pgvector",
  "Redis Cache",
  "scikit-learn + XGBoost + ARIMA",
  "ProsusAI/finbert",
];

export function LandingPage() {
  const [indices, setIndices] = useState<IndexQuote[]>(SAMPLE_INDICES);
  const [floatingNumbers, setFloatingNumbers] = useState<FloatingMetric[] | undefined>(undefined);
  const [asOf, setAsOf] = useState<string>("Sample replay snapshot");
  const [shockPct, setShockPct] = useState<number>(0);
  const [activeStory, setActiveStory] = useState<number>(0);
  const [introComplete, setIntroComplete] = useState<boolean>(false);
  const [headlineRevealed, setHeadlineRevealed] = useState<boolean>(false);
  const [pointerOffsetX, setPointerOffsetX] = useState<number>(0);
  const storyRefs = useRef<(HTMLDivElement | null)[]>([]);

  const completeIntro = useCallback(() => {
    setHeadlineRevealed(true);
    setIntroComplete(true);
    try {
      sessionStorage.setItem("mp_intro_seen", "1");
    } catch {
      // Ignore storage errors in private/restricted browsers
    }
  }, []);

  // 2-second skippable opening intro (remembers "seen" in sessionStorage)
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("mp_intro_seen") === "1";
    } catch {
      seen = false;
    }
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (seen || reduced) {
      setHeadlineRevealed(true);
      setIntroComplete(true);
      return;
    }

    const revealTimer = setTimeout(() => setHeadlineRevealed(true), 250);
    const doneTimer = setTimeout(() => completeIntro(), 2000);
    return () => {
      clearTimeout(revealTimer);
      clearTimeout(doneTimer);
    };
  }, [completeIntro]);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      api.getQuote("^NSEI", "REPLAY"),
      api.getQuote("^BSESN", "REPLAY"),
      api.getQuote("^IXIC", "REPLAY"),
      api.getQuote("^GSPC", "REPLAY"),
      api.getGainersLosers("ALL", 2),
    ]).then(([nsei, bsesn, ixic, gspc, movers]) => {
      if (cancelled) return;
      const next = [...SAMPLE_INDICES];
      const quotes = [nsei, bsesn, ixic, gspc];
      quotes.forEach((res, idx) => {
        if (res.status === "fulfilled") {
          next[idx] = { ...next[idx], points: res.value.price };
          setAsOf(res.value.as_of.slice(0, 19).replace("T", " ") + " UTC");
        }
      });
      setIndices(next);

      if (movers.status === "fulfilled" && movers.value.gainers.length > 0) {
        const g0 = movers.value.gainers[0];
        const g1 = movers.value.gainers[1] ?? g0;
        const l0 = movers.value.losers[0] ?? g0;
        setFloatingNumbers([
          { id: "f1", label: g0.symbol, value: g0.change_pct, unit: "%", tier: "fg", top: "18%", left: "76%" },
          { id: "f2", label: l0.symbol, value: l0.change_pct, unit: "%", tier: "fg", top: "58%", left: "80%" },
          { id: "f3", label: g1.symbol, value: g1.change_pct, unit: "%", tier: "mid", top: "20%", left: "6%" },
          { id: "f4", label: "RSI", value: 62.4, unit: "", tier: "bg", top: "56%", left: "8%" },
        ]);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-story-index"));
            if (!Number.isNaN(idx)) setActiveStory(idx);
          }
        }
      },
      { threshold: 0.55 }
    );
    storyRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const basePortfolio = 1_000_000;
  const shockedValue = Math.round(basePortfolio * (1 + shockPct / 100));
  const shockDelta = shockedValue - basePortfolio;

  return (
    <div className="relative overflow-x-clip">
      {/* 1. CHECKPOINT 1 HERO: Aurora + Grid/L-Bracket + Blur Headline + Nav Pill + Bottom Candles */}
      <section
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const norm = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
          setPointerOffsetX(norm);
        }}
        onMouseLeave={() => setPointerOffsetX(0)}
        className="relative flex min-h-[680px] w-full flex-col justify-between overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] pt-6"
      >
        <AuroraCones />
        <HeroGridBracket />
        <LiveNumberField items={floatingNumbers} />

        {/* Top-center Glass Nav Pill + Skip Intro button */}
        <div className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="hidden w-24 sm:block" />
          <nav
            aria-label="Terminal sections"
            className="mx-auto flex flex-wrap items-center justify-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 backdrop-blur-md"
          >
            {HERO_NAV_ITEMS.map((item) =>
              item.soon ? (
                <span
                  key={item.label}
                  aria-disabled="true"
                  className="inline-flex cursor-not-allowed items-center gap-1 rounded-full px-3 py-1 text-[11px] text-slate-500"
                >
                  {item.label}
                  <span className="rounded-full bg-white/[0.06] px-1.5 py-0.2 text-[9px] uppercase tracking-wider text-slate-400">
                    Soon
                  </span>
                </span>
              ) : (
                <Link
                  key={item.label}
                  href={item.href ?? "/"}
                  className="rounded-full px-3 py-1 text-[11px] font-medium text-slate-200 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>
          <div className="flex w-24 justify-end">
            {!introComplete && (
              <button
                type="button"
                onClick={completeIntro}
                className="whitespace-nowrap rounded-full border border-white/15 bg-black/50 px-2.5 py-1 text-[10px] text-[var(--text-muted)] transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]"
              >
                Skip intro
              </button>
            )}
          </div>
        </div>

        {/* Center Headline, Subtitle, CTAs & Index Strip */}
        <div className="relative z-20 mx-auto mt-10 flex max-w-4xl flex-col items-center px-4 text-center sm:px-6">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[#060908]/80 px-3.5 py-1 text-[11px] text-[var(--text-muted)] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-mint)]" />
            <span>
              Data as of {asOf} | Mode: <strong className="text-[var(--accent-mint)]">REPLAY</strong> · Sample data
            </span>
          </div>

          <BlurRevealHeadline words={HERO_WORDS} revealed={headlineRevealed} />

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            An AI-powered financial intelligence terminal for Indian (NSE) and US equities—combining
            walk-forward forecasting, FinBERT sentiment, anomaly detection, and a grounded Copilot.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3 rounded-full border border-white/10 bg-[#060908]/85 p-1.5 backdrop-blur-md">
            <Link href="/forecast">
              <GlowButton variant="holographic">Open terminal</GlowButton>
            </Link>
            <a href="#how-it-thinks">
              <GlowButton variant="emerald">Watch replay demo</GlowButton>
            </a>
          </div>

          {/* Live Index Strip (points only, no currency symbol) */}
          <div className="mt-8 grid w-full max-w-3xl grid-cols-2 gap-2.5 sm:grid-cols-4">
            {indices.map((idx) => {
              const pos = idx.changePct >= 0;
              return (
                <div
                  key={idx.symbol}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[#060908]/80 px-3 py-2 text-left backdrop-blur-md"
                >
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>{idx.label}</span>
                    <span className="font-mono">{idx.symbol}</span>
                  </div>
                  <div className="mt-0.5 font-mono tabular-nums text-sm font-medium text-white">
                    {idx.points.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>
                  <div
                    className="mt-0.5 inline-flex items-center gap-0.5 font-mono tabular-nums text-[11px]"
                    style={{ color: pos ? "var(--accent-mint)" : "var(--loss)" }}
                  >
                    {pos ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                    {pos ? "+" : ""}
                    {idx.changePct.toFixed(2)}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Candlestick Row + Vertical "Scroll to explore" cue */}
        <div className="relative z-10 mt-6 w-full">
          <HeroCandles introComplete={introComplete} pointerOffsetX={pointerOffsetX} />
          <a
            href="#how-it-thinks"
            aria-label="Scroll to explore"
            className="absolute bottom-4 right-4 hidden items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] transition hover:text-[var(--accent-mint)] sm:inline-flex"
            style={{ writingMode: "vertical-rl" }}
          >
            Scroll to explore <ArrowDown className="h-3 w-3" />
          </a>
        </div>
      </section>

      {/* 2. "How MarketPulse thinks" (Checkpoint 2 will upgrade this to the 3D grid floor) */}
      <section
        id="how-it-thinks"
        className="relative border-b border-[var(--border-subtle)] px-4 py-20 sm:px-6"
      >
        <div className="relative z-10 mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-mint)]">
              System Pipeline
            </p>
            <h2 className="hero-glow-text mt-2 text-3xl font-light tracking-[-0.025em] text-white sm:text-4xl">
              How MarketPulse thinks
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-4">
            {STORY_STEPS.map((st, idx) => {
              const active = activeStory === idx;
              return (
                <div
                  key={st.step}
                  ref={(el) => {
                    storyRefs.current[idx] = el;
                  }}
                  data-story-index={idx}
                  onMouseEnter={() => setActiveStory(idx)}
                  className={`rounded-2xl border p-5 backdrop-blur-md transition-all duration-300 ${
                    active
                      ? "border-[var(--border-glow)] bg-emerald-500/[0.08] shadow-[0_0_24px_rgba(16,185,129,0.14)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-glass)]"
                  }`}
                >
                  <div className="font-mono text-xs text-[var(--accent-mint)]">{st.step}</div>
                  <h3 className="mt-1 text-lg font-light text-white">{st.title}</h3>
                  <div className="text-[11px] text-[var(--text-muted)]">{st.subtitle}</div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-300">{st.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Seven Glass Feature Cards (Checkpoint 3 will restyle + add GlassTable) */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-mint)]">
            Core Deliverables
          </p>
          <h2 className="hero-glow-text mt-2 text-3xl font-light tracking-[-0.025em] text-white sm:text-4xl">
            Seven Modules. One Terminal.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-5 backdrop-blur-md transition hover:border-[var(--border-glow)]"
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-[var(--accent-mint)]" />
                  <h3 className="text-base font-normal text-white">{feat.title}</h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Interactive What-If Simulator Teaser */}
      <section className="relative mx-auto max-w-4xl px-4 pb-20 sm:px-6">
        <RadialGlow className="-bottom-6 left-1/2 h-40 w-3/4 -translate-x-1/2" />
        <SparkleFrame>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="rounded-full border border-amber-400/30 bg-amber-950/30 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-amber-200">
                Hypothetical, not a forecast
              </span>
              <h2 className="mt-2 text-2xl font-light tracking-[-0.02em] text-white">
                What-If Portfolio Shock Teaser
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Drag the slider to stress-test a sample ₹10,00,000 virtual portfolio (Sample data).
              </p>
            </div>
            <div className="text-right font-mono tabular-nums">
              <div className="text-xs text-[var(--text-muted)]">Simulated Value</div>
              <div className="text-2xl font-normal text-white">
                ₹{shockedValue.toLocaleString("en-IN")}
              </div>
              <div
                className="text-xs"
                style={{ color: shockDelta >= 0 ? "var(--accent-mint)" : "var(--loss)" }}
              >
                {shockDelta >= 0 ? "+" : "-"}₹{Math.abs(shockDelta).toLocaleString("en-IN")} (
                {shockPct >= 0 ? "+" : ""}
                {shockPct}%)
              </div>
            </div>
          </div>

          <div className="mt-6">
            <label htmlFor="what-if-slider" className="sr-only">
              Market shock percentage (-50% to +50%)
            </label>
            <input
              id="what-if-slider"
              type="range"
              min={-50}
              max={50}
              step={1}
              value={shockPct}
              onChange={(e) => setShockPct(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-emerald-400"
            />
            <div className="mt-2 flex justify-between font-mono text-[11px] text-[var(--text-muted)]">
              <span>-50% Crash</span>
              <span>0% Base</span>
              <span>+50% Rally</span>
            </div>
          </div>
        </SparkleFrame>
      </section>

      {/* 5. Architecture & Tech Stack Strip */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-5 text-center">
          <div className="flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
            <Activity className="h-3.5 w-3.5 text-[var(--accent-mint)]" />
            <span className="font-mono">
              Provider (Live | Delayed | Replay) → Ingestion → Postgres + pgvector + Redis → FastAPI → Next.js + Copilot
            </span>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {TECH_STACK.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-3 py-1 text-[11px] text-slate-300"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
