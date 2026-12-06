"use client";

import { useState } from "react";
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
  className?: string;
}

export function GlassTable({
  columns,
  rows,
  initialVisibleRows = 4,
  rowLabelHeading = "Metric",
  className,
}: GlassTableProps) {
  const defaultSelected =
    columns.find((c) => c.highlighted)?.key ?? columns[columns.length - 1]?.key ?? "";
  const [selectedCol, setSelectedCol] = useState<string>(defaultSelected);
  const [expanded, setExpanded] = useState(false);

  const hasExtraRows = rows.length > initialVisibleRows;
  const visibleRows = expanded ? rows : rows.slice(0, initialVisibleRows);

  return (
    <div className={cn("relative", className)}>
      {/* Desktop Glass Table */}
      <div
        className="hidden overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-md md:block"
        style={
          !expanded && hasExtraRows
            ? {
                maskImage: "linear-gradient(to bottom, black 62%, transparent 100%)",
                WebkitMaskImage: "linear-gradient(to bottom, black 62%, transparent 100%)",
              }
            : undefined
        }
      >
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr>
              <th className="w-48 border-b border-r border-[var(--border-subtle)] px-5 py-5 align-top font-normal text-[var(--text-muted)]">
                {rowLabelHeading}
              </th>
              {columns.map((col) => {
                const isActive = selectedCol === col.key;
                return (
                  <th
                    key={col.key}
                    onMouseEnter={() => setSelectedCol(col.key)}
                    className={cn(
                      "border-b border-r border-[var(--border-subtle)] px-5 py-5 text-center align-top font-normal transition last:border-r-0",
                      isActive &&
                        "border-[var(--border-glow)] bg-gradient-to-b from-emerald-500/15 to-emerald-500/[0.02] shadow-[inset_0_0_24px_rgba(16,185,129,0.12)]"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedCol(col.key)}
                      className="w-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]"
                    >
                      {col.subtitle && (
                        <div className="text-[11px] text-[var(--text-muted)]">{col.subtitle}</div>
                      )}
                      <div className="mt-1 text-lg font-normal tracking-[-0.02em] text-white">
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
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={row.key} className="border-b border-[var(--border-subtle)] last:border-b-0">
                <td className="border-r border-[var(--border-subtle)] px-5 py-3.5 text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    {row.label}
                    {row.tooltip && (
                      <MetricTooltip label={row.label} description={row.tooltip} />
                    )}
                  </span>
                </td>
                {columns.map((col) => {
                  const isActive = selectedCol === col.key;
                  return (
                    <td
                      key={col.key}
                      onMouseEnter={() => setSelectedCol(col.key)}
                      className={cn(
                        "border-r border-[var(--border-subtle)] px-5 py-3.5 text-center font-mono tabular-nums transition last:border-r-0",
                        isActive
                          ? "bg-emerald-500/[0.05] text-white"
                          : "text-slate-300"
                      )}
                    >
                      {row.values[col.key] ?? "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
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
                "rounded-2xl border p-4 backdrop-blur-md transition",
                isActive
                  ? "border-[var(--border-glow)] bg-gradient-to-b from-emerald-500/15 to-emerald-500/[0.03]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-glass)]"
              )}
            >
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div>
                  {col.subtitle && (
                    <div className="text-[11px] text-[var(--text-muted)]">{col.subtitle}</div>
                  )}
                  <div className="text-base font-normal text-white">{col.title}</div>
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
                    <dt className="inline-flex items-center gap-1 text-[var(--text-muted)]">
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
        <div className="relative mt-2 flex justify-center pt-2">
          <RadialGlow className="-top-8 h-24 w-80" />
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
