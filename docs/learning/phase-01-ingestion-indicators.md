# Phase 1: Ingestion, Indicators, and REST API — Learning Note

## 1. WHAT Was Built
In Phase 1, we turned raw seeded bars into clean, validated, timezone-normalized market data and exposed technical indicators and market summary endpoints:
- **Ingestion Pipeline (`apps/api/app/ingestion/pipeline.py`):** Validates OHLCV bars (rejects non-positive prices, `high < low`, negative volume), deduplicates timestamps, sorts chronologically, forward-fills missing prices without backfilling from the future, normalizes exchange timezones (`Asia/Kolkata` for NSE, `America/New_York` for US) to canonical UTC, and upserts to storage.
- **Technical Indicators (`apps/api/app/analytics/indicators.py`):** Pure `pandas` functions for `sma`, `ema`, `rsi` (14-period Wilder smoothing), `macd` (12, 26, 9), `rolling_volatility` (annualized), `volume_ratio` (vs. 20-day average), and `bollinger_bands` (20-day ± 2σ).
- **Market Status (`apps/api/app/analytics/market_status.py`):** Checks NSE (`09:15–15:30 IST`) and NYSE (`09:30–16:00 ET`) session hours, weekends, and fixed exchange holidays.
- **Redis Caching (`apps/api/app/cache.py`):** `CacheClient` with TTLs (`60s` quotes, `300s` indicators/rankings, `30s` market status) and silent fallback when Redis is offline.
- **REST Endpoints (`apps/api/app/routers/market.py`):** `/api/quote`, `/api/indicators`, `/api/gainers-losers`, `/api/sector-performance`, `/api/market-status`.
- **Tests & EDA:** Hand-computed unit tests (`tests/test_indicators.py`, `tests/test_ingestion.py`), endpoint tests (`tests/test_api.py`), and `notebooks/eda.ipynb`.

---

## 2. WHY Each Technology / Pattern / Library Was Chosen

| Choice | Why we chose it | Alternative rejected & why |
|---|---|---|
| **Pure `pandas` functions for indicators** | Easy to read, vectorised, zero extra C-extension build issues on Windows/Python 3.14, and trivial to unit-test against hand-computed values. | **TA-Lib:** requires compiling native C libraries on Windows and hides the math you need to explain in a viva. |
| **Forward-fill only (`ffill`), never backfill (`bfill`)** | Backfilling copies tomorrow's known price into today's missing bar, causing **look-ahead data leakage** in ML models. | **Linear interpolation or `bfill`:** both peek into future timestamps. |
| **Redis TTL-based caching (`CacheClient`)** | Prevents hammering `yfinance` or recomputing indicators on every page refresh, while degrading gracefully if Redis is unavailable. | **In-memory Python dict:** does not share state across multiple API workers and lacks automatic TTL expiration. |

---

## 3. KEY CONCEPTS Explained in Plain Language

### A. SMA vs. EMA
- **SMA (Simple Moving Average):** Equal weight to the last $N$ closes. For 3 days `[10, 20, 30]`, SMA is `(10 + 20 + 30) / 3 = 20`. It is smooth, but reacts slowly to sudden price jumps.
- **EMA (Exponential Moving Average):** Gives *more* weight to recent prices using smoothing factor $\alpha = \frac{2}{N+1}$:
  $$\text{EMA}_t = \alpha \cdot \text{Close}_t + (1 - \alpha) \cdot \text{EMA}_{t-1}$$
  Because recent days have higher weight, EMA reacts faster to trend changes than SMA.

### B. RSI (Relative Strength Index, 14-day)
RSI measures momentum on a **0 to 100** scale by comparing average recent gains vs. average recent losses (using Wilder's smoothing, $\alpha = 1/14$):
$$\text{RS} = \frac{\text{Avg Gain}}{\text{Avg Loss}}, \qquad \text{RSI} = 100 - \frac{100}{1 + \text{RS}}$$
- Above **70**: price has risen strongly (often called "overbought", though strong trends can stay >70).
- Below **30**: price has fallen strongly ("oversold").

### C. MACD (12, 26, 9)
MACD tracks trend momentum using two EMAs:
- **MACD Line** = $\text{EMA}_{12} - \text{EMA}_{26}$ (positive when short-term trend is above long-term trend).
- **Signal Line** = $\text{EMA}_9(\text{MACD Line})$.
- **Histogram** = $\text{MACD Line} - \text{Signal Line}$ (shows whether momentum is accelerating or fading).

### D. Caching Strategy (TTLs)
Different endpoints change at different speeds:
- `market-status` (`30s` TTL): cheap to compute, but transitions at exact open/close minutes.
- `quote` (`60s` TTL): balances freshness with rate-limit protection on `yfinance`.
- `indicators`, `gainers-losers`, `sector-performance` (`300s` TTL): daily-bar math doesn't change every second, so 5-minute caching keeps the dashboard snappy.

---

## 4. HOW It Connects to the Rest of the System

```
MarketDataProvider ---> Ingestion (clean, ffill, UTC) ---> SQLite / Postgres
                                                                 |
                                                                 v
Next.js UI <--- FastAPI (/api/quote, /api/indicators...) <--- Analytics + Redis Cache
```

In Phase 3, the ML feature builder will reuse `app/analytics/indicators.py` directly so training and live inference compute identical features.

---

## 5. COMMON MISTAKES & How This Code Avoids Them
1. **Using `bfill()` or centered rolling windows:** Both leak future prices into the past. Our pipeline uses `ffill()` only, and all rolling indicators look strictly backward.
2. **Returning Python `NaN` in JSON:** Standard `json.dumps` fails or produces invalid JSON on `NaN`. `_clean_float()` converts `NaN`/`Inf` to `None` (`null` in JSON).
3. **Hard-failing when Redis is down:** `CacheClient.from_settings()` catches connection errors and becomes a clean no-op instead of crashing the API.

---

## 6. 5 Viva Questions with Model Answers

1. **Q: Why is `bfill()` forbidden when cleaning financial time series?**
   **A:** Backfilling fills a missing value at time $t$ using a price from $t+1$. Any ML model trained on that data would have future information at time $t$ (look-ahead leakage), inflating backtest accuracy artificially.

2. **Q: Why does EMA react faster to price changes than SMA?**
   **A:** SMA weights all $N$ observations equally ($1/N$), whereas EMA applies exponentially decaying weights with $\alpha = 2/(N+1)$ on the newest observation, making it more sensitive to recent moves.

3. **Q: What does a `volume_ratio` of 2.5 mean?**
   **A:** Today's trading volume is 2.5 times its 20-day moving average, indicating unusual market participation—useful later for Anomaly Radar.

4. **Q: Why do we annualize 20-day rolling volatility by multiplying by $\sqrt{252}$?**
   **A:** There are ~252 trading days in a year. Under i.i.d. return assumptions, variance scales linearly with time $T$, so standard deviation scales with $\sqrt{T}$.

5. **Q: What happens to `/api/indicators` if Redis is stopped?**
   **A:** `CacheClient` catches the connection failure, treats it as a cache miss, computes the indicators from stored bars, and returns the response normally.

---

## 7. 3 Small Exercises
1. **Break an indicator test:** Change `alpha=1.0 / window` in `rsi()` to `span=window` and run `pytest tests/test_indicators.py`—see how Wilder's smoothing differs from standard EMA.
2. **Test market status:** Call `get_market_status()` in Python with a timestamp on a Saturday and on August 15 at 11:00 IST, and verify the `reason` field.
3. **Run the EDA notebook:** Open `notebooks/eda.ipynb` and inspect which pair of seeded stocks has the highest daily return correlation.
