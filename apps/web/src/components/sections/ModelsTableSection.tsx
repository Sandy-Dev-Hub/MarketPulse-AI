"use client";

import { useState } from "react";
import { GlassTable, GlassTableColumn, GlassTableRow } from "@/components/design/GlassTable";
import { PillTabs } from "@/components/design/PillTabs";
import { SparkleFrame } from "@/components/design/SparkleFrame";

type SymbolKey = "RELIANCE.NS" | "TCS.NS" | "NVDA" | "AAPL";

const SYMBOL_TABS: { value: SymbolKey; label: string }[] = [
  { value: "RELIANCE.NS", label: "RELIANCE.NS" },
  { value: "TCS.NS", label: "TCS.NS" },
  { value: "NVDA", label: "NVDA" },
  { value: "AAPL", label: "AAPL" },
];

const MODEL_COLUMNS: GlassTableColumn[] = [
  { key: "naive", subtitle: "Reference", title: "Naive", actionLabel: "Inspect" },
  { key: "lr", subtitle: "Ridge", title: "Linear Regression", actionLabel: "Run forecast" },
  { key: "arima", subtitle: "Stationary", title: "ARIMA", actionLabel: "Run forecast" },
  {
    key: "xgb",
    subtitle: "Tree Ensemble",
    title: "XGBoost",
    actionLabel: "Run forecast",
    highlighted: true,
  },
  { key: "lstm", subtitle: "Optional Flag", title: "LSTM", actionLabel: "Enable flag" },
];

const SAMPLE_BY_SYMBOL: Record<SymbolKey, GlassTableRow[]> = {
  "RELIANCE.NS": [
    {
      key: "mae",
      label: "MAE (Return)",
      tooltip: "Mean Absolute Error of predicted next-day percentage return.",
      values: { naive: "1.12%", lr: "1.09%", arima: "1.10%", xgb: "1.06%", lstm: "1.08%" },
    },
    {
      key: "rmse",
      label: "RMSE (Return)",
      tooltip: "Root Mean Squared Error; penalizes large misses more than MAE.",
      values: { naive: "1.48%", lr: "1.45%", arima: "1.47%", xgb: "1.41%", lstm: "1.44%" },
    },
    {
      key: "dir",
      label: "Directional Acc",
      tooltip: "Share of walk-forward test days where predicted direction matched reality.",
      values: { naive: "50.0%", lr: "52.4%", arima: "51.8%", xgb: "54.2%", lstm: "53.1%" },
    },
    {
      key: "window",
      label: "Training Window",
      values: { naive: "1 day", lr: "2 years", arima: "2 years", xgb: "2 years", lstm: "2 years" },
    },
    {
      key: "verdict",
      label: "vs. Baseline",
      values: {
        naive: "Reference",
        lr: "Lower RMSE",
        arima: "Lower RMSE",
        xgb: "Best Walk-Forward",
        lstm: "Optional",
      },
    },
  ],
  "TCS.NS": [
    {
      key: "mae",
      label: "MAE (Return)",
      values: { naive: "0.94%", lr: "0.92%", arima: "0.93%", xgb: "0.89%", lstm: "0.91%" },
    },
    {
      key: "rmse",
      label: "RMSE (Return)",
      values: { naive: "1.28%", lr: "1.26%", arima: "1.27%", xgb: "1.22%", lstm: "1.25%" },
    },
    {
      key: "dir",
      label: "Directional Acc",
      values: { naive: "50.0%", lr: "51.9%", arima: "51.2%", xgb: "53.8%", lstm: "52.4%" },
    },
    {
      key: "window",
      label: "Training Window",
      values: { naive: "1 day", lr: "2 years", arima: "2 years", xgb: "2 years", lstm: "2 years" },
    },
    {
      key: "verdict",
      label: "vs. Baseline",
      values: {
        naive: "Reference",
        lr: "Lower RMSE",
        arima: "Lower RMSE",
        xgb: "Best Walk-Forward",
        lstm: "Optional",
      },
    },
  ],
  NVDA: [
    {
      key: "mae",
      label: "MAE (Return)",
      values: { naive: "2.18%", lr: "2.14%", arima: "2.16%", xgb: "2.09%", lstm: "2.12%" },
    },
    {
      key: "rmse",
      label: "RMSE (Return)",
      values: { naive: "2.94%", lr: "2.89%", arima: "2.92%", xgb: "2.81%", lstm: "2.86%" },
    },
    {
      key: "dir",
      label: "Directional Acc",
      values: { naive: "50.0%", lr: "53.1%", arima: "52.0%", xgb: "55.0%", lstm: "53.7%" },
    },
    {
      key: "window",
      label: "Training Window",
      values: { naive: "1 day", lr: "2 years", arima: "2 years", xgb: "2 years", lstm: "2 years" },
    },
    {
      key: "verdict",
      label: "vs. Baseline",
      values: {
        naive: "Reference",
        lr: "Lower RMSE",
        arima: "Lower RMSE",
        xgb: "Best Walk-Forward",
        lstm: "Optional",
      },
    },
  ],
  AAPL: [
    {
      key: "mae",
      label: "MAE (Return)",
      values: { naive: "1.05%", lr: "1.03%", arima: "1.04%", xgb: "1.01%", lstm: "1.02%" },
    },
    {
      key: "rmse",
      label: "RMSE (Return)",
      values: { naive: "1.42%", lr: "1.40%", arima: "1.41%", xgb: "1.37%", lstm: "1.39%" },
    },
    {
      key: "dir",
      label: "Directional Acc",
      values: { naive: "50.0%", lr: "51.6%", arima: "51.1%", xgb: "53.2%", lstm: "52.0%" },
    },
    {
      key: "window",
      label: "Training Window",
      values: { naive: "1 day", lr: "2 years", arima: "2 years", xgb: "2 years", lstm: "2 years" },
    },
    {
      key: "verdict",
      label: "vs. Baseline",
      values: {
        naive: "Reference",
        lr: "Lower RMSE",
        arima: "Lower RMSE",
        xgb: "Best Walk-Forward",
        lstm: "Optional",
      },
    },
  ],
};

/**
 * Section 7 — MODELS TABLE (Frames 09 & 10):
 * SparkleFrame header + symbol PillTabs + GlassTable (bottom fade, sparkles, "See more").
 */
export function ModelsTableSection() {
  const [symbol, setSymbol] = useState<SymbolKey>("RELIANCE.NS");

  return (
    <section className="relative border-b border-[var(--border-subtle)] px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <SparkleFrame className="text-center">
          <h2 className="hero-glow-text text-3xl font-light tracking-[-0.025em] text-white sm:text-5xl">
            Honest Walk-Forward Benchmarks
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-xs text-[var(--text-muted)] sm:text-sm">
            Every forecasting model is evaluated chronologically with TimeSeriesSplit and compared
            against the Naive Baseline.
          </p>
          <div className="mt-6 flex justify-center">
            <PillTabs
              ariaLabel="Benchmark symbol selector"
              value={symbol}
              onChange={setSymbol}
              options={SYMBOL_TABS}
            />
          </div>
        </SparkleFrame>

        <GlassTable
          columns={MODEL_COLUMNS}
          rows={SAMPLE_BY_SYMBOL[symbol]}
          initialVisibleRows={4}
          rowLabelHeading="Evaluation Metric"
          sampleBadge="Sample data"
        />
      </div>
    </section>
  );
}
