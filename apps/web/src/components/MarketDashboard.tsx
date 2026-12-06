"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, Radio, RefreshCw } from "lucide-react";
import { CandlestickChart } from "@/components/CandlestickChart";
import { useMarketStream } from "@/hooks/useMarketStream";
import {
  api,
  DataMode,
  GainersLosersResponse,
  IndicatorsResponse,
  MarketStatusResponse,
  OHLCVBar,
  QuoteResponse,
  SectorPerformanceResponse,
  SymbolMeta,
} from "@/lib/api";

const TIMEFRAMES: { label: string; days: number }[] = [
  { label: "1D", days: 5 },
  { label: "1W", days: 10 },
  { label: "1M", days: 30 },
  { label: "3M", days: 90 },
  { label: "1Y", days: 365 },
  { label: "ALL", days: 1095 },
];

const INDEX_CARDS: { label: string; symbol: string }[] = [
  { label: "NIFTY 50", symbol: "^NSEI" },
  { label: "SENSEX", symbol: "^BSESN" },
  { label: "NASDAQ", symbol: "^IXIC" },
  { label: "S&P 500", symbol: "^GSPC" },
];

const DEFAULT_WATCHLIST = [
  "RELIANCE.NS",
  "TCS.NS",
  "HDFCBANK.NS",
  "INFY.NS",
  "AAPL",
  "MSFT",
  "NVDA",
  "TSLA",
];

function formatPrice(val: number | null | undefined, symbol: string): string {
  if (val == null || Number.isNaN(val)) return "—";
  // Indices are quoted in points with no currency symbol; stocks show ₹ or $.
  if (symbol.startsWith("^")) {
    return val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  const prefix = symbol.endsWith(".NS") || symbol.endsWith(".BO") ? "₹" : "$";
  return `${prefix}${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function MarketDashboard() {
  const [mode, setMode] = useState<DataMode>("REPLAY");
  const [selectedSymbol, setSelectedSymbol] = useState<string>("RELIANCE.NS");
  const [timeframeDays, setTimeframeDays] = useState<number>(365);
  const [marketFilter, setMarketFilter] = useState<"ALL" | "NSE" | "US">("ALL");

  const [symbols, setSymbols] = useState<SymbolMeta[]>([]);
  const [bars, setBars] = useState<OHLCVBar[]>([]);
  const [indicators, setIndicators] = useState<IndicatorsResponse | null>(null);
  const [movers, setMovers] = useState<GainersLosersResponse | null>(null);
  const [sectors, setSectors] = useState<SectorPerformanceResponse | null>(null);
  const [marketStatus, setMarketStatus] = useState<MarketStatusResponse | null>(null);
  const [indexQuotes, setIndexQuotes] = useState<Record<string, QuoteResponse | null>>({});

  const [chartLoading, setChartLoading] = useState<boolean>(true);
  const [chartError, setChartError] = useState<string | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const watchlistSymbols = useMemo(() => {
    const nonIndex = symbols.filter((s) => s.sector !== "Index").map((s) => s.symbol);
    return nonIndex.length > 0 ? nonIndex : DEFAULT_WATCHLIST;
  }, [symbols]);

  const streamSymbols = useMemo(
    () => Array.from(new Set([...watchlistSymbols, selectedSymbol, "^NSEI", "^GSPC"])),
    [watchlistSymbols, selectedSymbol]
  );

  const { ticks, status: wsStatus, lastTimestamp, streamMode } = useMarketStream(streamSymbols, 15);

  const loadOverview = useCallback(async () => {
    try {
      setGlobalError(null);
      const [modeRes, symRes, moversRes, secRes, statusRes] = await Promise.all([
        api.getMode(),
        api.getSymbols(),
        api.getGainersLosers(marketFilter, 5),
        api.getSectorPerformance(marketFilter),
        api.getMarketStatus(),
      ]);
      setMode(modeRes.mode);
      setSymbols(symRes.symbols);
      setMovers(moversRes);
      setSectors(secRes);
      setMarketStatus(statusRes);

      const idxResults = await Promise.allSettled(
        INDEX_CARDS.map(async (c) => ({ symbol: c.symbol, quote: await api.getQuote(c.symbol, modeRes.mode) }))
      );
      const nextIdx: Record<string, QuoteResponse | null> = {};
      for (const r of idxResults) {
        if (r.status === "fulfilled") {
          nextIdx[r.value.symbol] = r.value.quote;
        }
      }
      setIndexQuotes(nextIdx);
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Failed to load market overview");
    }
  }, [marketFilter]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    let cancelled = false;
    async function loadSymbolData() {
      setChartLoading(true);
      setChartError(null);
      try {
        const [hist, ind] = await Promise.all([
          api.getHistory(selectedSymbol, timeframeDays, mode),
          api.getIndicators(selectedSymbol, Math.max(timeframeDays, 90), mode),
        ]);
        if (!cancelled) {
          setBars(hist.bars);
          setIndicators(ind);
        }
      } catch (err) {
        if (!cancelled) {
          setChartError(err instanceof Error ? err.message : "Failed to load symbol data");
        }
      } finally {
        if (!cancelled) setChartLoading(false);
      }
    }
    void loadSymbolData();
    return () => {
      cancelled = true;
    };
  }, [selectedSymbol, timeframeDays, mode]);

  const handleModeChange = async (nextMode: DataMode) => {
    try {
      const res = await api.setMode(nextMode);
      setMode(res.mode);
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Failed to switch mode");
    }
  };

  const liveTick = ticks[selectedSymbol];
  const latestClose = liveTick?.price ?? (bars.length > 0 ? bars[bars.length - 1].close : null);
  const rawAsOf = lastTimestamp ?? (bars.length > 0 ? bars[bars.length - 1].timestamp : null);
  const asOfLabel = rawAsOf ? `${rawAsOf.slice(0, 19).replace("T", " ")} UTC` : "Loading...";

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            MarketPulse <span className="text-emerald-400">AI</span>
          </h1>
          <p className="text-xs text-slate-400">Beyond Numbers. Into Intelligence.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Market Status Badges */}
          {marketStatus && (
            <div className="flex items-center gap-2">
              {(["NSE", "NYSE"] as const).map((ex) => {
                const st = marketStatus.markets[ex];
                return (
                  <span
                    key={ex}
                    title={`${st.reason} (${st.session_hours})`}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                      st.is_open
                        ? "border-emerald-500/40 bg-emerald-950/40 text-emerald-300"
                        : "border-slate-700 bg-slate-900/80 text-slate-400"
                    }`}
                  >
                    {ex}: {st.status}
                  </span>
                );
              })}
            </div>
          )}

          {/* Mode Switcher */}
          <div className="flex rounded-full border border-slate-700/80 bg-slate-900/80 p-0.5 text-xs">
            {(["REPLAY", "DELAYED", "LIVE"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => void handleModeChange(m)}
                className={`rounded-full px-2.5 py-1 font-medium transition ${
                  mode === m
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Persistent Data-as-of + Mode Badge */}
          <div
            data-testid="data-mode-badge"
            className="flex items-center gap-2 rounded-full border border-blue-500/30 bg-slate-900/80 px-3 py-1 text-xs text-slate-300"
          >
            <Radio
              className={`h-3.5 w-3.5 ${
                wsStatus === "connected" ? "text-emerald-400 animate-pulse" : "text-amber-400"
              }`}
            />
            <span>
              Data as of {asOfLabel} | Mode:{" "}
              <strong className="text-blue-400">{streamMode ?? mode}</strong>
            </span>
          </div>
        </div>
      </header>

      {globalError && (
        <div className="mt-4 flex items-center justify-between rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-200">
          <span>{globalError}</span>
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="inline-flex items-center gap-1 rounded bg-rose-900/60 px-2.5 py-1 hover:bg-rose-800/60"
          >
            <RefreshCw className="h-3 w-3" /> Retry
          </button>
        </div>
      )}

      {/* Index Cards */}
      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {INDEX_CARDS.map((idx) => {
          const tick = ticks[idx.symbol];
          const q = indexQuotes[idx.symbol];
          const price = tick?.price ?? q?.price ?? null;
          return (
            <button
              key={idx.symbol}
              type="button"
              onClick={() => setSelectedSymbol(idx.symbol)}
              className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-4 text-left backdrop-blur transition hover:border-blue-500/40"
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{idx.label}</span>
                <span className="font-mono text-[11px]">{idx.symbol}</span>
              </div>
              <div className="mt-2 text-lg font-semibold text-white" data-testid={`index-price-${idx.symbol}`}>
                {formatPrice(price, idx.symbol)}
              </div>
            </button>
          );
        })}
      </section>

      {/* Main Content Grid */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chart + Indicators (8 cols) */}
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-5 backdrop-blur">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-semibold text-white">{selectedSymbol}</h2>
                  <span
                    className="rounded bg-slate-800 px-2 py-0.5 font-mono text-sm font-semibold text-emerald-400"
                    data-testid="selected-price"
                  >
                    {formatPrice(latestClose, selectedSymbol)}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {symbols.find((s) => s.symbol === selectedSymbol)?.name ?? "Selected Instrument"}
                </p>
              </div>

              {/* Timeframe Buttons */}
              <div className="flex gap-1 rounded-lg border border-slate-800 bg-slate-950/60 p-1">
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf.label}
                    type="button"
                    onClick={() => setTimeframeDays(tf.days)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      timeframeDays === tf.days
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
            </div>

            <CandlestickChart
              symbol={selectedSymbol}
              bars={bars}
              latestTick={liveTick}
              loading={chartLoading}
              error={chartError}
            />

            {/* Technical Indicators Strip */}
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-4 sm:grid-cols-5">
              {[
                { label: "RSI (14)", val: indicators?.latest.rsi_14?.toFixed(2) ?? "—" },
                { label: "SMA (20)", val: indicators?.latest.sma_20?.toFixed(2) ?? "—" },
                { label: "MACD", val: indicators?.latest.macd?.toFixed(2) ?? "—" },
                {
                  label: "Ann. Vol",
                  val:
                    indicators?.latest.volatility_20 != null
                      ? `${(indicators.latest.volatility_20 * 100).toFixed(1)}%`
                      : "—",
                },
                { label: "Vol Ratio", val: indicators?.latest.volume_ratio_20?.toFixed(2) ?? "—" },
              ].map((item) => (
                <div key={item.label} className="rounded-lg bg-slate-950/50 px-3 py-2">
                  <div className="text-[11px] text-slate-400">{item.label}</div>
                  <div className="mt-0.5 font-mono text-sm font-medium text-slate-100">{item.val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Sector Heatmap */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-5 backdrop-blur">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Activity className="h-4 w-4 text-blue-400" /> Sector Heatmap
              </h3>
              <div className="flex gap-1 text-xs">
                {(["ALL", "NSE", "US"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMarketFilter(m)}
                    className={`rounded px-2 py-0.5 ${
                      marketFilter === m
                        ? "bg-blue-500/20 text-blue-300"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {!sectors || sectors.sectors.length === 0 ? (
              <p className="text-xs text-slate-400">No sector data available.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {sectors.sectors.map((sec) => {
                  const pos = sec.avg_change_pct >= 0;
                  return (
                    <div
                      key={sec.sector}
                      className={`rounded-lg border p-3 ${
                        pos
                          ? "border-emerald-500/30 bg-emerald-950/30"
                          : "border-rose-500/30 bg-rose-950/30"
                      }`}
                    >
                      <div className="truncate text-xs font-medium text-slate-200">{sec.sector}</div>
                      <div
                        className={`mt-1 font-mono text-sm font-semibold ${
                          pos ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {pos ? "+" : ""}
                        {sec.avg_change_pct.toFixed(2)}%
                      </div>
                      <div className="text-[11px] text-slate-400">{sec.symbol_count} stocks</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Watchlist + Gainers/Losers (4 cols) */}
        <div className="space-y-4 lg:col-span-4">
          {/* Watchlist */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-5 backdrop-blur">
            <h3 className="mb-3 text-sm font-semibold text-white">Watchlist (Live Stream)</h3>
            <div className="divide-y divide-slate-800/70">
              {watchlistSymbols.map((sym) => {
                const tick = ticks[sym];
                const isSelected = sym === selectedSymbol;
                return (
                  <button
                    key={sym}
                    type="button"
                    data-testid={`watchlist-item-${sym}`}
                    onClick={() => setSelectedSymbol(sym)}
                    className={`flex w-full items-center justify-between py-2.5 text-left transition ${
                      isSelected ? "text-emerald-300" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold">{sym}</div>
                      <div className="text-[11px] text-slate-500">
                        {symbols.find((s) => s.symbol === sym)?.exchange ?? "—"}
                      </div>
                    </div>
                    <div
                      className="font-mono text-xs font-medium"
                      data-testid={`watchlist-price-${sym}`}
                    >
                      {tick ? formatPrice(tick.price, sym) : "Waiting..."}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gainers & Losers */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-5 backdrop-blur">
            <h3 className="mb-3 text-sm font-semibold text-white">Top Gainers &amp; Losers</h3>
            {!movers ? (
              <p className="text-xs text-slate-400">Loading movers...</p>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-emerald-400">
                    Gainers
                  </div>
                  <div className="space-y-1.5">
                    {movers.gainers.map((g) => (
                      <button
                        key={g.symbol}
                        type="button"
                        onClick={() => setSelectedSymbol(g.symbol)}
                        className="flex w-full items-center justify-between rounded bg-slate-950/50 px-2.5 py-1.5 text-xs hover:bg-slate-800/60"
                      >
                        <span className="font-medium text-slate-200">{g.symbol}</span>
                        <span className="inline-flex items-center gap-0.5 font-mono text-emerald-400">
                          <ArrowUpRight className="h-3.5 w-3.5" />+{g.change_pct.toFixed(2)}%
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-rose-400">
                    Losers
                  </div>
                  <div className="space-y-1.5">
                    {movers.losers.map((l) => (
                      <button
                        key={l.symbol}
                        type="button"
                        onClick={() => setSelectedSymbol(l.symbol)}
                        className="flex w-full items-center justify-between rounded bg-slate-950/50 px-2.5 py-1.5 text-xs hover:bg-slate-800/60"
                      >
                        <span className="font-medium text-slate-200">{l.symbol}</span>
                        <span className="inline-flex items-center gap-0.5 font-mono text-rose-400">
                          <ArrowDownRight className="h-3.5 w-3.5" />
                          {l.change_pct.toFixed(2)}%
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
