"use client";

import { useState } from "react";
import { PROJECT_FACTS } from "@/lib/projectFacts";
import { cn } from "@/lib/utils";

interface FactCellProps {
  fact: (typeof PROJECT_FACTS)[number];
  active: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  className?: string;
}

function FactCell({ fact, active, onActivate, onDeactivate, className }: FactCellProps) {
  return (
    <div
      onMouseEnter={onActivate}
      onMouseLeave={onDeactivate}
      onFocus={onActivate}
      onBlur={onDeactivate}
      tabIndex={0}
      className={cn(
        "relative border-b border-white/[0.08] p-7 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]",
        active ? "bg-emerald-500/[0.03]" : "bg-transparent",
        className
      )}
    >
      {/* Localized corner radial sheen matching ref2_clip */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 transition-opacity duration-300",
          active ? "opacity-100" : "opacity-0"
        )}
        style={{
          background:
            "radial-gradient(circle at 100% 0%, rgba(52,211,153,0.18) 0%, rgba(16,185,129,0.06) 42%, transparent 72%)",
        }}
      />
      {/* Intersecting horizontal top beam + vertical right beam meeting at the top-right corner */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-[1.5px] transition-opacity duration-300",
          active ? "opacity-100" : "opacity-0"
        )}
        style={{
          background:
            "linear-gradient(90deg, transparent 5%, rgba(52,211,153,0.55) 55%, #a7f3d0 100%)",
          boxShadow: "0 0 12px rgba(52,211,153,0.6)",
        }}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 w-[1.5px] transition-opacity duration-300",
          active ? "opacity-100" : "opacity-0"
        )}
        style={{
          background:
            "linear-gradient(180deg, #a7f3d0 0%, rgba(52,211,153,0.65) 45%, transparent 95%)",
          boxShadow: "0 0 12px rgba(52,211,153,0.6)",
        }}
      />
      {/* Corner intersection node + subtle interior sparkle dots */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-[2.5px] -top-[2.5px] h-[5px] w-[5px] rounded-full bg-[#d1fae5] transition-opacity duration-300",
          active ? "opacity-100" : "opacity-0"
        )}
        style={{ boxShadow: "0 0 10px 2px #34d399" }}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute right-6 top-5 h-1 w-1 rounded-full bg-emerald-200/80 transition-opacity duration-500",
          active ? "opacity-80" : "opacity-0"
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute right-14 top-10 h-0.5 w-0.5 rounded-full bg-emerald-300/70 transition-opacity duration-500",
          active ? "opacity-75" : "opacity-0"
        )}
      />
      <div className="relative z-10">
        <div className="font-mono tabular-nums text-4xl font-light tracking-tight text-white sm:text-5xl">
          {fact.value}
          {fact.suffix && <span className="ml-0.5 text-[var(--accent-mint)]">{fact.suffix}</span>}
        </div>
        <div className="mt-2 text-sm font-medium text-slate-200">{fact.label}</div>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{fact.detail}</p>
      </div>
    </div>
  );
}

/**
 * Section 2 — BY THE NUMBERS (Frame 02 & ref2_clip):
 * Continuous architectural hairline grid where hovering a cell illuminates the
 * intersecting grid lines and corner node with localized emerald glow.
 */
export function ByTheNumbers() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <section className="relative overflow-hidden border-b border-[var(--border-subtle)] px-4 py-24 sm:px-6">
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="hero-glow-text text-3xl font-light tracking-[-0.025em] text-white sm:text-5xl">
            Built for Indian &amp; US markets,
            <br />
            verified from day one
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
            Every module in MarketPulse AI is backed by deterministic replay, chronological
            walk-forward validation, and grounded tool calls.
          </p>
        </div>

        {/* Large-scale architectural grid: lines align with the 4 cells and extend long past them */}
        <div
          className="relative mt-10"
          style={{
            maskImage:
              "radial-gradient(ellipse 92% 90% at 50% 50%, black 55%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 92% 90% at 50% 50%, black 55%, transparent 100%)",
          }}
        >
          {/* Long horizontal guide lines spanning full width */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-14 hidden h-px bg-white/[0.08] md:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 hidden h-px bg-white/[0.08] md:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-14 hidden h-px bg-white/[0.08] md:block"
          />

          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Top extension row: continues the exact vertical column lines upward */}
            <div className="hidden h-14 md:col-span-1 md:block md:border-r md:border-white/[0.08]" />
            <div className="hidden h-14 md:col-span-5 md:block md:border-r md:border-white/[0.08]" />
            <div className="hidden h-14 md:col-span-5 md:block md:border-r md:border-white/[0.08]" />
            <div className="hidden h-14 md:col-span-1 md:block" />

            {/* Row 1: empty left spacer + Cell 0 (cols 2..6) + Cell 1 (cols 7..11) + empty right */}
            <div className="hidden md:col-span-1 md:block" />
            {[PROJECT_FACTS[0], PROJECT_FACTS[1]].map((fact) => (
              <FactCell
                key={fact.id}
                fact={fact}
                active={hoveredId === fact.id}
                onActivate={() => setHoveredId(fact.id)}
                onDeactivate={() => setHoveredId((prev) => (prev === fact.id ? null : prev))}
                className="md:col-span-5 md:border-b-0 md:border-r md:first:border-l"
              />
            ))}
            <div className="hidden md:col-span-1 md:block" />

            {/* Row 2: staggered offset (cols 1..2 empty, Cell 2 cols 3..7, Cell 3 cols 8..11) */}
            <div className="hidden md:col-span-2 md:block" />
            {[PROJECT_FACTS[2], PROJECT_FACTS[3]].map((fact, i) => (
              <FactCell
                key={fact.id}
                fact={fact}
                active={hoveredId === fact.id}
                onActivate={() => setHoveredId(fact.id)}
                onDeactivate={() => setHoveredId((prev) => (prev === fact.id ? null : prev))}
                className={cn(
                  "md:border-b-0 md:border-r",
                  i === 0 ? "md:col-span-5 md:border-l" : "md:col-span-4"
                )}
              />
            ))}
            <div className="hidden md:col-span-1 md:block" />

            {/* Bottom extension row: continues Row 2 vertical column lines downward */}
            <div className="hidden h-14 md:col-span-2 md:block md:border-r md:border-white/[0.08]" />
            <div className="hidden h-14 md:col-span-5 md:block md:border-r md:border-white/[0.08]" />
            <div className="hidden h-14 md:col-span-4 md:block md:border-r md:border-white/[0.08]" />
            <div className="hidden h-14 md:col-span-1 md:block" />
          </div>
        </div>
      </div>
    </section>
  );
}
