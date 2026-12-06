"use client";

import { useEffect, useRef } from "react";
import {
  CandlestickSeries,
  ColorType,
  IChartApi,
  ISeriesApi,
  Time,
  createChart,
} from "lightweight-charts";
import { OHLCVBar } from "@/lib/api";
import { StreamTick } from "@/hooks/useMarketStream";

interface CandlestickChartProps {
  symbol: string;
  bars: OHLCVBar[];
  latestTick?: StreamTick;
  loading?: boolean;
  error?: string | null;
}

function toChartTime(iso: string): Time {
  return iso.slice(0, 10) as Time;
}

export function CandlestickChart({
  symbol,
  bars,
  latestTick,
  loading = false,
  error = null,
}: CandlestickChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const chart = createChart(el, {
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#94a3b8",
      },
      grid: {
        vertLines: { color: "rgba(148, 163, 184, 0.08)" },
        horzLines: { color: "rgba(148, 163, 184, 0.08)" },
      },
      crosshair: {
        vertLine: { color: "rgba(59, 130, 246, 0.4)" },
        horzLine: { color: "rgba(59, 130, 246, 0.4)" },
      },
      rightPriceScale: {
        borderColor: "rgba(148, 163, 184, 0.15)",
      },
      timeScale: {
        borderColor: "rgba(148, 163, 184, 0.15)",
      },
      width: el.clientWidth,
      height: 380,
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#10b981",
      downColor: "#f43f5e",
      borderVisible: false,
      wickUpColor: "#10b981",
      wickDownColor: "#f43f5e",
    });

    chartRef.current = chart;
    seriesRef.current = series;

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          chart.applyOptions({ width: entry.contentRect.width });
        }
      }
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!seriesRef.current || bars.length === 0) return;

    // Deduplicate by YYYY-MM-DD in ascending order for Lightweight Charts
    const seen = new Set<string>();
    const data = [];
    for (const b of bars) {
      const t = b.timestamp.slice(0, 10);
      if (seen.has(t)) continue;
      seen.add(t);
      data.push({
        time: toChartTime(b.timestamp),
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
      });
    }
    seriesRef.current.setData(data);
    chartRef.current?.timeScale().fitContent();
  }, [bars, symbol]);

  useEffect(() => {
    if (!seriesRef.current || !latestTick || latestTick.symbol !== symbol || bars.length === 0) {
      return;
    }
    const lastBar = bars[bars.length - 1];
    const tickDate = latestTick.timestamp.slice(0, 10);
    const lastDate = lastBar.timestamp.slice(0, 10);
    if (tickDate < lastDate) return;

    seriesRef.current.update({
      time: toChartTime(latestTick.timestamp),
      open: tickDate === lastDate ? lastBar.open : latestTick.price,
      high: tickDate === lastDate ? Math.max(lastBar.high, latestTick.price) : latestTick.price,
      low: tickDate === lastDate ? Math.min(lastBar.low, latestTick.price) : latestTick.price,
      close: latestTick.price,
    });
  }, [latestTick, symbol, bars]);

  return (
    <div className="relative h-[380px] w-full">
      <div ref={containerRef} className="h-[380px] w-full" data-testid="candlestick-chart" />
      {error && (
        <div className="absolute inset-0 flex items-center justify-center rounded-lg border border-rose-500/30 bg-rose-950/80 p-6 text-sm text-rose-300">
          {error}
        </div>
      )}
      {!error && loading && bars.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center rounded-lg border border-slate-800 bg-slate-950/80 text-sm text-slate-400">
          Loading chart for {symbol}...
        </div>
      )}
      {!error && !loading && bars.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center rounded-lg border border-slate-800 bg-slate-950/80 text-sm text-slate-400">
          No historical bars available for {symbol}.
        </div>
      )}
    </div>
  );
}
