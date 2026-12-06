"use client";

import { useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import {
  GlassTable,
  GlassTableColumn,
  GlassTableRow,
} from "@/components/design/GlassTable";
import { GlowButton } from "@/components/design/GlowButton";
import { GridBackground } from "@/components/design/GridBackground";
import { LiveNumberField } from "@/components/design/LiveNumberField";
import { MetricTooltip } from "@/components/design/MetricTooltip";
import { PillTabs } from "@/components/design/PillTabs";
import { RadialGlow } from "@/components/design/RadialGlow";
import { RibbonField } from "@/components/design/RibbonField";
import { SparkleFrame } from "@/components/design/SparkleFrame";
import { WaveSkeleton } from "@/components/design/WaveSkeleton";

const COLOR_TOKENS = [
  { name: "--bg-canvas", hex: "#060908", role: "Obsidian backdrop" },
  { name: "--bg-surface", hex: "#0B0E0D", role: "Card & wave surface" },
  { name: "--bg-glass", hex: "rgba(255,255,255,0.03)", role: "Translucent glass" },
  { name: "--border-subtle", hex: "rgba(255,255,255,0.08)", role: "Hairline dividers" },
  { name: "--border-glow", hex: "rgba(167,243,208,0.72)", role: "Active column rim" },
  { name: "--accent-emerald", hex: "#10B981", role: "Ribbons & radial glow" },
  { name: "--accent-mint", hex: "#34D399", role: "Gains & highlights" },
  { name: "--loss", hex: "#FB7185", role: "Single loss token" },
  { name: "--text-primary", hex: "#F8FAFC", role: "Headings & values" },
  { name: "--text-muted", hex: "#94A3B8", role: "Subtitles & labels" },
];

const MODEL_COLUMNS: GlassTableColumn[] = [
  { key: "naive", subtitle: "Reference", title: "Naive", actionLabel: "Inspect" },
  { key: "ridge", subtitle: "Linear", title: "Linear Reg", actionLabel: "Run forecast" },
  { key: "arima", subtitle: "Time Series", title: "ARIMA", actionLabel: "Run forecast" },
  {
    key: "xgb",
    subtitle: "Tree Ensemble",
    title: "XGBoost",
    actionLabel: "Run forecast",
    highlighted: true,
  },
  { key: "lstm", subtitle: "Optional", title: "LSTM", actionLabel: "Enable flag" },
];

const MODEL_ROWS: GlassTableRow[] = [
  {
    key: "mae",
    label: "MAE (Return)",
    tooltip: "Mean Absolute Error of predicted next-day percentage return.",
    values: { naive: "1.12%", ridge: "1.09%", arima: "1.10%", xgb: "1.06%", lstm: "1.08%" },
  },
  {
    key: "rmse",
    label: "RMSE (Return)",
    tooltip: "Root Mean Squared Error; penalizes large misses more than MAE.",
    values: { naive: "1.48%", ridge: "1.45%", arima: "1.47%", xgb: "1.41%", lstm: "1.44%" },
  },
  {
    key: "dir",
    label: "Directional Acc",
    tooltip: "Percentage of days where predicted up/down direction matched reality.",
    values: { naive: "50.0%", ridge: "52.4%", arima: "51.8%", xgb: "54.2%", lstm: "53.1%" },
  },
  {
    key: "window",
    label: "Training Window",
    values: { naive: "1 day", ridge: "2 years", arima: "2 years", xgb: "2 years", lstm: "2 years" },
  },
  {
    key: "verdict",
    label: "vs. Baseline",
    values: {
      naive: "Reference",
      ridge: "Lower RMSE",
      arima: "Lower RMSE",
      xgb: "Best Walk-Forward",
      lstm: "Optional",
    },
  },
];

const BATTLE_COLUMNS: GlassTableColumn[] = [
  { key: "reliance", subtitle: "NSE · Energy", title: "RELIANCE.NS", actionLabel: "Analyze stock" },
  {
    key: "tcs",
    subtitle: "NSE · IT",
    title: "TCS.NS",
    actionLabel: "Ask Copilot",
    highlighted: true,
  },
  { key: "nvda", subtitle: "NASDAQ · Tech", title: "NVDA", actionLabel: "Add to watchlist" },
];

const BATTLE_ROWS: GlassTableRow[] = [
  {
    key: "price",
    label: "Last Price",
    values: { reliance: "₹1,312.40", tcs: "₹4,185.00", nvda: "$138.25" },
  },
  {
    key: "change",
    label: "Daily Change",
    values: { reliance: "▲ +1.84%", tcs: "▲ +0.92%", nvda: "▲ +3.14%" },
  },
  {
    key: "rsi",
    label: "RSI (14)",
    tooltip: "Relative Strength Index (0–100). Above 70 suggests strong recent momentum.",
    values: { reliance: "58.4", tcs: "62.1", nvda: "66.8" },
  },
  {
    key: "vol",
    label: "Ann. Volatility",
    tooltip: "Annualized 20-day rolling standard deviation of daily returns.",
    values: { reliance: "21.4%", tcs: "18.2%", nvda: "42.7%" },
  },
  {
    key: "vol_ratio",
    label: "Volume Ratio",
    values: { reliance: "1.35x", tcs: "1.12x", nvda: "2.10x" },
  },
  {
    key: "sentiment",
    label: "FinBERT Score",
    values: { reliance: "68 / 100", tcs: "74 / 100", nvda: "79 / 100" },
  },
];

export default function DesignSystemPage() {
  const [fontChoice, setFontChoice] = useState<"inter" | "geist">("inter");
  const [marketTab, setMarketTab] = useState<"NSE" | "BSE" | "NASDAQ" | "NYSE">("NSE");

  const fontFamilyStyle =
    fontChoice === "geist"
      ? "var(--font-geist-sans), ui-sans-serif, sans-serif"
      : "var(--font-inter-tight), ui-sans-serif, sans-serif";

  return (
    <main
      className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6"
      style={{ fontFamily: fontFamilyStyle }}
    >
      {/* Header + Font Variant Comparison Toggle */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-mint)]">
            Step A &amp; B — Design System &amp; Signature Components
          </p>
          <h1 className="hero-glow-text mt-2 text-4xl font-light tracking-[-0.025em] text-white sm:text-5xl">
            MarketPulse AI Design Language
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
            Light grotesque headings (300–400), obsidian glass surfaces, SVG mesh ribbons, and
            accessible metric states.
          </p>
        </div>

        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <span className="text-[11px] text-[var(--text-muted)]">Font Comparison</span>
          <PillTabs
            ariaLabel="Font family comparison"
            value={fontChoice}
            onChange={setFontChoice}
            options={[
              { value: "inter", label: "Inter Tight (Default)" },
              { value: "geist", label: "Geist Variant" },
            ]}
          />
        </div>
      </header>

      {/* 1. Hero Canvas: GridBackground, RibbonField, LiveNumberField & SparkleFrame */}
      <section className="space-y-3">
        <h2 className="text-lg font-light text-white">
          1. Hero Canvas: GridBackground, RibbonField, LiveNumberField &amp; SparkleFrame
        </h2>
        <SparkleFrame className="relative min-h-[380px] overflow-hidden p-0">
          <GridBackground />
          <RibbonField />
          <LiveNumberField />
          {/* Dark radial scrim behind headline so white type stays crisp over ribbon core */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(6, 9, 8, 0.78) 0%, rgba(6, 9, 8, 0.35) 45%, transparent 72%)",
            }}
          />
          <div className="relative z-10 flex min-h-[380px] flex-col items-center justify-center px-6 text-center">
            <h3 className="hero-glow-text text-3xl font-light tracking-[-0.025em] text-white sm:text-5xl">
              Beyond Numbers. Into Intelligence.
            </h3>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--text-muted)]">
              Real-time Indian and US market intelligence, walk-forward ML forecasts, and grounded
              AI insights.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3 rounded-full border border-white/10 bg-[#060908]/75 p-1.5 backdrop-blur-md">
              <GlowButton variant="holographic">Open terminal</GlowButton>
              <GlowButton variant="emerald">Watch replay demo</GlowButton>
            </div>
          </div>
        </SparkleFrame>
      </section>

      {/* 2. PillTabs, GlowButton variants, MetricTooltip, Formatting */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-6 backdrop-blur-md">
          <h2 className="text-sm font-normal uppercase tracking-wider text-[var(--text-muted)]">
            2. PillTabs &amp; GlowButton States
          </h2>
          <div className="mt-4 space-y-5">
            <div>
              <div className="mb-2 text-xs text-[var(--text-muted)]">
                Keyboard-operable PillTabs (use ArrowLeft / ArrowRight):
              </div>
              <PillTabs
                ariaLabel="Market exchange selector"
                value={marketTab}
                onChange={setMarketTab}
                options={[
                  { value: "NSE", label: "NSE" },
                  { value: "BSE", label: "BSE" },
                  { value: "NASDAQ", label: "NASDAQ" },
                  { value: "NYSE", label: "NYSE" },
                ]}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <GlowButton>Run forecast</GlowButton>
              <GlowButton variant="emerald">Ask Copilot</GlowButton>
              <GlowButton variant="holographic">Holographic Hover</GlowButton>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-6 backdrop-blur-md">
          <h2 className="text-sm font-normal uppercase tracking-wider text-[var(--text-muted)]">
            3. MetricTooltip &amp; Index vs. Stock Formatting
          </h2>
          <div className="mt-4 space-y-3 font-mono tabular-nums text-sm">
            <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
              <span className="inline-flex items-center gap-1.5 font-sans text-xs text-slate-300">
                NIFTY 50 (Points, no currency)
                <MetricTooltip
                  label="Index Points"
                  description="Market indices are quoted in index points without currency symbols."
                />
              </span>
              <span className="font-medium text-white">24,677.80</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
              <span className="text-xs text-slate-300">RELIANCE.NS (Gain)</span>
              <span className="inline-flex items-center gap-1 font-medium text-[var(--accent-mint)]">
                <ArrowUpRight className="h-4 w-4" /> ₹1,312.40 (+1.84%)
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[var(--loss-border)] bg-[var(--loss-soft)] px-3 py-2">
              <span className="text-xs text-slate-200">TSLA (--loss token)</span>
              <span className="inline-flex items-center gap-1 font-medium text-[var(--loss)]">
                <ArrowDownRight className="h-4 w-4" /> $342.10 (-2.17%)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3a. GlassTable: Model Comparison */}
      <section className="space-y-3">
        <h2 className="text-lg font-light text-white">
          4a. GlassTable — AI Prediction Lab Model Comparison
        </h2>
        <GlassTable
          columns={MODEL_COLUMNS}
          rows={MODEL_ROWS}
          initialVisibleRows={4}
          rowLabelHeading="Evaluation Metric"
          sampleBadge="Sample data"
        />
      </section>

      {/* 3b. GlassTable: Stock Battle */}
      <section className="space-y-3">
        <h2 className="text-lg font-light text-white">
          4b. GlassTable — Stock Battle (Data-Driven Reuse)
        </h2>
        <GlassTable
          columns={BATTLE_COLUMNS}
          rows={BATTLE_ROWS}
          initialVisibleRows={4}
          rowLabelHeading="Indicator"
          sampleBadge="Sample data"
        />
      </section>

      {/* 4. WaveSkeleton Variants + RadialGlow */}
      <section className="relative space-y-3">
        <h2 className="text-lg font-light text-white">
          5. WaveSkeleton Variants (Chart, Table, Card) &amp; RadialGlow
        </h2>
        <div className="relative grid grid-cols-1 gap-4 md:grid-cols-3">
          <RadialGlow className="-bottom-6 left-1/2 h-32 w-2/3 -translate-x-1/2" />
          <WaveSkeleton variant="chart" height={160} label="Chart loading skeleton" />
          <WaveSkeleton variant="table" height={160} label="Table loading skeleton" />
          <WaveSkeleton variant="card" height={160} label="Card loading skeleton" />
        </div>
      </section>

      {/* 5. Token Swatches */}
      <section className="space-y-3">
        <h2 className="text-lg font-light text-white">6. Color &amp; Surface Tokens</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {COLOR_TOKENS.map((t) => (
            <div
              key={t.name}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
            >
              <div
                className="h-10 w-full rounded-lg border border-white/10"
                style={{ background: `var(${t.name})` }}
              />
              <div className="mt-2 font-mono text-xs font-medium text-white">{t.name}</div>
              <div className="font-mono text-[11px] text-[var(--text-muted)]">{t.hex}</div>
              <div className="mt-0.5 text-[11px] text-slate-400">{t.role}</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
