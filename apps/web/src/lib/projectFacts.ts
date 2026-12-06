export interface ProjectFact {
  id: string;
  value: string;
  suffix?: string;
  label: string;
  detail: string;
}

/**
 * Single source of truth for true MarketPulse AI project facts (Section 2).
 * Never invent users, countries, payouts, or awards.
 */
export const PROJECT_FACTS: ProjectFact[] = [
  {
    id: "modules",
    value: "7",
    suffix: "+",
    label: "Core Modules",
    detail: "Dashboard, Forecast Lab, FinBERT News, Anomaly Radar, Time Machine, Copilot, Portfolio",
  },
  {
    id: "models",
    value: "4",
    suffix: "+1",
    label: "ML Models + Naive Baseline",
    detail: "Linear Regression, ARIMA, XGBoost, optional LSTM benchmarked against Naive",
  },
  {
    id: "modes",
    value: "3",
    suffix: "",
    label: "Data Modes",
    detail: "LIVE (Finnhub WS), DELAYED (yfinance + Redis), REPLAY (PostgreSQL)",
  },
  {
    id: "markets",
    value: "2",
    suffix: "",
    label: "Global Markets",
    detail: "Indian Equities (NSE / BSE) & US Equities (NASDAQ / NYSE)",
  },
];
