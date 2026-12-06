export type DataMode = "LIVE" | "DELAYED" | "REPLAY";

export interface OHLCVBar {
  symbol: string;
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  mode: DataMode;
}

export interface HistoryResponse {
  symbol: string;
  interval: string;
  mode: DataMode;
  as_of: string;
  count: number;
  bars: OHLCVBar[];
}

export interface QuoteResponse {
  symbol: string;
  price: number;
  volume: number;
  as_of: string;
  mode: DataMode;
}

export interface IndicatorsResponse {
  symbol: string;
  mode: DataMode;
  as_of: string;
  latest: {
    sma_20: number | null;
    sma_50: number | null;
    ema_12: number | null;
    ema_26: number | null;
    rsi_14: number | null;
    macd: number | null;
    macd_signal: number | null;
    macd_hist: number | null;
    volatility_20: number | null;
    volume_ratio_20: number | null;
    bb_upper: number | null;
    bb_middle: number | null;
    bb_lower: number | null;
  };
}

export interface MoverItem {
  symbol: string;
  name: string;
  exchange: string;
  sector: string | null;
  price: number;
  change_pct: number;
  as_of: string;
}

export interface GainersLosersResponse {
  market: string;
  mode: DataMode;
  as_of: string;
  gainers: MoverItem[];
  losers: MoverItem[];
}

export interface SectorItem {
  sector: string;
  avg_change_pct: number;
  symbol_count: number;
}

export interface SectorPerformanceResponse {
  market: string;
  mode: DataMode;
  as_of: string;
  sectors: SectorItem[];
}

export interface ExchangeStatus {
  exchange: string;
  timezone: string;
  is_open: boolean;
  status: "OPEN" | "CLOSED";
  reason: string;
  local_time: string;
  session_hours: string;
}

export interface MarketStatusResponse {
  as_of: string;
  markets: {
    NSE: ExchangeStatus;
    NYSE: ExchangeStatus;
  };
}

export interface SymbolMeta {
  symbol: string;
  name: string;
  exchange: string;
  sector: string | null;
  currency: string;
}

export interface ForecastModelMetric {
  name: string;
  mae: number;
  rmse: number;
  directional_accuracy: number;
  is_baseline: boolean;
  beats_baseline_rmse: boolean;
  beats_baseline_dir: boolean;
  folds: number;
}

export interface ForecastPoint {
  step: number;
  timestamp: string;
  predicted_return: number;
  predicted_price: number;
  lower_band: number;
  upper_band: number;
}

export interface ForecastResponse {
  symbol: string;
  mode: DataMode;
  as_of: string;
  horizon: number;
  selected_model: string;
  residual_std: number;
  models: ForecastModelMetric[];
  historical: { timestamp: string; close: number }[];
  forecast: ForecastPoint[];
  caveat: string;
}

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const WS_BASE =
  process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8000";

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${await res.text()}`);
  }
  return (await res.json()) as T;
}

export const api = {
  getMode: () => fetchJson<{ mode: DataMode; as_of: string }>("/api/mode"),
  setMode: (mode: DataMode) =>
    fetchJson<{ mode: DataMode; as_of: string }>("/api/mode", {
      method: "POST",
      body: JSON.stringify({ mode }),
    }),
  getSymbols: () =>
    fetchJson<{ symbols: SymbolMeta[]; as_of: string }>("/api/symbols"),
  getHistory: (symbol: string, days = 365, mode: DataMode = "REPLAY") =>
    fetchJson<HistoryResponse>(
      `/api/history?symbol=${encodeURIComponent(symbol)}&interval=1d&days=${days}&mode=${mode}`
    ),
  getQuote: (symbol: string, mode: DataMode = "REPLAY") =>
    fetchJson<QuoteResponse>(
      `/api/quote?symbol=${encodeURIComponent(symbol)}&mode=${mode}`
    ),
  getIndicators: (symbol: string, days = 180, mode: DataMode = "REPLAY") =>
    fetchJson<IndicatorsResponse>(
      `/api/indicators?symbol=${encodeURIComponent(symbol)}&days=${days}&mode=${mode}`
    ),
  getGainersLosers: (market = "ALL", limit = 5) =>
    fetchJson<GainersLosersResponse>(
      `/api/gainers-losers?market=${market}&limit=${limit}`
    ),
  getSectorPerformance: (market = "ALL") =>
    fetchJson<SectorPerformanceResponse>(
      `/api/sector-performance?market=${market}`
    ),
  getMarketStatus: () =>
    fetchJson<MarketStatusResponse>("/api/market-status"),
  getForecast: (symbol: string, horizon = 5, mode: DataMode = "REPLAY") =>
    fetchJson<ForecastResponse>(
      `/api/forecast?symbol=${encodeURIComponent(symbol)}&horizon=${horizon}&mode=${mode}`
    ),
};
