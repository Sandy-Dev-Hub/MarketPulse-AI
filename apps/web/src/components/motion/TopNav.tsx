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
    <header className="relative z-30 flex w-full items-center justify-between gap-4 px-5 py-5 sm:px-10">
      {/* Left: Brand */}
      <Link
        href="/"
        className="inline-flex shrink-0 items-center gap-2.5 text-base font-medium tracking-tight text-white sm:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]"
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/50 bg-emerald-500/20 font-mono text-xs font-semibold text-[var(--accent-mint)] shadow-[0_0_14px_rgba(52,211,153,0.38)]">
          MP
        </span>
        <span>
          MarketPulse <span className="text-[var(--accent-mint)]">AI</span>
        </span>
      </Link>

      {/* Center: Frosted glass pill nav */}
      <nav
        aria-label="Primary navigation"
        className="hidden items-center gap-1 rounded-full border border-white/12 bg-white/[0.045] p-1.5 backdrop-blur-md lg:flex"
      >
        {NAV_ITEMS.map((item) =>
          item.soon ? (
            <span
              key={item.label}
              aria-disabled="true"
              className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] text-slate-400"
            >
              {item.label}
              <span className="rounded-full bg-white/[0.07] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-slate-400">
                Soon
              </span>
            </span>
          ) : (
            <Link
              key={item.label}
              href={item.href ?? "/"}
              className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-slate-200 transition hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]"
            >
              {item.label}
            </Link>
          )
        )}
      </nav>

      {/* Right: Primary solid white pill + green arrow chip, secondary outlined pill */}
      <div className="flex shrink-0 items-center gap-2.5">
        <Link
          href="/forecast"
          className="inline-flex items-center gap-2.5 rounded-full bg-white py-1.5 pl-4 pr-1.5 text-[13px] font-medium text-[#060908] shadow-[0_0_22px_rgba(255,255,255,0.24)] transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]"
        >
          <span>Open terminal</span>
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-mint)] text-[#060908]">
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
        <a
          href="/#how-it-thinks"
          className="hidden rounded-full border border-white/25 bg-white/[0.04] px-4 py-2 text-[13px] font-medium text-white transition hover:border-[var(--border-glow)] sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]"
        >
          Watch replay demo
        </a>
      </div>
    </header>
  );
}
