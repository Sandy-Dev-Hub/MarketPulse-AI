"use client";

import { KeyboardEvent, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { GlowButton } from "@/components/design/GlowButton";
import { MetricTooltip } from "@/components/design/MetricTooltip";
import { RadialGlow } from "@/components/design/RadialGlow";

export interface GlassTableColumn {
  key: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  highlighted?: boolean;
}

export interface GlassTableRow {
  key: string;
  label: string;
  tooltip?: string;
  values: Record<string, string | number>;
}

interface GlassTableProps {
  columns: GlassTableColumn[];
  rows: GlassTableRow[];
  initialVisibleRows?: number;
  rowLabelHeading?: string;
  sampleBadge?: string;
  className?: string;
}

export function GlassTable({
  columns,
  rows,
  initialVisibleRows = 4,
  rowLabelHeading = "Metric",
  sampleBadge = "Sample data",
  className,
}: GlassTableProps) {
  const defaultSelected =
    columns.find((c) => c.highlighted)?.key ?? columns[columns.length - 1]?.key ?? "";
  const [selectedCol, setSelectedCol] = useState<string>(defaultSelected);
  const [expanded, setExpanded] = useState(false);

  const hasExtraRows = rows.length > initialVisibleRows;
  const visibleRows = expanded ? rows : rows.slice(0, initialVisibleRows);
  const activeIndex = Math.max(
    0,
    columns.findIndex((c) => c.key === selectedCol)
  );

  const handleColKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setSelectedCol(columns[(idx + 1) % columns.length].key);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSelectedCol(columns[(idx - 1 + columns.length) % columns.length].key);
    }
  };

  return (
    <div className={cn("relative", className)}>
      {sampleBadge && (
        <div className="mb-2 flex justify-end">
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            {sampleBadge}
          </span>
        </div>
      )}

      {/* Outer glass shell (backdrop-blur lives here, separate from mask-image to prevent Chrome line artifacts) */}
      <div className="hidden overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-md md:block">
        <div
          role="table"
          aria-label="Comparison table"
          className="relative transition-all duration-300"
          style={
            !expanded && hasExtraRows
              ? {
                  maskImage: "linear-gradient(to bottom, black 58%, transparent 100%)",
                  WebkitMaskImage: "linear-gradient(to bottom, black 58%, transparent 100%)",
                }
              : undefined
          }
        >
          {/* Full-height animated column highlight layer (no bottom border in collapsed state) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid"
            style={{ gridTemplateColumns: `192px repeat(${columns.length}, minmax(0, 1fr))` }}
          >
            <div />
            {columns.map((col, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={col.key}
                  className={cn(
                    "h-full transition-all duration-200 ease-out",
                    isActive
                      ? cn(
                          "rounded-t-xl border-x border-t border-[var(--border-glow)] shadow-[0_0_24px_rgba(16,185,129,0.16)]",
                          expanded || !hasExtraRows ? "rounded-b-xl border-b" : "border-b-0"
                        )
                      : "border border-transparent"
                  )}
                  style={
                    isActive
                      ? {
                          background:
                            "linear-gradient(180deg, rgba(16, 185, 129, 0.20) 0%, rgba(16, 185, 129, 0.06) 60%, rgba(16, 185, 129, 0.01) 100%)",
                        }
                      : undefined
                  }
                />
              );
            })}
          </div>

          {/* Header Row */}
          <div
            role="row"
            className="relative z-10 grid border-b border-[var(--border-subtle)]"
            style={{ gridTemplateColumns: `192px repeat(${columns.length}, minmax(0, 1fr))` }}
          >
            <div
              role="columnheader"
              className="border-r border-[var(--border-subtle)] px-5 py-5 text-xs font-normal text-[var(--text-muted)]"
            >
              {rowLabelHeading}
            </div>
            {columns.map((col, idx) => {
              const isActive = selectedCol === col.key;
              return (
                <div
                  key={col.key}
                  role="columnheader"
                  onMouseEnter={() => setSelectedCol(col.key)}
                  className="border-r border-[var(--border-subtle)] px-4 py-5 text-center last:border-r-0"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCol(col.key)}
                    onFocus={() => setSelectedCol(col.key)}
                    onKeyDown={(e) => handleColKeyDown(e, idx)}
                    aria-pressed={isActive}
                    className="w-full rounded-lg py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]"
                  >
                    {col.subtitle && (
                      <div className="text-[11px] text-[var(--text-muted)]">{col.subtitle}</div>
                    )}
                    <div className="mt-1 text-lg font-light tracking-[-0.02em] text-white">
                      {col.title}
                    </div>
                  </button>
                  {col.actionLabel && (
                    <div className="mt-4">
                      <GlowButton
                        variant={isActive ? "holographic" : "default"}
                        onClick={col.onAction}
                        className="w-full max-w-[160px]"
                      >
                        {col.actionLabel}
                      </GlowButton>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Data Rows */}
          {visibleRows.map((row) => (
            <div
              key={row.key}
              role="row"
              className="relative z-10 grid border-b border-[var(--border-subtle)] text-xs last:border-b-0"
              style={{ gridTemplateColumns: `192px repeat(${columns.length}, minmax(0, 1fr))` }}
            >
              <div
                role="rowheader"
                className="flex items-center gap-1.5 border-r border-[var(--border-subtle)] px-5 py-3.5 text-slate-200"
              >
                <span>{row.label}</span>
                {row.tooltip && <MetricTooltip label={row.label} description={row.tooltip} />}
              </div>
              {columns.map((col) => {
                const isActive = selectedCol === col.key;
                return (
                  <div
                    key={col.key}
                    role="cell"
                    onMouseEnter={() => setSelectedCol(col.key)}
                    className={cn(
                      "border-r border-[var(--border-subtle)] px-4 py-3.5 text-center font-mono tabular-nums transition-colors duration-200 last:border-r-0",
                      isActive ? "text-white" : "text-slate-300"
                    )}
                  >
                    {row.values[col.key] ?? "—"}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Responsive Stacked Cards */}
      <div className="space-y-3 md:hidden">
        {columns.map((col) => {
          const isActive = selectedCol === col.key;
          return (
            <div
              key={col.key}
              onClick={() => setSelectedCol(col.key)}
              className={cn(
                "rounded-2xl border p-4 backdrop-blur-md transition-all duration-200",
                isActive
                  ? "border-[var(--border-glow)] shadow-[0_0_24px_rgba(16,185,129,0.16)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-glass)]"
              )}
              style={
                isActive
                  ? {
                      background:
                        "linear-gradient(180deg, rgba(16, 185, 129, 0.18) 0%, rgba(16, 185, 129, 0.03) 100%)",
                    }
                  : undefined
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                <div>
                  {col.subtitle && (
                    <div className="text-[11px] text-[var(--text-muted)]">{col.subtitle}</div>
                  )}
                  <div className="text-base font-light text-white">{col.title}</div>
                </div>
                {col.actionLabel && (
                  <GlowButton
                    variant={isActive ? "holographic" : "default"}
                    onClick={col.onAction}
                  >
                    {col.actionLabel}
                  </GlowButton>
                )}
              </div>
              <dl className="mt-3 space-y-2 text-xs">
                {visibleRows.map((row) => (
                  <div key={row.key} className="flex items-center justify-between gap-2">
                    <dt className="inline-flex items-center gap-1 text-slate-300">
                      {row.label}
                      {row.tooltip && (
                        <MetricTooltip label={row.label} description={row.tooltip} />
                      )}
                    </dt>
                    <dd className="font-mono tabular-nums text-white">
                      {row.values[col.key] ?? "—"}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
      </div>

      {/* Radial Glow + "See more details" Pill */}
      {hasExtraRows && (
        <div className="relative mt-3 flex justify-center pt-1">
          <RadialGlow className="-top-6 h-20 w-72" />
          <GlowButton variant="emerald" onClick={() => setExpanded((v) => !v)}>
            {expanded ? (
              <>
                Show fewer details <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                See more details <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </GlowButton>
        </div>
      )}
    </div>
  );
}
