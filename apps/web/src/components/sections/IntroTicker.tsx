"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";

interface TickerItem {
  symbol: string;
  price: string;
  changePct: number;
}

const ROW_TOP: TickerItem[] = [
  { symbol: "RELIANCE.NS", price: "₹1,312.40", changePct: 1.84 },
  { symbol: "TCS.NS", price: "₹4,185.00", changePct: 0.92 },
  { symbol: "HDFCBANK.NS", price: "₹1,764.25", changePct: -0.45 },
  { symbol: "INFY.NS", price: "₹1,892.10", changePct: 1.69 },
  { symbol: "ICICIBANK.NS", price: "₹1,304.55", changePct: 1.22 },
  { symbol: "SBIN.NS", price: "₹846.80", changePct: 0.98 },
];

const ROW_BOTTOM: TickerItem[] = [
  { symbol: "NVDA", price: "$138.25", changePct: 3.14 },
  { symbol: "AAPL", price: "$242.84", changePct: 0.68 },
  { symbol: "MSFT", price: "$436.10", changePct: 0.44 },
  { symbol: "TSLA", price: "$342.10", changePct: -2.17 },
  { symbol: "GOOGL", price: "$176.45", changePct: -0.82 },
  { symbol: "AMZN", price: "$218.90", changePct: 1.15 },
];

function TickerPill({ item }: { item: TickerItem }) {
  const pos = item.changePct >= 0;
  return (
    <div className="inline-flex shrink-0 items-center gap-3 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 px-4 py-1.5 font-mono tabular-nums text-xs backdrop-blur-md">
      <span className="font-medium text-white">{item.symbol}</span>
      <span className="text-slate-300">{item.price}</span>
      <span
        className="inline-flex items-center gap-0.5 font-medium"
        style={{ color: pos ? "var(--accent-mint)" : "var(--loss)" }}
      >
        {pos ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
        {pos ? "+" : ""}
        {item.changePct.toFixed(2)}%
      </span>
    </div>
  );
}

/**
 * Section 3 — INTRO + TICKER (Frame 03):
 * Left: wireframe star + "Beyond numbers"; Right: copy; Bottom: 2 opposite-scrolling stock rows.
 */
export function IntroTicker() {
  return (
    <section className="relative overflow-hidden border-b border-[var(--border-subtle)] px-4 py-24 sm:px-6">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left: Particle / Wireframe Star + "Beyond numbers" */}
        <div className="relative flex items-center justify-center py-8 lg:col-span-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-64 w-64 rounded-full blur-3xl"
            style={{ background: "rgba(16, 185, 129, 0.16)" }}
          />
          <svg
            viewBox="0 0 280 280"
            aria-hidden="true"
            className="h-64 w-64 opacity-80"
          >
            <g stroke="rgba(255,255,255,0.32)" strokeWidth="1" fill="none">
              <polygon points="140,20 175,105 260,140 175,175 140,260 105,175 20,140 105,105" />
              <polygon
                points="140,42 168,112 238,140 168,168 140,238 112,168 42,140 112,112"
                stroke="rgba(52, 211, 153, 0.45)"
              />
              <line x1="140" y1="20" x2="140" y2="260" strokeOpacity="0.22" />
              <line x1="20" y1="140" x2="260" y2="140" strokeOpacity="0.22" />
              <line x1="55" y1="55" x2="225" y2="225" strokeOpacity="0.22" />
              <line x1="225" y1="55" x2="55" y2="225" strokeOpacity="0.22" />
            </g>
            {[
              [140, 20],
              [260, 140],
              [140, 260],
              [20, 140],
              [175, 105],
              [105, 175],
            ].map(([cx, cy], i) => (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r="2.2"
                fill="#a7f3d0"
              />
            ))}
          </svg>
          <div className="absolute text-center">
            <h2 className="hero-glow-text text-3xl font-light tracking-[-0.025em] text-white sm:text-5xl">
              Beyond numbers
            </h2>
          </div>
        </div>

        {/* Right: Pill badge + explanatory copy */}
        <div className="space-y-4 lg:col-span-6">
          <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-3.5 py-1 text-xs text-slate-300">
            What is <strong className="ml-1 font-medium text-[var(--accent-mint)]">MarketPulse AI</strong>?
          </span>
          <h3 className="text-2xl font-light tracking-[-0.02em] text-white sm:text-3xl">
            From raw OHLCV bars to explainable, evidence-backed intelligence.
          </h3>
          <p className="text-sm leading-relaxed text-[var(--text-muted)]">
            Instead of black-box price predictions, MarketPulse AI separates market data ingestion,
            lagged technical indicators, walk-forward return models, and FinBERT sentiment into
            auditable layers—so every number on screen has a timestamp and a source.
          </p>
          <p className="text-xs leading-relaxed text-slate-400">
            Switch seamlessly between Indian NSE stocks and US NASDAQ/NYSE equities, or replay
            historical market regimes at 10x speed.
          </p>
        </div>
      </div>

      {/* Bottom: Dual opposite-scrolling ticker rows (pause on hover; static on reduced motion) */}
      <div className="mt-16 space-y-3">
        <div className="mx-auto flex max-w-6xl justify-end">
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Sample data
          </span>
        </div>

        {/* Animated marquee (hidden under prefers-reduced-motion) */}
        <div className="group space-y-3 overflow-hidden motion-reduce:hidden">
          <div
            className="flex w-max gap-3 group-hover:[animation-play-state:paused]"
            style={{ animation: "marqueeLeft 28s linear infinite" }}
          >
            {[...ROW_TOP, ...ROW_TOP].map((item, idx) => (
              <TickerPill key={`top-${idx}`} item={item} />
            ))}
          </div>
          <div
            className="flex w-max gap-3 group-hover:[animation-play-state:paused]"
            style={{ animation: "marqueeRight 30s linear infinite" }}
          >
            {[...ROW_BOTTOM, ...ROW_BOTTOM].map((item, idx) => (
              <TickerPill key={`bot-${idx}`} item={item} />
            ))}
          </div>
        </div>

        {/* Static accessible fallback for prefers-reduced-motion */}
        <div className="hidden flex-wrap justify-center gap-2 motion-reduce:flex">
          {[...ROW_TOP, ...ROW_BOTTOM].map((item) => (
            <TickerPill key={item.symbol} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
