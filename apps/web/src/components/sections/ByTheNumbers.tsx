"use client";

import { useState } from "react";
import { PROJECT_FACTS } from "@/lib/projectFacts";
import { cn } from "@/lib/utils";

/**
 * Section 2 — BY THE NUMBERS (Frame 02):
 * Staggered glowing grid cells with big numbers, green "+", and vertical light beams on hover.
 */
export function ByTheNumbers() {
  const [hoveredId, setHoveredId] = useState<string | null>("models");

  return (
    <section className="relative border-b border-[var(--border-subtle)] px-4 py-24 sm:px-6">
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

        {/* Staggered 2-row architectural grid */}
        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {PROJECT_FACTS.map((fact, idx) => {
            const isHovered = hoveredId === fact.id;
            // Staggered column spans & vertical offsets matching frame 02
            const layoutClass =
              idx === 0
                ? "lg:col-span-5 lg:col-start-2"
                : idx === 1
                  ? "lg:col-span-5 lg:translate-y-6"
                  : idx === 2
                    ? "lg:col-span-5 lg:col-start-3"
                    : "lg:col-span-4 lg:translate-y-6";

            return (
              <div
                key={fact.id}
                onMouseEnter={() => setHoveredId(fact.id)}
                onFocus={() => setHoveredId(fact.id)}
                tabIndex={0}
                className={cn(
                  "group relative overflow-hidden rounded-xl border bg-[var(--bg-surface)]/80 p-6 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]",
                  isHovered
                    ? "border-[var(--border-glow)] shadow-[0_0_30px_rgba(16,185,129,0.16)]"
                    : "border-[var(--border-subtle)]",
                  layoutClass
                )}
              >
                {/* Vertical emerald light beam on the right border when hovered */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-y-0 right-0 w-[2px] transition-opacity duration-300",
                    isHovered ? "opacity-100" : "opacity-0"
                  )}
                  style={{
                    background:
                      "linear-gradient(180deg, transparent 0%, #34d399 50%, transparent 100%)",
                    boxShadow: "0 0 14px rgba(52, 211, 153, 0.9)",
                  }}
                />
                {/* Soft radial cell glow */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl transition-opacity duration-300",
                    isHovered ? "opacity-100" : "opacity-0"
                  )}
                  style={{ background: "rgba(16, 185, 129, 0.22)" }}
                />

                <div className="relative z-10">
                  <div className="font-mono tabular-nums text-4xl font-light tracking-tight text-white sm:text-5xl">
                    {fact.value}
                    {fact.suffix && (
                      <span className="ml-0.5 text-[var(--accent-mint)]">{fact.suffix}</span>
                    )}
                  </div>
                  <div className="mt-2 text-sm font-medium text-slate-200">{fact.label}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                    {fact.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
