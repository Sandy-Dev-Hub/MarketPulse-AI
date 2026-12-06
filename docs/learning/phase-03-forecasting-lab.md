# Phase 3: AI Prediction Lab — Learning Note

## 1. WHAT Was Built
In Phase 3, we built an honest, leak-free ML forecasting pipeline and UI:
- **Causal Feature Builder (`apps/api/app/ml/features.py`):** Computes lagged returns (`1d`, `2d`, `5d`), SMA/EMA ratios, normalized RSI(14), normalized MACD histogram, 20-day volatility, and 20-day volume ratio using **only** information available at or before time $t$.
- **Walk-Forward Models (`apps/api/app/ml/forecasting.py`):** Evaluates:
  1. **Naive Baseline** (tomorrow = today, 0% return)
  2. **Linear Regression** (`StandardScaler` + `Ridge`)
  3. **ARIMA(1,0,1)** on stationary daily returns (`statsmodels`)
  4. **XGBoost Classifier** (predicts up/down probability, scaled by recent volatility)
  5. **Optional LSTM (Keras)** behind `enable_lstm=True`
  using chronological `TimeSeriesSplit(n_splits=5)`. Persists trained artifacts with `joblib` and metrics in `model_metrics`.
- **API & UI:**
  - `GET /api/forecast` (`apps/api/app/routers/forecast.py`) returns historical closes, derived multi-step forecast with 95% scenario bands, model comparison metrics, and an honest caveat.
  - `apps/web/src/app/forecast/page.tsx`: Recharts `ComposedChart` with historical line, dashed forecast line, shaded uncertainty band, model comparison table, and caveat panel.
- **Tests (`apps/api/tests/test_ml.py`):** Data-leakage test, split-chronology test, metrics sanity test, and `/api/forecast` endpoint test.

---

## 2. WHY Each Technology / Pattern / Library Was Chosen

| Choice | Why we chose it | Alternative rejected & why |
|---|---|---|
| **Predicting returns instead of raw prices** | Daily returns are roughly **stationary** (mean near 0, bounded variance), whereas raw prices trend upward over years and violate ARIMA/regression assumptions. | **Predicting raw `close` directly:** causes tree models (XGBoost) to fail outside the training price range and produces misleadingly high $R^2$. |
| **`TimeSeriesSplit` (walk-forward validation)** | Always trains on the past and tests on the future, matching how real trading works. | **Random `train_test_split` / K-Fold:** leaks future market regimes into training, inflating backtest accuracy. |
| **Mandatory Naive Baseline** | If a complex ML model cannot beat "tomorrow = today", it has learned noise. | **Reporting model metrics in isolation:** hides whether the model is actually useful. |
| **Recharts `ComposedChart`** | Renders combined `Line` + `Area` range (`[lower_band, upper_band]`) cleanly in React. | **Lightweight Charts:** great for candlesticks, less ergonomic for shaded confidence-band areas. |

---

## 3. KEY CONCEPTS Explained from First Principles

### A. Stationarity (Why Returns, Not Prices)
A series is **stationary** if its statistical properties (mean, variance) stay roughly constant over time.
- A stock price going from ₹1,000 to ₹3,000 is **non-stationary**—its mean keeps shifting.
- Daily return $r_t = \frac{P_t - P_{t-1}}{P_{t-1}}$ fluctuates around 0% whether the stock is ₹100 or ₹10,000.

### B. Data Leakage
Data leakage happens when information from $t+1$ sneaks into features at time $t$ (e.g., normalizing with the full dataset's mean/std, backfilling, or centered rolling windows). Our `test_no_future_data_leakage_in_features` proves this cannot happen by multiplying future prices by 5x and asserting past feature rows remain bit-for-bit identical.

### C. Why 50–55% Directional Accuracy Is Normal and Honest
Daily stock returns have a very low signal-to-noise ratio (close to a random walk / Efficient Market Hypothesis). Any student project claiming 85–95% daily directional accuracy almost certainly has **data leakage**. An honest 51–55% directional accuracy—paired with a naive baseline and wide uncertainty bands—demonstrates real scientific rigor.

---

## 4. HOW It Connects to the Rest of the System

```
ohlcv_bars (SQLite/Postgres)
       |
       v
features.py (causal indicators from Phase 1)
       |
       v
forecasting.py (TimeSeriesSplit: Naive, Ridge, ARIMA, XGBoost)
       |
       +---> joblib + model_metrics table
       |
       v
GET /api/forecast ---> /forecast Next.js Page (Recharts + Table + Caveats)
```

---

## 5. COMMON MISTAKES & How This Code Avoids Them
1. **Shuffling time-series data:** `get_walk_forward_splits()` uses `TimeSeriesSplit` and asserts `max(train_idx) < min(test_idx)`.
2. **Fitting `StandardScaler` on the full dataset before splitting:** We wrap `StandardScaler` inside `sklearn.pipeline.Pipeline`, so it fits **only** on `X_train` in every fold.
3. **Showing point predictions without uncertainty:** Every forecast step includes `[lower_band, upper_band]` widening with $\sqrt{\text{step}} \cdot \sigma_{\text{residual}}$.

---

## 6. 5 Viva Questions with Model Answers

1. **Q: Why do we predict next-day return instead of next-day price?**
   **A:** Prices are non-stationary (they trend and change scale), whereas returns are approximately stationary. Models like ARIMA require stationarity, and tree models like XGBoost cannot extrapolate to unseen higher price levels.

2. **Q: Why is `TimeSeriesSplit` used instead of `train_test_split(shuffle=True)`?**
   **A:** Shuffling mixes future days into the training set, allowing the model to "peek" at future volatility and trends (look-ahead leakage). `TimeSeriesSplit` preserves strict chronological order.

3. **Q: What does the Naive Baseline represent, and why include it?**
   **A:** It predicts tomorrow's price equals today's price (0% return). Including it sets an honest minimum bar—if a model has higher RMSE than the naive baseline, it is overfitting noise.

4. **Q: Why is directional accuracy around 50–55% expected here?**
   **A:** Daily financial returns are dominated by noise and unexpected news (random-walk behavior). Claims of >80% daily accuracy in academic demos usually indicate data leakage.

5. **Q: How does `test_no_future_data_leakage_in_features` prove there is no leakage?**
   **A:** It mutates all prices and volumes after a cutoff index $k$ (multiplying them by 5x and 20x) and asserts that every feature row up to $k$ is identical to the unmutated dataset.

---

## 7. 3 Small Exercises
1. **Test leakage on purpose:** In `features.py`, temporarily replace `close.pct_change(1)` with `close.pct_change(-1)` and run `pytest tests/test_ml.py`—watch the leakage test catch it immediately.
2. **Compare symbols:** Open `/forecast` in the browser and compare `RELIANCE.NS` vs `NVDA`—notice how `residual_std` and uncertainty band width differ between stocks.
3. **Check saved artifacts:** Inspect `apps/api/models/` after calling `/api/forecast?symbol=RELIANCE.NS` and verify the `.joblib` file was created.
