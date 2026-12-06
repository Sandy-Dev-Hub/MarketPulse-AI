"use client";

import { useId, useState } from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricTooltipProps {
  label: string;
  description: string;
  className?: string;
}

export function MetricTooltip({ label, description, className }: MetricTooltipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  return (
    <span className={cn("relative inline-flex items-center", className)}>
      <button
        type="button"
        aria-label={`Explain ${label}`}
        aria-describedby={open ? tooltipId : undefined}
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="rounded-full p-0.5 text-[var(--info-dot)] transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]"
      >
        <Info className="h-3.5 w-3.5" />
      </button>
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className="absolute bottom-full left-1/2 z-30 mb-2 w-56 -translate-x-1/2 rounded-xl border border-[var(--border-subtle)] bg-[#0c1210]/95 p-2.5 text-left text-[11px] font-normal leading-relaxed text-slate-200 shadow-xl backdrop-blur-md"
        >
          <strong className="block font-medium text-[var(--accent-mint)]">{label}</strong>
          <span className="mt-0.5 block text-[var(--text-muted)]">{description}</span>
        </span>
      )}
    </span>
  );
}
