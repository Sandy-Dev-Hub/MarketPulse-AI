"use client";

import { useState } from "react";
import { PROJECT_FACTS } from "@/lib/projectFacts";
import { cn } from "@/lib/utils";

/**
 * Section 2 — BY THE NUMBERS (Frame 02):
 * Continuous architectural hairline grid (not separate rounded cards) where
 * hovering a cell illuminates its border lines in glowing emerald.
 */
export function ByTheNumbers() {
  const [hoveredId, setHoveredId] = useState<string | null>("models");

  return (
    <section className="relative overflow-hidden border-b border-[var(--border-subtle)] px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-5xl">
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

        {/* Continuous architectural grid (shared hairline borders, no rounded card gaps) */}
        <div className="relative mt-14">
          {/* Extended faint horizontal guide lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 hidden h-px bg-gradient-to-r from-transparent via-white/10 to-transparent md:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
          />

          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Row 1: empty left spacer + Cell 0 (cols 2..6) + Cell 1 (cols 7..11) + empty right */}
            <div className="hidden md:col-span-1 md:block" />
            {[PROJECT_FACTS[0], PROJECT_FACTS[1]].map((fact) => {
              const active = hoveredId === fact.id;
              return (
                <div
                  key={fact.id}
                  onMouseEnter={() => setHoveredId(fact.id)}
                  onFocus={() => setHoveredId(fact.id)}
                  tabIndex={0}
                  className={cn(
                    "relative border-b border-white/[0.08] p-7 transition-all duration-300 md:col-span-5 md:border-r md:first:border-l focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]",
                    active ? "bg-emerald-500/[0.04]" : "bg-transparent"
                  )}
                >
                  {/* Glowing border lines on active cell */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-0 border border-emerald-400/70 transition-opacity duration-300",
                      active ? "opacity-100" : "opacity-0"
                    )}
                    style={{ boxShadow: "inset 0 0 26px rgba(16,185,129,0.12), 0 0 18px rgba(52,211,153,0.16)" }}
                  />
                  {/* Bright vertical emerald beam on right edge */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-y-0 right-0 w-[2px] transition-opacity duration-300",
                      active ? "opacity-100" : "opacity-0"
                    )}
                    style={{
                      background: "linear-gradient(180deg, transparent, #34d399, transparent)",
                      boxShadow: "0 0 14px #34d399",
                    }}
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
            })}
            <div className="hidden md:col-span-1 md:block" />

            {/* Row 2: staggered offset (cols 1..2 empty, Cell 2 cols 3..7, Cell 3 cols 8..11) */}
            <div className="hidden md:col-span-2 md:block" />
            {[PROJECT_FACTS[2], PROJECT_FACTS[3]].map((fact, i) => {
              const active = hoveredId === fact.id;
              return (
                <div
                  key={fact.id}
                  onMouseEnter={() => setHoveredId(fact.id)}
                  onFocus={() => setHoveredId(fact.id)}
                  tabIndex={0}
                  className={cn(
                    "relative border-b border-white/[0.08] p-7 transition-all duration-300 md:border-b-0 md:border-r focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]",
                    i === 0 ? "md:col-span-5 md:border-l" : "md:col-span-4",
                    active ? "bg-emerald-500/[0.04]" : "bg-transparent"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-0 border border-emerald-400/70 transition-opacity duration-300",
                      active ? "opacity-100" : "opacity-0"
                    )}
                    style={{ boxShadow: "inset 0 0 26px rgba(16,185,129,0.12), 0 0 18px rgba(52,211,153,0.16)" }}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-y-0 right-0 w-[2px] transition-opacity duration-300",
                      active ? "opacity-100" : "opacity-0"
                    )}
                    style={{
                      background: "linear-gradient(180deg, transparent, #34d399, transparent)",
                      boxShadow: "0 0 14px #34d399",
                    }}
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
            })}
            <div className="hidden md:col-span-1 md:block" />
          </div>
        </div>
      </div>
    </section>
  );
}
