"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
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
import { GridBackground } from "@/components/design/GridBackground";
import { FloatingMetric, LiveNumberField } from "@/components/design/LiveNumberField";
import { RadialGlow } from "@/components/design/RadialGlow";
import { RibbonField } from "@/components/design/RibbonField";
import { SparkleFrame } from "@/components/design/SparkleFrame";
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
    preview: "bars",
  },
  {
    title: "ML Forecasting Lab",
    desc: "Walk-forward return models with scenario bands & naive baseline.",
    icon: BrainCircuit,
    preview: "cone",
  },
  {
    title: "News & FinBERT Sentiment",
    desc: "Batch NLP scoring plus +1d/+3d event-study return averages.",
    icon: Newspaper,
    preview: "sentiment",
  },
  {
    title: "Anomaly Radar",
    desc: "Ranked Z-score & Isolation Forest alerts with evidence breakdowns.",
    icon: Radar,
    preview: "pulse",
  },
  {
    title: "Market Time Machine",
    desc: "Play, pause, seek, and speed-replay historical sessions as if live.",
    icon: Clock,
    preview: "scrubber",
  },
  {
    title: "AI Copilot",
    desc: "Grounded function-calling assistant with evidence chips & citations.",
    icon: Bot,
    preview: "chips",
  },
  {
    title: "Virtual Portfolio",
    desc: "Paper trading, risk scanner, correlation matrix, and what-if shocks.",
    icon: PieChart,
    preview: "ring",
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

function FeaturePreview({ type }: { type: string }) {
  if (type === "bars") {
    return (
      <div className="flex h-10 items-end gap-1.5 pt-2" aria-hidden="true">
        {[40, 68, 52, 84, 62, 92, 76].map((h, i) => (
          <span
            key={i}
            className="w-2 rounded-sm bg-emerald-400/60 animate-pulse"
            style={{ height: `${h}%`, animationDelay: `${i * 120}ms` }}
          />
        ))}
      </div>
    );
  }
  if (type === "cone") {
    return (
      <svg viewBox="0 0 140 40" className="h-10 w-full" aria-hidden="true">
        <path d="M 5 28 L 70 20 L 135 10 L 135 30 L 70 20 Z" fill="rgba(56,189,248,0.18)" />
        <path d="M 5 28 L 70 20 L 135 16" fill="none" stroke="#34d399" strokeWidth="1.8" />
      </svg>
    );
  }
  if (type === "sentiment") {
    return (
      <div className="flex h-10 items-center gap-1.5" aria-hidden="true">
        <span className="h-2 w-1/2 rounded-full bg-emerald-400/70" />
        <span className="h-2 w-1/4 rounded-full bg-slate-500/60" />
        <span className="h-2 w-1/4 rounded-full bg-[var(--loss)]/70" />
      </div>
    );
  }
  if (type === "pulse") {
    return (
      <div className="flex h-10 items-center gap-2" aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
        <span className="h-1.5 flex-1 rounded-full bg-gradient-to-r from-emerald-400/70 to-transparent" />
      </div>
    );
  }
  if (type === "scrubber") {
    return (
      <div className="flex h-10 items-center gap-2" aria-hidden="true">
        <span className="rounded border border-emerald-400/40 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
          10x
        </span>
        <div className="h-1 flex-1 rounded-full bg-white/10">
          <div className="h-1 w-2/3 rounded-full bg-emerald-400" />
        </div>
      </div>
    );
  }
  if (type === "chips") {
    return (
      <div className="flex h-10 items-center gap-1.5 font-mono text-[10px]" aria-hidden="true">
        <span className="rounded-full border border-white/15 bg-white/[0.04] px-2 py-0.5 text-emerald-300">
          get_quote()
        </span>
        <span className="rounded-full border border-white/15 bg-white/[0.04] px-2 py-0.5 text-sky-300">
          search_news()
        </span>
      </div>
    );
  }
  return (
    <div className="flex h-10 items-center gap-3" aria-hidden="true">
      <div className="h-6 w-6 rounded-full border-2 border-emerald-400/80 border-t-sky-400" />
      <span className="font-mono text-xs text-slate-300">Max DD -8.4%</span>
    </div>
  );
}

export function LandingPage() {
  const [indices, setIndices] = useState<IndexQuote[]>(SAMPLE_INDICES);
  const [floatingNumbers, setFloatingNumbers] = useState<FloatingMetric[] | undefined>(undefined);
  const [asOf, setAsOf] = useState<string>("Sample replay snapshot");
  const [shockPct, setShockPct] = useState<number>(0);
  const [activeStory, setActiveStory] = useState<number>(0);
  const storyRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Try enriching Hero index strip & floating numbers from ReplayProvider; keep sample data if offline.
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
          { id: "f1", label: g0.symbol, value: g0.change_pct, unit: "%", tier: "fg", top: "13%", left: "74%" },
          { id: "f2", label: l0.symbol, value: l0.change_pct, unit: "%", tier: "fg", top: "75%", left: "78%" },
          { id: "f3", label: g1.symbol, value: g1.change_pct, unit: "%", tier: "mid", top: "16%", left: "6%" },
          { id: "f4", label: "RSI", value: 62.4, unit: "", tier: "bg", top: "11%", left: "46%" },
          { id: "f5", label: "VOL", value: 2.1, unit: "x", tier: "bg", top: "86%", left: "48%" },
        ]);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // IntersectionObserver for "How MarketPulse thinks" scroll story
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
      {/* 1. Full-Bleed Hero */}
      <section className="relative flex min-h-[580px] w-full flex-col items-center justify-center overflow-hidden border-b border-[var(--border-subtle)] px-4 py-16 sm:px-6">
        <GridBackground />
        <RibbonField />
        <LiveNumberField items={floatingNumbers} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(6, 9, 8, 0.82) 0%, rgba(6, 9, 8, 0.42) 45%, transparent 74%)",
          }}
        />

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[#060908]/80 px-3.5 py-1 text-[11px] text-[var(--text-muted)] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-mint)]" />
            <span>
              Data as of {asOf} | Mode: <strong className="text-[var(--accent-mint)]">REPLAY</strong> · Sample data
            </span>
          </div>

          <h1 className="hero-glow-text text-4xl font-light tracking-[-0.025em] text-white sm:text-6xl">
            Beyond Numbers. Into Intelligence.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            An AI-powered financial intelligence terminal for Indian (NSE) and US equities—combining
            walk-forward forecasting, FinBERT sentiment, anomaly detection, and a grounded Copilot.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3 rounded-full border border-white/10 bg-[#060908]/80 p-1.5 backdrop-blur-md">
            <Link href="/forecast">
              <GlowButton variant="holographic">Open terminal</GlowButton>
            </Link>
            <a href="#how-it-thinks">
              <GlowButton variant="emerald">Watch replay demo</GlowButton>
            </a>
          </div>

          {/* Live Index Strip (points only, no currency symbol) */}
          <div className="mt-10 grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {indices.map((idx) => {
              const pos = idx.changePct >= 0;
              return (
                <div
                  key={idx.symbol}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[#060908]/75 px-3.5 py-2.5 text-left backdrop-blur-md"
                >
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>{idx.label}</span>
                    <span className="font-mono">{idx.symbol}</span>
                  </div>
                  <div className="mt-1 font-mono tabular-nums text-sm font-medium text-white">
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
      </section>

      {/* 2. "How MarketPulse thinks" Scroll Story with continuous ribbons behind */}
      <section
        id="how-it-thinks"
        className="relative border-b border-[var(--border-subtle)] px-4 py-20 sm:px-6"
      >
        <RibbonField className="opacity-40" speedMultiplier={0.75} />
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

      {/* 3. Seven Glass Feature Cards */}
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
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-5 backdrop-blur-md transition hover:border-[var(--border-glow)]"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-[var(--accent-mint)]" />
                    <h3 className="text-base font-normal text-white">{feat.title}</h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">{feat.desc}</p>
                </div>
                <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
                  <FeaturePreview type={feat.preview} />
                </div>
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
