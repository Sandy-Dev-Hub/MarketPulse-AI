# Phase 0: Foundation — Learning Note

## 1. WHAT Was Built
We set up the **MarketPulse AI** monorepo and built the data-provider foundation:
- **Monorepo layout:** `apps/web` (Next.js + TypeScript + Tailwind), `apps/api` (FastAPI + Python), `packages/` (reserved for shared packages), `docs/learning/`, `docker-compose.yml`, `.env.example`, and GitHub Actions CI (`.github/workflows/ci.yml`).
- **Provider abstraction (`apps/api/app/providers/`):**
  - `base.py`: `MarketDataProvider` abstract base class, `Tick`, `OHLCVBar`, `DataMode` (`LIVE`, `DELAYED`, `REPLAY`), and `ensure_utc()`.
  - `replay.py`: `ReplayProvider` that streams stored historical bars in chronological order with `set_speed()`, `pause()`, `resume()`, and `seek()`.
  - `yfinance_provider.py`: `DelayedProvider` using `yfinance` + Redis caching, with graceful fallback to stored bars if the API or Redis is unavailable.
  - `finnhub_provider.py`: `LiveProvider` stub (to be implemented in Phase 2).
- **Database schema & local storage:**
  - `apps/api/migrations/001_initial_schema.sql`: PostgreSQL + `pgvector` schema for `symbols`, `ohlcv_bars` (indexed on `(symbol, ts DESC)`), `news`, `sentiment`, `anomalies`, `portfolios`, `positions`, and `trades`.
  - `apps/api/app/db.py`: SQLite fallback (`data/marketpulse.db`) so local development and tests work even when Docker/Postgres is not running.
- **API & Seed:** `GET /health`, `GET /api/history`, and `apps/api/scripts/seed.py` (downloads 2 years of daily bars for 15 NSE + US symbols and indices).
- **Tests:** `pytest` contract test (every active provider returns timezone-aware UTC `Tick` objects), `ReplayProvider` ordering/seek/pause tests, and FastAPI endpoint tests.

---

## 2. WHY Each Technology / Pattern / Library Was Chosen

| Choice | Why we chose it | Alternative rejected & why |
|---|---|---|
| **Strategy / Adapter Pattern (`MarketDataProvider`)** | Decouples charts, ML, anomalies, and the Copilot from *where* prices come from. Switching `LIVE` ↔ `DELAYED` ↔ `REPLAY` requires zero changes to consumers. | **Direct `yfinance` calls inside routes/ML:** couples the entire app to an unofficial scraper that breaks or rate-limits during demos. |
| **FastAPI + Pydantic v2** | Async-native (needed for WebSockets and streaming), automatic OpenAPI docs, and strict runtime validation (e.g., rejecting naive timestamps). | **Flask:** synchronous by default, requires extra extensions for WebSockets and request/response validation. |
| **PostgreSQL + `pgvector`** | One database handles relational time-series bars, portfolio tables, *and* vector embeddings for news RAG in Phase 6. | **Separate vector DB (e.g., Pinecone/Chroma):** adds another service to host, sync, and secure. |
| **Local SQLite fallback (`app/db.py`)** | Allows running `seed.py`, `ReplayProvider`, and `pytest` immediately on any laptop without requiring Docker or cloud credentials. | **Requiring Postgres for every unit test:** slows down CI and blocks local dev if Docker isn't installed. |
| **Next.js (App Router) + TypeScript strict** | Strong typing catches API contract mismatches at compile time; App Router pairs cleanly with Tailwind + `shadcn/ui`. | **Plain React SPA (Vite):** requires manual routing/SSR setup later if needed. |

---

## 3. KEY CONCEPTS Explained from First Principles

### A. The Strategy / Adapter Pattern
Think of a power outlet. Your laptop charger doesn't care whether electricity comes from solar, hydro, or a battery—it only expects a standard plug.
In MarketPulse AI, `MarketDataProvider` is the standard plug:
```python
async def show_latest_price(provider: MarketDataProvider, symbol: str) -> None:
    tick = await provider.get_quote(symbol)
    print(f"{tick.symbol}: {tick.price} ({tick.mode.value}) at {tick.timestamp}")
```
Whether `provider` is `ReplayProvider`, `DelayedProvider`, or `LiveProvider`, `show_latest_price` works identically.

### B. Timezone-Aware UTC Timestamps
NSE trades in **IST (UTC+05:30)** and NYSE trades in **ET (UTC-05:00 / -04:00)**. If you store "09:30" without a timezone (a *naive* `datetime`), you cannot compare an Indian bar with a US bar or sort them accurately.
Our `ensure_utc()` helper rejects naive datetimes and converts all timestamps to **UTC**:
```python
# Naive datetime -> raises ValueError("Timestamp must be timezone-aware")
# Aware datetime (IST) -> converted to UTC (+00:00)
```

### C. Composite Database Index `(symbol, ts DESC)`
Without an index, querying 1 year of `RELIANCE.NS` bars scans every row in `ohlcv_bars`. Adding:
```sql
CREATE INDEX idx_ohlcv_bars_symbol_ts ON ohlcv_bars (symbol, ts DESC);
```
lets PostgreSQL jump directly to `RELIANCE.NS` and read the most recent timestamps in $O(\log N)$ time.

---

## 4. HOW It Connects to the Rest of the System

```
[ LiveProvider (stub) ]  \
[ DelayedProvider (yf) ]  +--> MarketDataProvider --> FastAPI (/api/history, /ws/market)
[ ReplayProvider (DB) ]  /                                  |
                                                            v
                                                    Next.js Frontend
```

In Phase 1, the ingestion pipeline and technical indicators will sit right behind `MarketDataProvider` and `ohlcv_bars`. In Phase 2, `/ws/market` will call `provider.stream(symbols)` without knowing which provider is active.

---

## 5. COMMON MISTAKES & How This Code Avoids Them
1. **Naive datetimes silently corrupting time-series order:** `Tick` and `OHLCVBar` validate `tzinfo is not None` and convert to UTC automatically.
2. **External API downtime breaking the demo:** `DelayedProvider` wraps `yfinance` and Redis in `try/except` and falls back to stored bars; `/api/history` degrades to `DelayedProvider` if `ReplayProvider` has no rows yet.
3. **Unordered replay streams:** `ReplayProvider._load_bars()` explicitly sorts bars by `timestamp` ascending, regardless of how they were stored.
4. **Leaking secrets to Git:** `.env` is in `.gitignore`, while `.env.example` documents required keys with empty values.

---

## 6. 5 Viva Questions with Model Answers

1. **Q: Why use the Strategy pattern (`MarketDataProvider`) instead of calling `yfinance` directly in the API?**
   **A:** It decouples business logic (charts, ML, anomalies, copilot) from the data source. We can run demos offline in `REPLAY` mode, use `DELAYED` mode for Indian stocks, and plug in `LIVE` WebSockets for US stocks without changing a single line of consumer code.

2. **Q: Why store all timestamps in UTC instead of local exchange time (IST/ET)?**
   **A:** Comparing events across Indian and US markets requires a single canonical timeline. UTC avoids daylight-saving-time ambiguities (US ET shifts between UTC-5 and UTC-4) and guarantees chronological sorting. The UI converts UTC to IST/ET only at display time.

3. **Q: Why does `ReplayProvider` sort bars before streaming?**
   **A:** Storage queries or merged multi-symbol streams are not guaranteed to arrive in strict chronological order. Sorting by `(timestamp, symbol)` guarantees deterministic replay behavior.

4. **Q: Why use a composite index on `(symbol, ts DESC)` in `ohlcv_bars`?**
   **A:** Almost every query filters by `symbol` and orders or slices by `ts` (e.g., "last 200 bars for `RELIANCE.NS`"). A composite B-tree index satisfies both the filter and the sort order in one lookup.

5. **Q: Why is `LiveProvider` a stub in Phase 0?**
   **A:** Phase 0 establishes the contract and offline replay foundation first. Implementing `LiveProvider` in Phase 2 alongside WebSockets avoids premature complexity while proving the interface works with `ReplayProvider` and `DelayedProvider`.

---

## 7. 3 Small Exercises
1. **Break the contract on purpose:** In `apps/api/tests/test_providers.py`, create a `Tick` with `datetime.now()` (no `tzinfo`) and observe the Pydantic `ValidationError`.
2. **Change replay speed:** Write a tiny script that instantiates `ReplayProvider` with 5 bars and `base_interval_seconds=0.5`, then run `stream()` at `speed=1.0` vs `speed=10.0` and time the difference.
3. **Inspect the database:** After running `python scripts/seed.py`, open `apps/api/data/marketpulse.db` with Python's `sqlite3` module and query `SELECT symbol, COUNT(*) FROM ohlcv_bars GROUP BY symbol;`.
