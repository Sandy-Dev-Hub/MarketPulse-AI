"use client";

import { useEffect, useRef, useState } from "react";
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
 * Section 3 — INTRO + TICKER (Frame 03 & ref3_clip):
 * Top: giant mint-green scroll-scrubbed sentence;
 * Left: animated glowing wireframe star + "Beyond numbers"; Right: copy;
 * Bottom: 2 opposite-scrolling stock rows.
 */
export function IntroTicker() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [scrollShiftPct, setScrollShiftPct] = useState(55);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setScrollShiftPct(0);
      setDrawn(true);
      return;
    }

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting)) {
                setDrawn(true);
              }
            },
            { threshold: 0.2 }
          )
        : null;
    io?.observe(el);

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      // Sweeps from off-right (+70vw) to left (-65vw) as the user scrolls through
      setScrollShiftPct(70 - progress * 135);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-[var(--border-subtle)] pb-24 pt-10"
    >
      {/* Giant mint-green scroll-scrubbed sentence at top (matches ref3_clip) */}
      <div
        aria-hidden="true"
        className="mb-16 overflow-hidden whitespace-nowrap select-none"
        style={{
          maskImage: "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
        }}
      >
        <p
          className="text-5xl font-light tracking-[-0.03em] sm:text-7xl lg:text-8xl"
          style={{
            transform: `translate3d(${scrollShiftPct}vw, 0, 0)`,
            background: "linear-gradient(90deg, #34d399 0%, #a7f3d0 55%, #6ee7b7 100%)",
            WebkitBackgroundClip: "text",
            color: "transparent",
          }}
        >
          Real-time US &amp; delayed NSE data · Lagged indicators · Honest walk-forward ML · Replay anytime
        </p>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
        {/* Left: Isometric wireframe crystal + glowing vertices + "Beyond numbers" */}
        <div className="relative flex items-center justify-center py-8 lg:col-span-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-72 w-72 rounded-full blur-3xl animate-pulse"
            style={{ background: "rgba(52, 211, 153, 0.2)" }}
          />
          <svg
            viewBox="0 0 280 280"
            aria-hidden="true"
            className="h-64 w-64"
            style={{
              filter: "drop-shadow(0 0 14px rgba(110, 231, 183, 0.32))",
            }}
          >
            {/* Lines draw sequentially line-by-line when section enters view */}
            {[
              { d: "M 140 22 L 242 81 L 242 199 L 140 258 L 38 199 L 38 81 Z", len: 710, delay: "0ms", stroke: "rgba(255,255,255,0.45)" },
              { d: "M 140 56 L 212 98 L 212 182 L 140 224 L 68 182 L 68 98 Z", len: 510, delay: "220ms", stroke: "rgba(110, 231, 183, 0.56)" },
              { d: "M 140 22 L 140 258", len: 240, delay: "420ms", stroke: "rgba(255,255,255,0.28)" },
              { d: "M 38 81 L 242 199", len: 240, delay: "560ms", stroke: "rgba(255,255,255,0.28)" },
              { d: "M 242 81 L 38 199", len: 240, delay: "700ms", stroke: "rgba(255,255,255,0.28)" },
              { d: "M 140 22 L 242 199 L 38 199 Z", len: 620, delay: "850ms", stroke: "rgba(255,255,255,0.28)" },
              { d: "M 140 258 L 242 81 L 38 81 Z", len: 620, delay: "1020ms", stroke: "rgba(110, 231, 183, 0.36)" },
            ].map((seg, idx) => (
              <path
                key={idx}
                d={seg.d}
                fill="none"
                stroke={seg.stroke}
                strokeWidth="1.05"
                strokeDasharray={seg.len}
                strokeDashoffset={drawn ? 0 : seg.len}
                style={{
                  transition: `stroke-dashoffset 750ms cubic-bezier(0.22, 1, 0.36, 1) ${seg.delay}`,
                }}
              />
            ))}
            {/* Glowing vertex sparkles appear as the wireframe finishes forming */}
            {[
              [140, 22],
              [242, 81],
              [242, 199],
              [140, 258],
              [38, 199],
              [38, 81],
              [140, 56],
              [212, 98],
              [68, 182],
            ].map(([cx, cy], i) => (
              <g
                key={i}
                style={{
                  opacity: drawn ? 1 : 0,
                  transition: `opacity 450ms ease ${950 + i * 55}ms`,
                }}
              >
                <circle cx={cx} cy={cy} r="4.5" fill="rgba(52, 211, 153, 0.25)" />
                <circle cx={cx} cy={cy} r="2" fill="#ffffff" />
              </g>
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

      {/* Bottom: Dual opposite-scrolling ticker rows */}
      <div className="mt-16 space-y-3 px-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl justify-end">
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Sample data
          </span>
        </div>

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

        <div className="hidden flex-wrap justify-center gap-2 motion-reduce:flex">
          {[...ROW_TOP, ...ROW_BOTTOM].map((item) => (
            <TickerPill key={item.symbol} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
