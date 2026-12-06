"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const NAV_ITEMS: { label: string; href?: string; soon?: boolean }[] = [
  { label: "Overview", href: "/" },
  { label: "Lab", href: "/forecast" },
  { label: "Radar", soon: true },
  { label: "Time Machine", soon: true },
  { label: "Copilot", soon: true },
  { label: "Design", href: "/design-system" },
];

export function TopNav() {
  return (
    <header className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
      {/* Left: Brand */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium tracking-tight text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]"
      >
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-emerald-400/50 bg-emerald-500/20 font-mono text-[11px] font-semibold text-[var(--accent-mint)] shadow-[0_0_12px_rgba(52,211,153,0.35)]">
          MP
        </span>
        <span>
          MarketPulse <span className="text-[var(--accent-mint)]">AI</span>
        </span>
      </Link>

      {/* Center: Frosted glass pill nav */}
      <nav
        aria-label="Primary navigation"
        className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 backdrop-blur-md lg:flex"
      >
        {NAV_ITEMS.map((item) =>
          item.soon ? (
            <span
              key={item.label}
              aria-disabled="true"
              className="inline-flex cursor-not-allowed items-center gap-1 rounded-full px-3 py-1 text-[11px] text-slate-400"
            >
              {item.label}
              <span className="rounded-full bg-white/[0.06] px-1.5 text-[9px] uppercase tracking-wider text-slate-400">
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

      {/* Right: Primary solid white pill + green arrow chip, secondary outlined pill */}
      <div className="flex items-center gap-2">
        <Link
          href="/forecast"
          className="inline-flex items-center gap-2 rounded-full bg-white py-1 pl-3.5 pr-1.5 text-xs font-medium text-[#060908] shadow-[0_0_20px_rgba(255,255,255,0.22)] transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]"
        >
          <span>Open terminal</span>
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-mint)] text-[#060908]">
            <ArrowRight className="h-3 w-3" />
          </span>
        </Link>
        <a
          href="/#how-it-thinks"
          className="hidden rounded-full border border-white/20 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-white transition hover:border-[var(--border-glow)] sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]"
        >
          Watch replay demo
        </a>
      </div>
    </header>
  );
}
