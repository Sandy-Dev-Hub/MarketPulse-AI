# MarketPulse AI — Visual Design Specification & Wireframes

> **Status:** Draft for approval (STEP 1–3 Analysis Only — no code written yet).  
> **Scope Note:** MarketPulse AI borrows **only** the visual language from the 3 reference frames. There are **no** pricing, plans, or purchase flows anywhere in the product.

---

## 1. Visual Analysis of the 3 Reference Frames

### 1.1 Color Palette (Observed Hex & RGBA Tokens)

| Token | Value | Where Observed |
|---|---|---|
| `--bg-canvas` | `#060908` | Deep obsidian background in Frame 3 (ribbons) & Frame 1 (table) |
| `--bg-surface` | `#0B0E0D` | Matte dark container surface in Frame 2 (wave) & table base |
| `--bg-glass` | `rgba(255, 255, 255, 0.03)` | Translucent glass table cells & inactive pill container (Frame 1) |
| `--bg-glass-hover` | `linear-gradient(180deg, rgba(16, 185, 129, 0.16) 0%, rgba(16, 185, 129, 0.03) 100%)` | Highlighted 4th column in Frame 1 |
| `--grid-line` | `rgba(255, 255, 255, 0.045)` (`#111614`) | Faint square hairline grid in Frame 3 |
| `--border-subtle` | `rgba(255, 255, 255, 0.08)` | Table outer border, column dividers, pill tab track (Frame 1) |
| `--border-glow` | `rgba(167, 243, 208, 0.72)` (`#A7F3D0`) | Highlighted column border in Frame 1 |
| `--text-primary` | `#F8FAFC` / `#FFFFFF` | Hero & table headings, active values (Frames 1 & 3) |
| `--text-muted` | `#8B949E` / `#94A3B8` | Subtitle, row labels, inactive pill tabs (Frame 1) |
| `--accent-emerald` | `#10B981` | Secondary ribbon strands, radial glow base (Frames 1 & 3) |
| `--accent-mint` | `#34D399` / `#6EE7B7` | Ribbon outer glow, floating number glow, "See more details" accent |
| `--ribbon-core` | `#FFFFFF` / `#ECFDF5` | Luminous central spine of the primary foreground ribbon (Frame 3) |
| `--wave-ambient` | `rgba(16, 185, 129, 0.14)` (`#0D2E1E`) | Faint undulating wave in Frame 2 |
| `--loss` *(MarketPulse addition)* | `#FB7185` (`251 113 133`) | Single loss token; text & chart variants derived via opacity/color-mix |

### 1.2 Grid Background (Frame 3)
- **Geometry:** Uniform square grid (`44px × 44px` cells), `1px` hairline strokes in `rgba(255, 255, 255, 0.045)`.
- **Vignette:** Grid fades softly toward the outer edges via a radial mask so it never creates harsh borders.

### 1.3 Ribbon Construction (Frame 3)
Three sweeping diagonal S-curve ribbons travel from bottom-left to top-right:
1. **Primary Foreground Ribbon (Center):**
   - **White Mesh Core:** A bright `#FFFFFF` central spline flanked by parallel guide rails and perpendicular/angled cross-ribs (`rgba(167, 243, 208, 0.35)`), forming a 3D wireframe ribbon/track.
   - **Glow:** Soft emerald-mint SVG drop-shadow/blur filter (`#34D399`) behind the white core.
2. **Secondary Mid-Ground Ribbons (Upper-Left & Lower-Right):**
   - Multi-strand emerald/teal curves (`#10B981`, `#059669`) with 2–3 parallel thin lines and lower opacity (`0.35–0.55`).
3. **Depth Blur & Layering:** Background strands are dimmer and slightly softer; foreground strand is crisp and bright, creating depth-of-field without heavy 3D WebGL.

### 1.4 Floating Numbers (Frame 3)
- Numeric values (`25,8`, `-64,9`, `-66,1`, `10,1`) float across the grid at **3 depth tiers**:
  - **Foreground:** Larger (`16–20px`), bold/semibold, `#ECFDF5`, strong mint glow.
  - **Mid-ground:** Medium (`12–14px`), `opacity: 0.75`.
  - **Background:** Small (`10–11px`), `opacity: 0.45`, slight `blur(0.5px)`.
- **MarketPulse adaptation:** Replace static decimals with live provider values (daily `%` change, RSI, volume ratio), emerald (`#34D399`) with `+`/`▲` for gains and rose (`#FB7185`) with `-`/`▼` for losses.

### 1.5 Typography (Frames 1 & 3)
- Clean, light-to-regular grotesque sans-serif (`Inter Tight` / `Geist` / `Plus Jakarta Sans`).
- Tight negative tracking (`-0.03em`) on large headings (`36–56px`, weight `400–500`), giving a calm, precision-instrument feel.
- Hero heading has a subtle white/mint bloom (`text-shadow: 0 0 28px rgba(255, 255, 255, 0.25)`).
- Tabular numerals (`font-variant-numeric: tabular-nums`) for all prices, percentages, and metrics.

### 1.6 Pill Tabs, Glass Table, Hover/Holographic States & Bottom Fade (Frame 1)
- **Sparkle Frame:** Rounded-rectangle hairline frame (`1px solid rgba(255, 255, 255, 0.06)`) with `4px` square/circle corner anchor dots (`#E2E8F0`) and 2–4px ambient sparkle dots + subtle diagonal light glint.
- **Pill Tab Switcher:** Dark pill track (`rgba(255, 255, 255, 0.04)`, `rounded-full`, `p-1`). Active tab is solid `#FFFFFF` with `#060908` dark text; inactive tabs are `#8B949E`.
- **Glass Table:**
  - `backdrop-filter: blur(12px)`, `border-radius: 16px`, `1px solid rgba(255, 255, 255, 0.08)`, vertical `1px` column dividers.
  - **Hovered / Selected Column:** Bright mint-white border (`#A7F3D0`), emerald top-to-bottom glass gradient, and outer glow.
  - **Outlined Pill Buttons:** `rounded-full`, `1px solid rgba(255, 255, 255, 0.18)`, subtle dark fill.
  - **Holographic Hover Button:** Conic/iridescent gradient overlay (cyan, magenta, emerald, gold micro-shimmer) inside the pill with a crisp white-mint border.
  - **Info-Dot Icons:** Muted circular `i` / `?` icons (`14px`, `rgba(255, 255, 255, 0.22)`) beside row labels/values.
  - **Bottom Fade Mask + Radial Glow:** Table bottom fades smoothly via `mask-image: linear-gradient(to bottom, black 55%, transparent 100%)`. Below the fade sits a centered radial emerald glow (`radial-gradient(ellipse, rgba(16, 185, 129, 0.22), transparent 70%)`) and the `"See more details ↓"` outlined emerald pill button.

### 1.7 Loader Wave Panel (Frame 2)
- Matte `#0B0D0C` surface with a faint, smooth undulating emerald sine/area wave (`rgba(16, 185, 129, 0.14)`), animated gently via `stroke-dashoffset` / CSS `translateX` for chart and table loading skeletons.

---

## 2. Open Questions & Proposed Defaults

| # | Item Not Visible in Reference Frames | Proposed Default |
|---|---|---|
| 1 | **Font family** | `Inter Tight` (headings/UI) + `JetBrains Mono` (tabular prices/tickers), loaded via `next/font/google`. |
| 2 | **App shell sidebar & top bar** | Collapsed `64px` icon rail on desktop, `56px` top bar, `340px` right Copilot dock (closed by default `<1280px`). Mobile (`<768px`): max 5 bottom nav items (`Overview`, `Stocks`, `Lab`, `Copilot`, `More`). |
| 3 | **Candlestick & Recharts colors** | Bullish `#10B981`, bearish derived from `--loss` (`#FB7185`), forecast line `#38BDF8`, index values in points (no currency symbol; `₹`/`$` only for stocks). |
| 4 | **Time Machine ribbon speed coupling** | Header ribbons run at `1x` (24s cycle) normally; in Time Machine `REPLAY`, cycle duration scales smoothly (`1x -> 24s`, `10x -> 10s`, `60x -> 5s`) and pauses when replay is paused (never strobing, respecting `prefers-reduced-motion`). |
| 5 | **Copilot & User Menu** | Since auth/Supabase RLS is wired later, user menu shows `"Guest (Educational Mode)"` with a quick theme/mode status indicator. |

---

## 3. Component Mapping (Reference -> MarketPulse AI)

| Reference Element | MarketPulse AI Component | Purpose |
|---|---|---|
| Hero ribbons + floating numbers | `RibbonField` + `LiveNumberField` | Landing hero & `"How MarketPulse thinks"` backdrop; numbers show live `%` change, RSI, volume ratio (emerald `+▲`, rose `-▼`). |
| `"And how it all started?"` | `"How MarketPulse thinks"` | Scroll story: **Data → Models → Anomalies → Copilot** over continuous ribbons. |
| Pill tab switcher | `PillTabs` | Market (`NSE / BSE / NASDAQ / NYSE`), Timeframe (`1D 1W 1M 3M 1Y ALL`), Data Mode (`LIVE / DELAYED / REPLAY`), Sector filter. |
| Glass comparison table | `GlassTable` | (a) **AI Prediction Lab**: cols = `Naive Baseline | Linear Reg | ARIMA | XGBoost | LSTM`; rows = `MAE, RMSE, Directional Acc, Training Window, Verdict`. (b) **Stock Battle**: 2–3 stocks side-by-side (`Price, Change, RSI, Volatility, Vol Ratio, Sentiment, Anomalies`). Bottom fade + `"See more details"` reveals extra rows. |
| `"Buy for 25$"` pill + holo hover | `GlowButton` | Action pills: `"Run forecast"`, `"Analyze stock"`, `"Ask Copilot"`, `"Start replay"`, `"Add to watchlist"`. |
| Info-dot icons | `MetricTooltip` | Plain-English tooltips explaining RSI, RMSE, Directional Accuracy, Z-score, etc. |
| Faint frame + corner dots + sparkles | `SparkleFrame` | Hero frame and highlighted AI insight / caveat cards. |
| Loader wave panel | `WaveSkeleton` | Loading skeleton for charts and tables. |
| Radial green glow | `RadialGlow` | Subtle emerald glow beneath main charts and behind the Copilot dock. |

---

## 4. Low-Fidelity Wireframes

### 4.1 Public Landing Page (`/`)
```
+-----------------------------------------------------------------------+
| [Educational use only. Not investment advice.]                        |
| MarketPulse AI          Overview | Lab | Terminal    [Mode: REPLAY]   |
+-----------------------------------------------------------------------+
|  .  [SparkleFrame + GridBackground + RibbonField + LiveNumberField] . |
|       +1.84% ▲       RSI 62.4       -2.17% ▼       Vol 2.1x           |
|                                                                       |
|                Beyond Numbers. Into Intelligence.                     |
|         AI-powered financial terminal for Indian & US stocks.         |
|          ( Open terminal )      ( Watch replay demo )                 |
|      [ Data as of 2026-12-06 UTC | Mode: REPLAY ]                     |
|   [NIFTY 50: ₹24,xxx] [SENSEX: ₹81,xxx] [NASDAQ: $19,xxx] [S&P: $6k]  |
|  .                                                                  . |
+-----------------------------------------------------------------------+
|  [Scroll Story: "How MarketPulse thinks"]  (Ribbons continue behind)  |
|   1. Data (Strategy) -> 2. Models (Walk-Forward) -> 3. Anomalies      |
|   -> 4. Grounded Copilot                                              |
+-----------------------------------------------------------------------+
|  [7 Glass Feature Cards with mini animated previews]                  |
|  [Dashboard] [Forecast Lab] [News/FinBERT] [Anomaly Radar]            |
|  [Time Machine] [AI Copilot] [Virtual Portfolio]                      |
+-----------------------------------------------------------------------+
|  [Interactive What-If Simulator Teaser]                               |
|  Shock Slider: (-50%) ====o==== (+50%)  | Simulated Portfolio Impact  |
+-----------------------------------------------------------------------+
|  [Architecture & Tech Stack Strip]                                    |
|  Provider -> Ingestion -> Postgres+pgvector+Redis -> FastAPI -> Next  |
+-----------------------------------------------------------------------+
|  Footer: "Educational use only. Not investment advice."               |
+-----------------------------------------------------------------------+
```

### 4.2 Persistent App Shell (`/app/*` or `/overview`, `/forecast`, etc.)
```
+-----------------------------------------------------------------------+
| [Educational use only. Not investment advice.]                        |
+----+-------------------------------------------------------+----------+
| S  | Top Bar: [Search ticker...] [NSE:CLOSED NYSE:CLOSED]  | Copilot  |
| I  |          [REPLAY | DELAYED | LIVE] [As of ... ] [User]|  Dock    |
| D  +-------------------------------------------------------+ (toggle) |
| E  |                                                       |          |
| B  |               Active Page Content                     |  "Ask    |
| A  |               (Calmer, denser glass)                  |  about   |
| R  |                                                       |  this    |
|    |                                                       |  stock"  |
+----+-------------------------------------------------------+----------+
| Mobile (<768px): Sidebar becomes Bottom Nav; Copilot becomes Drawer   |
+-----------------------------------------------------------------------+
```

### 4.3 App Pages (01 – 08)

**01 Market Overview**
```
[Index Cards: NIFTY 50 | SENSEX | NASDAQ | S&P 500]
+----------------------------------+  +------------------------+
| Candlestick Chart [1D 1W 1M ...] |  | Watchlist (Live Ticks) |
| (RadialGlow underneath)          |  +------------------------+
+----------------------------------+  | Gainers & Losers       |
| Sector Heatmap [ALL | NSE | US]  |  +------------------------+
| AI Market Summary (SparkleFrame) |  | [Data as of ...| Mode] |
+----------------------------------+  +------------------------+
```

**02 Stock Explorer (`/stock/[symbol]`)**
```
[Symbol Header + Price + Add to Watchlist + Ask Copilot]
+----------------------------------+  +------------------------+
| Candlestick + Overlay Toggles    |  | Key Stats + Tooltips   |
| (SMA, EMA, Bollinger, Anomalies) |  | RSI, MACD, Vol Ratio   |
+----------------------------------+  +------------------------+
| RSI / MACD Sub-chart             |  | Related News Chips     |
+----------------------------------+  +------------------------+
```

**03 AI Prediction Lab (`/forecast`)**
```
[Symbol Select] [Horizon: 3D | 5D | 10D] [Data as of ... | Mode]
+-------------------------------------------------------------------+
| Historical Line + Forecast Line + Shaded Uncertainty Band         |
+-------------------------------------------------------------------+
| GlassTable: Naive | Linear Reg | ARIMA | XGBoost | LSTM           |
| (Hovered col = emerald glass; bottom fade + "See more details")   |
+-------------------------------------------------------------------+
| Honest ML Caveat Panel (SparkleFrame)                             |
+-------------------------------------------------------------------+
```

**04 News Intelligence (`/news`)**
```
[PillTabs: ALL | POSITIVE | NEUTRAL | NEGATIVE] [Symbol Filter]
+----------------------------------+  +------------------------+
| Article Cards (Sentiment Chips,  |  | Event Study Chart:     |
| Company Tags, Timestamp, Summary)|  | Avg +1d / +3d Return   |
|                                  |  | + Sample Size & Caveat |
+----------------------------------+  +------------------------+
```

**05 Anomaly Radar (`/anomalies`)**
```
[PillTabs: ALL | CRITICAL | HIGH | MEDIUM] [Window / Threshold]
+----------------------------------+  +------------------------+
| Ranked Anomaly List              |  | Radial Score Visual    |
| (Severity color + score bar)     |  | + Evidence Breakdown   |
| [Click row -> jump chart]        |  | (Z-score & IsoForest)  |
+----------------------------------+  +------------------------+
```

**06 Market Time Machine (`/replay`)**
```
[Header Ribbons subtly scale with replay speed]
[Date Picker] [Symbol Set] [Speed: 1x | 10x | 60x] [Play/Pause/Seek]
+----------------------------------+  +------------------------+
| Synchronized Candlestick Chart   |  | Live-updating Anomalies|
| (Replays as if live)             |  | & Watchlist Ticks      |
+----------------------------------+  +------------------------+
```

**07 Virtual Portfolio (`/portfolio`)**
```
[Cash: ₹10,00,000] [Total Value] [Unrealized P&L] [Paper Order Form]
+----------------------------------+  +------------------------+
| Holdings Table + Trade History   |  | Risk Scanner (Vol,     |
|                                  |  | Max DD, Sector, Corr)  |
+----------------------------------+  +------------------------+
| What-If Simulator (-50% to +50% slider + historical crash presets)|
+-------------------------------------------------------------------+
```

**08 AI Copilot (`/copilot`)**
```
+-------------------------------------------------------------------+
| Chat Thread (Streaming responses + Evidence Tool Chips + Timestamps)|
| Disclaimer Banner: "Educational use only. No buy/sell advice."    |
| [Prompt Input]  [Suggested: "Explain RELIANCE.NS latest anomaly"] |
+-------------------------------------------------------------------+
```
