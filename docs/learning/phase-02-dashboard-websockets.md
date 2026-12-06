# Phase 2: Dashboard and Real-Time WebSockets — Learning Note

## 1. WHAT Was Built
In Phase 2, we connected the backend provider stream to a full **Market Overview** dashboard:
- **Backend WebSocket & Mode Switching (`apps/api/app/routers/stream.py`, `finnhub_provider.py`):**
  - `GET /api/mode` and `POST /api/mode` switch the active provider between `REPLAY`, `DELAYED`, and `LIVE`.
  - `GET /api/symbols` lists seeded symbols for the watchlist.
  - `WS /ws/market` streams normalized `Tick` JSON frames from whichever `MarketDataProvider` is active, runs an async heartbeat loop, and responds to `{"type": "ping"}` with `{"type": "pong"}`.
- **Frontend (`apps/web/src/`):**
  - `lib/api.ts`: Typed TypeScript API client (`DataMode`, `OHLCVBar`, `IndicatorsResponse`, etc.).
  - `hooks/useMarketStream.ts`: Custom React hook managing WebSocket connection, ping heartbeats, and exponential-backoff auto-reconnect (`1s -> 2s -> 4s ... max 15s`).
  - `components/CandlestickChart.tsx`: TradingView Lightweight Charts v5 candlestick chart that updates incrementally via `series.update()` when new ticks arrive.
  - `components/MarketDashboard.tsx`: Dark glass UI with index cards (`NIFTY 50`, `SENSEX`, `NASDAQ`, `S&P 500`), timeframe selector (`1D`–`ALL`), technical indicators strip, watchlist, gainers/losers, sector heatmap, market-open badges (`NSE`, `NYSE`), and the persistent `"Data as of ... | Mode: ..."` badge.
- **Tests:** Backend WebSocket & mode tests (`apps/api/tests/test_ws.py`) and Playwright E2E test (`apps/web/e2e/dashboard.spec.ts`).

---

## 2. WHY Each Technology / Pattern / Library Was Chosen

| Choice | Why we chose it | Alternative rejected & why |
|---|---|---|
| **WebSockets (`/ws/market`)** | Full-duplex, low-latency, single TCP connection for streaming ticks and receiving `ping`/`pong` control frames. | **HTTP Polling:** creates repeated HTTP overhead every second and wastes bandwidth when prices haven't changed. |
| **TradingView Lightweight Charts** | Purpose-built HTML5 Canvas financial charting library (`<50 KB`), handles thousands of candles smoothly and supports incremental `series.update()`. | **Recharts/SVG charts:** slow for large OHLCV candlestick series and lacks built-in crosshair/zoom/time-scale ergonomics. |
| **Exponential Backoff in `useMarketStream`** | Prevents "thundering herd" reconnect storms if the API restarts; reconnects automatically without user refresh. | **Immediate infinite retry loop:** hammers the server if it is temporarily down. |

---

## 3. KEY CONCEPTS Explained from First Principles

### A. WebSockets vs. Polling vs. Server-Sent Events (SSE)
| Mechanism | Direction | Connection | Best For |
|---|---|---|---|
| **HTTP Polling** | Client -> Server (repeated) | New request every N sec | Simple, rare updates |
| **SSE** | Server -> Client (one-way) | Long-lived HTTP | News feeds, AI text streaming |
| **WebSockets** | Bidirectional (full-duplex) | Upgraded TCP socket | Live market ticks + client `ping`/subscribe control |

### B. Why `async` Matters in FastAPI WebSockets
In `ws_market`, three things happen concurrently on one connection:
1. Reading ticks from `provider.stream()`
2. Sending periodic `heartbeat` frames
3. Listening for `ping` frames from the client

Using `asyncio.create_task()` and `asyncio.wait()`, a single Python event loop handles hundreds of concurrent WebSocket clients without blocking a thread per user.

### C. Updating React State from a Stream Without Full Redraws
1. **Canvas vs. DOM:** `CandlestickChart` keeps a `useRef` to the Lightweight Charts series and calls `seriesRef.current.update(...)` directly on the `<canvas>`—React does **not** re-create or re-mount the chart on every tick.
2. **Keyed Tick Map:** `useMarketStream` stores `{ [symbol]: Tick }`, so only the updated symbol's price text changes in the watchlist.

---

## 4. HOW It Connects to the Rest of the System

```
ReplayProvider / DelayedProvider / LiveProvider
        | (async stream of Ticks)
        v
FastAPI WS /ws/market  <--->  useMarketStream() hook (auto-reconnect + ping)
                                      |
                                      v
                        MarketDashboard + CandlestickChart.update()
```

In Phase 5 (Market Time Machine), the same `ReplayProvider` + `/ws/market` pipeline will drive synchronized chart, watchlist, and anomaly radar updates as the user plays/pauses/seeks historical dates.

---

## 5. COMMON MISTAKES & How This Code Avoids Them
1. **Re-creating the chart on every tick:** Putting `bars` or `latestTick` in the `createChart()` `useEffect` dependency array destroys and rebuilds the canvas on every tick. We split chart initialization (`[]`), historical data (`[bars, symbol]`), and incremental tick updates (`[latestTick]`) into separate effects.
2. **Stale WebSocket closures / memory leaks on unmount:** `useMarketStream` uses an `active` flag and clears timers + closes `ws` in the `useEffect` cleanup function.
3. **Unordered dates crashing Lightweight Charts:** `CandlestickChart` deduplicates `YYYY-MM-DD` timestamps in ascending order before calling `setData()`.

---

## 6. 5 Viva Questions with Model Answers

1. **Q: Why use WebSockets instead of HTTP polling for live market prices?**
   **A:** WebSockets keep a single persistent full-duplex TCP connection open, avoiding repeated HTTP headers/TLS handshakes and delivering ticks immediately with lower latency.

2. **Q: What is the difference between WebSockets and SSE?**
   **A:** SSE is unidirectional (server-to-client over HTTP), whereas WebSockets are bidirectional, allowing the client to send `ping` heartbeats or subscription changes over the same socket.

3. **Q: Why does `useMarketStream` use exponential backoff on reconnect?**
   **A:** If the server restarts, waiting `1s -> 2s -> 4s -> ... -> 15s` avoids flooding the server with simultaneous reconnect requests from all clients.

4. **Q: How does `CandlestickChart` avoid lagging when ticks stream in?**
   **A:** It uses Lightweight Charts' HTML5 Canvas renderer and calls `series.update()` for the latest candle instead of re-rendering the whole dataset or DOM nodes.

5. **Q: What happens if the user switches to `LIVE` mode without a `FINNHUB_API_KEY`?**
   **A:** `LiveProvider` detects the missing key and degrades gracefully to `DelayedProvider` (which itself falls back to stored SQLite bars), keeping the UI functional.

---

## 7. 3 Small Exercises
1. **Observe auto-reconnect:** Open the dashboard (`http://localhost:3000`), stop the FastAPI server for 3 seconds, restart it, and watch the status dot turn amber (`reconnecting`) and then green (`connected`) automatically.
2. **Inspect WebSocket frames:** Open Chrome DevTools -> Network -> `WS` -> `/ws/market` -> Messages to see the `tick`, `ping`, and `pong` JSON frames.
3. **Switch modes:** Click `REPLAY` -> `DELAYED` in the header and verify `/api/mode` updates and the badge reflects the active mode.
