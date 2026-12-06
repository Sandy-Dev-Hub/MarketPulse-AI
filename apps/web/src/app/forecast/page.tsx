"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, BrainCircuit, CheckCircle2 } from "lucide-react";
import { api, ForecastResponse, SymbolMeta } from "@/lib/api";

const FALLBACK_SYMBOLS = ["RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "AAPL", "MSFT", "NVDA"];

export default function ForecastPage() {
  const [symbols, setSymbols] = useState<SymbolMeta[]>([]);
  const [selectedSymbol, setSelectedSymbol] = useState("RELIANCE.NS");
  const [horizon, setHorizon] = useState(5);
  const [data, setData] = useState<ForecastResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getSymbols()
      .then((res) => setSymbols(res.symbols))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .getForecast(selectedSymbol, horizon, "REPLAY")
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to run forecast");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSymbol, horizon]);

  const chartData = useMemo(() => {
    if (!data) return [];
    const hist = data.historical.map((h) => ({
      date: h.timestamp.slice(0, 10),
      historical: h.close,
      forecast: null as number | null,
      band: null as [number, number] | null,
    }));

    if (hist.length > 0 && data.forecast.length > 0) {
      const lastHist = hist[hist.length - 1];
      lastHist.forecast = lastHist.historical;
      lastHist.band = [lastHist.historical!, lastHist.historical!];
    }

    const fc = data.forecast.map((f) => ({
      date: f.timestamp.slice(0, 10),
      historical: null as number | null,
      forecast: f.predicted_price,
      band: [f.lower_band, f.upper_band] as [number, number],
    }));

    return [...hist, ...fc];
  }, [data]);

  const symbolOptions = symbols.length > 0 ? symbols.map((s) => s.symbol) : FALLBACK_SYMBOLS;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold text-white">
            <BrainCircuit className="h-6 w-6 text-blue-400" /> AI Prediction Lab
          </h1>
          <p className="text-xs text-slate-400">
            Walk-forward TimeSeriesSplit evaluation on stationary daily returns with naive baseline comparison.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedSymbol}
            onChange={(e) => setSelectedSymbol(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
          >
            {symbolOptions.map((sym) => (
              <option key={sym} value={sym}>
                {sym}
              </option>
            ))}
          </select>

          <div className="flex rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-xs">
            {[3, 5, 10].map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHorizon(h)}
                className={`rounded-md px-2.5 py-1 font-medium ${
                  horizon === h ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {h}D
              </button>
            ))}
          </div>

          {data && (
            <div className="rounded-full border border-blue-500/30 bg-slate-900/80 px-3 py-1 text-xs text-slate-300">
              Data as of {data.as_of.slice(0, 10)} | Mode: <strong className="text-blue-400">{data.mode}</strong>
            </div>
          )}
        </div>
      </header>

      {error && (
        <div className="mt-6 rounded-xl border border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      {loading && (
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900/50 p-12 text-center text-sm text-slate-400">
          Running walk-forward validation for {selectedSymbol}...
        </div>
      )}

      {!loading && data && (
        <div className="mt-6 space-y-6">
          {/* Forecast Chart with Uncertainty Band */}
          <section className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-5 backdrop-blur">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-white">
                  {data.symbol} — {data.horizon}-Day Scenario Band
                </h2>
                <p className="text-xs text-slate-400">
                  Selected model (lowest walk-forward RMSE):{" "}
                  <span className="font-semibold text-emerald-400">{data.selected_model}</span>
                </p>
              </div>
              <div className="text-xs text-slate-400">
                Residual σ: <span className="font-mono text-slate-200">{(data.residual_std * 100).toFixed(2)}%</span>
              </div>
            </div>

            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis dataKey="date" tick={{ fill: "#94a3b8", fontSize: 11 }} minTickGap={24} />
                  <YAxis
                    domain={["auto", "auto"]}
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    width={65}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#334155",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="band"
                    stroke="none"
                    fill="#3b82f6"
                    fillOpacity={0.2}
                    name="95% Scenario Band"
                  />
                  <Line
                    type="monotone"
                    dataKey="historical"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={false}
                    name="Historical Close"
                  />
                  <Line
                    type="monotone"
                    dataKey="forecast"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    dot={{ r: 3 }}
                    name="Derived Forecast"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Model Comparison Table */}
          <section className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-5 backdrop-blur">
            <h2 className="mb-3 text-base font-semibold text-white">
              Walk-Forward Model Comparison ({data.models[0]?.folds ?? 5}-Fold TimeSeriesSplit)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2.5 pr-4">Model</th>
                    <th className="py-2.5 pr-4">MAE (Return)</th>
                    <th className="py-2.5 pr-4">RMSE (Return)</th>
                    <th className="py-2.5 pr-4">Directional Accuracy</th>
                    <th className="py-2.5">vs. Naive Baseline</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {data.models.map((m) => (
                    <tr key={m.name} className="text-slate-200">
                      <td className="py-2.5 pr-4 font-medium">
                        {m.name}
                        {m.name === data.selected_model && (
                          <span className="ml-2 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                            ACTIVE
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pr-4 font-mono">{(m.mae * 100).toFixed(3)}%</td>
                      <td className="py-2.5 pr-4 font-mono">{(m.rmse * 100).toFixed(3)}%</td>
                      <td className="py-2.5 pr-4 font-mono">{(m.directional_accuracy * 100).toFixed(1)}%</td>
                      <td className="py-2.5">
                        {m.is_baseline ? (
                          <span className="text-slate-400">Reference Baseline</span>
                        ) : m.beats_baseline_rmse ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Lower RMSE
                          </span>
                        ) : (
                          <span className="text-amber-400">Did not beat RMSE</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Caveat Panel */}
          <section className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 text-xs text-amber-200">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <div className="font-semibold">Honest ML Caveats</div>
                <p className="mt-1 text-amber-100/90">{data.caveat}</p>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
