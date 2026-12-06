"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModuleCard {
  num: string;
  title: string;
  desc: string;
  href: string;
  soon?: boolean;
  illustration: "candle" | "curve" | "sentiment" | "radar" | "clock" | "chat" | "ring";
}

const MODULES: ModuleCard[] = [
  {
    num: "01",
    title: "Market Dashboard",
    desc: "Live index strip, candlesticks, sector heatmap, and gainers/losers.",
    href: "/",
    illustration: "candle",
  },
  {
    num: "02",
    title: "ML Forecasting Lab",
    desc: "Walk-forward return models with scenario bands & naive baseline.",
    href: "/forecast",
    illustration: "curve",
  },
  {
    num: "03",
    title: "News & FinBERT",
    desc: "Batch NLP sentiment scoring plus +1d/+3d event-study averages.",
    href: "/",
    soon: true,
    illustration: "sentiment",
  },
  {
    num: "04",
    title: "Anomaly Radar",
    desc: "Ranked Z-score & Isolation Forest alerts with evidence breakdowns.",
    href: "/",
    soon: true,
    illustration: "radar",
  },
  {
    num: "05",
    title: "Market Time Machine",
    desc: "Play, pause, seek, and speed-replay historical sessions as if live.",
    href: "/",
    soon: true,
    illustration: "clock",
  },
  {
    num: "06",
    title: "AI Copilot",
    desc: "Grounded function-calling assistant with evidence chips & citations.",
    href: "/",
    soon: true,
    illustration: "chat",
  },
  {
    num: "07",
    title: "Virtual Portfolio",
    desc: "Paper trading, risk scanner, correlation matrix, and what-if shocks.",
    href: "/",
    soon: true,
    illustration: "ring",
  },
];

function ModuleIllustration({ type }: { type: ModuleCard["illustration"] }) {
  if (type === "candle") {
    return (
      <svg viewBox="0 0 120 48" className="h-12 w-full" aria-hidden="true">
        {[
          { x: 18, y: 18, h: 16, up: true },
          { x: 38, y: 12, h: 20, up: true },
          { x: 58, y: 20, h: 14, up: false },
          { x: 78, y: 10, h: 22, up: true },
          { x: 98, y: 14, h: 16, up: true },
        ].map((c, i) => (
          <g key={i}>
            <line
              x1={c.x}
              y1={c.y - 5}
              x2={c.x}
              y2={c.y + c.h + 5}
              stroke={c.up ? "#34d399" : "#fb7185"}
              strokeWidth="1.2"
            />
            <rect
              x={c.x - 4}
              y={c.y}
              width="8"
              height={c.h}
              rx="1.5"
              fill={c.up ? "rgba(52,211,153,0.8)" : "rgba(251,113,133,0.65)"}
            />
          </g>
        ))}
      </svg>
    );
  }
  if (type === "curve") {
    return (
      <svg viewBox="0 0 120 48" className="h-12 w-full" aria-hidden="true">
        <path d="M 8 36 L 62 24 L 112 10 L 112 38 L 62 24 Z" fill="rgba(52,211,153,0.16)" />
        <path d="M 8 36 L 35 28 L 62 24 L 112 20" fill="none" stroke="#34d399" strokeWidth="1.8" />
      </svg>
    );
  }
  if (type === "sentiment") {
    return (
      <svg viewBox="0 0 120 48" className="h-12 w-full" aria-hidden="true">
        <rect x="8" y="14" width="56" height="6" rx="3" fill="#34d399" fillOpacity="0.8" />
        <rect x="68" y="14" width="22" height="6" rx="3" fill="#94a3b8" fillOpacity="0.5" />
        <rect x="94" y="14" width="18" height="6" rx="3" fill="#fb7185" fillOpacity="0.7" />
        <rect x="8" y="28" width="42" height="4" rx="2" fill="rgba(255,255,255,0.14)" />
      </svg>
    );
  }
  if (type === "radar") {
    return (
      <svg viewBox="0 0 120 48" className="h-12 w-full" aria-hidden="true">
        <circle cx="60" cy="24" r="18" fill="none" stroke="rgba(52,211,153,0.25)" />
        <circle cx="60" cy="24" r="10" fill="none" stroke="rgba(52,211,153,0.45)" />
        <circle cx="68" cy="18" r="3" fill="#34d399" />
      </svg>
    );
  }
  if (type === "clock") {
    return (
      <svg viewBox="0 0 120 48" className="h-12 w-full" aria-hidden="true">
        <circle cx="60" cy="24" r="16" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" />
        <path d="M 60 24 L 60 13 M 60 24 L 69 27" stroke="#34d399" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === "chat") {
    return (
      <svg viewBox="0 0 120 48" className="h-12 w-full" aria-hidden="true">
        <rect x="18" y="10" width="84" height="24" rx="8" fill="rgba(52,211,153,0.1)" stroke="rgba(52,211,153,0.4)" />
        <line x1="28" y1="19" x2="72" y2="19" stroke="#a7f3d0" strokeWidth="2" strokeLinecap="round" />
        <line x1="28" y1="26" x2="54" y2="26" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 48" className="h-12 w-full" aria-hidden="true">
      <circle cx="60" cy="24" r="15" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />
      <circle
        cx="60"
        cy="24"
        r="15"
        fill="none"
        stroke="#34d399"
        strokeWidth="4"
        strokeDasharray="62 34"
      />
    </svg>
  );
}

/**
 * Section 6 — MODULES (Frames 08 & 12):
 * Seven illustrated cards (4+3 centered layout) with spotlight hover dimming siblings.
 */
export function ModulesGrid() {
  const [hoveredNum, setHoveredNum] = useState<string | null>(null);

  return (
    <section className="relative border-b border-[var(--border-subtle)] px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-mint)]">
            Seven Modules
          </p>
          <h2 className="hero-glow-text mt-2 text-3xl font-light tracking-[-0.025em] text-white sm:text-5xl">
            Everything in One Terminal
          </h2>
          <p className="mt-2 text-xs text-[var(--text-muted)] sm:text-sm">
            Hover a module to spotlight its capabilities
          </p>
        </div>

        {/* Balanced 4 + 3 centered flex-wrap grid */}
        <div className="mt-12 flex flex-wrap justify-center gap-4">
          {MODULES.map((mod) => {
            const dimmed = hoveredNum !== null && hoveredNum !== mod.num;
            const spotlight = hoveredNum === mod.num;

            return (
              <div
                key={mod.num}
                onMouseEnter={() => setHoveredNum(mod.num)}
                onMouseLeave={() => setHoveredNum(null)}
                onFocus={() => setHoveredNum(mod.num)}
                onBlur={() => setHoveredNum(null)}
                className={cn(
                  "relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border p-5 backdrop-blur-md transition-all duration-200 sm:w-[calc(50%-8px)] lg:w-[calc(25%-12px)]",
                  spotlight
                    ? "border-[var(--border-glow)] bg-emerald-500/[0.08] shadow-[0_0_28px_rgba(16,185,129,0.2)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-glass)]",
                  dimmed && "opacity-45"
                )}
              >
                {/* Oversized background numeral */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-2 font-mono text-5xl font-light tracking-tighter text-white/[0.06]"
                >
                  {mod.num}
                </span>

                <div>
                  <div className="font-mono text-xs text-[var(--accent-mint)]">{mod.num}</div>
                  <div className="my-4">
                    <ModuleIllustration type={mod.illustration} />
                  </div>
                  <h3 className="text-base font-normal text-white">{mod.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    {mod.desc}
                  </p>
                </div>

                <div className="mt-5">
                  {mod.soon ? (
                    <span
                      aria-disabled="true"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-slate-400"
                    >
                      Learn more <span className="text-[9px] uppercase">· Soon</span>
                    </span>
                  ) : (
                    <Link
                      href={mod.href}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-white transition hover:border-[var(--border-glow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]"
                    >
                      Learn more <ArrowRight className="h-3 w-3 text-[var(--accent-mint)]" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
