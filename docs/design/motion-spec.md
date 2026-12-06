# MarketPulse AI — Motion & Visual Architecture Specification

> **Status:** Updated for 20-Frame Full Landing Page Plan (STEP 1 — awaiting approval before Checkpoint A).  
> **Reference Source:** `reference/frames/01_00m03s_hero.jpg` – `20_01m34s_glass_disc_transition.jpg` + `reference/frames/overview/` & `10 fps` slices.

---

## 1. Per-Section Motion Specification (All 18 Sections)

| # | Section | Ref Frame(s) | Visual & Motion Behavior | Easing / Trigger / Budget |
|---|---|---|---|---|
| 1 | **Hero** | `01` | Top-down emerald aurora cones (`0.45–0.7` peak opacity, `transform`/`opacity` only); grid + glowing L-bracket above headline; 2-line white-to-mint blur-in headline; ~36 sparse candles (`--accent-mint` up, muted `--loss` down, ghosted outlines) floating at `60–72%` height with slow parallax; single unified nav pill (`Soon` on unbuilt routes); solid white CTA + green arrow chip; vertical `"Scroll to explore"`. | 2s skippable intro (`sessionStorage`); `requestAnimationFrame` capped `DPR <= 2`, paused off-screen. |
| 2 | **By the Numbers** | `02` | Staggered grid cells (`7` modules, `4` models + baseline, `3` data modes, `2` markets) with glowing green `+`; vertical emerald light beams illuminate cell borders on hover. | `transition-opacity duration-200`, static on reduced motion. |
| 3 | **Intro + Ticker** | `03` | Left: rotating/pulsing particle wireframe star + `"Beyond numbers"`; Right: short copy; Bottom: 2 opposite-scrolling stock pill rows (`symbol, price, +/- change`, `"Sample data"`). | CSS `translateX` marquee; pauses on hover; static row under `prefers-reduced-motion`. |
| 4 | **How It Works** | `05`, `06` | Framed panel with green silk wave; stacking glass cards animate per step (`1 Data` → `2 Models` → `3 Copilot` + dashboard preview); 3-step progress bar below with active glow. | Scroll-scrubbed progress (`IntersectionObserver` / scroll listener), no scroll-jacking. |
| 5 | **Anomaly Interlude** | `07` | Oversized horizontal scrolling text (`"Anomalies ... Replay ..."`) behind a neon-green-bordered alert card (symbol, circular score ring, evidence line), particles, and perspective grid. | Scroll-scrubbed / CSS drift; static under `prefers-reduced-motion`. |
| 6 | **Modules (`01–07`)** | `08`, `12` | 7 illustrated cards (`4+3` centered) with big numerals `01–07`, original SVG mini-illustrations, `"Learn more"` pill. Hovering one card spotlights it and dims siblings (`opacity: 0.45`). | `transition-all duration-200`. |
| 7 | **Models Table** | `09`, `10` | `GlassTable` with symbol tab switcher (`PillTabs`), full-height emerald column highlight, border shimmer, holographic CTA hover, collapsed bottom fade + sparkles + `"See more"`. | `200ms ease-out` column transition; keyboard `ArrowLeft`/`ArrowRight`. |
| 8 | **Two Markets** | `11` | Planet-horizon arc with emerald rim glow, subtle starfield, and occasional diagonal shooting stars; `"Two markets. One terminal."` + NSE & NYSE session pills. | CSS `transform` shooting-star streaks (paused off-screen). |
| 9 | **Why MarketPulse** | `12` | `2×2` staggered-width bento grid (`Honest baselines`, `Replay anywhere`, `Grounded AI`, `Explainable anomalies`), each with a custom glowing SVG/CSS illustration. | Subtle hover border glow (`duration-200`). |
| 10 | **Oversized Text** | `13` | Giant `"Explain every move."` headline that scrubs horizontally with scroll and fades to transparent at the edges via CSS `mask-image`. | Scroll-scrubbed `translateX`; static centered under reduced motion. |
| 11 | **Ribbon Interlude** | `14` | **Only** 3D ribbon section: full-screen glossy mesh ribbon with green inner strip, thin emerald strands, live-number sprites, centered `"How it thinks."`. | `three.js` + bloom WebGL canvas **mounted only while in view** (`IntersectionObserver`); CSS fallback on mobile. |
| 12 | **Story Timeline** | `15` | 3D perspective grid floor (`perspective` + `rotateX`) with 4 ascending pins & glowing spheres (`Ingest / Model / Detect / Explain`), backdrop L-brackets, mint-to-lime headline, left paragraph with green phrase. | Scroll-scrubbed (not pinned); vertical timeline on mobile / reduced motion. |
| 13 | **What-If Teaser** | `—` | Interactive `-50%..+50%` shock slider inside `SparkleFrame` with corner dots, labeled `"Hypothetical, not a forecast"`. | Immediate React state update; keyboard accessible. |
| 14 | **Dashboard Preview** | `18` | Large framed stylized MarketPulse terminal preview with emerald radial backlight glow (`"Stylized preview · Sample data"`). | Subtle hover elevation. |
| 15 | **News Carousel** | `19` | Horizontal card carousel with FinBERT sentiment chips + sparkline/gradient thumbnails (no people photos), prev/next arrows, pagination dots, `"Sample data"`. | Keyboard-operable buttons & dots; `scroll-smooth`. |
| 16 | **FAQ** | `17` | Glass accordion rows (`button`, `aria-expanded`, `+`/`-` icons), glowing L-bracket top-left, soft green glow right. 5 real MarketPulse questions. | Smooth `grid-template-rows` height transition (`200ms`). |
| 17 | **Final CTA + Discs** | `16`, `20` | Centered glowing MarketPulse monogram tile inside `SparkleFrame` (`"Explore the market with evidence."` + dual pills), followed by `"Ask the Copilot"` over iridescent glass discs. | `three.js` transmission material (mounted only in view) with CSS `conic-gradient` fallback. |
| 18 | **Footer** | `—` | Clean obsidian footer with `"Educational use only. Not investment advice."` and `"Replay session · 2026-12-04 · Sample data"`. | Static. |

---

## 2. Global Motion & WebGL Budget Rules
1. **Single WebGL Canvas Rule:** At most **one** `three.js` WebGL canvas is mounted at any time (Section 11 **Ribbon Interlude** and Section 17 **Glass-Disc Finale** mount/dispose via `IntersectionObserver`, and fall back to CSS/SVG on `<768px` or low-power devices).
2. **60fps & Battery:** Cap `DPR <= 2`, pause `requestAnimationFrame` when off-screen or `document.visibilityState === "hidden"`.
3. **Reduced Motion:** `prefers-reduced-motion: reduce` disables marquees, parallax, shooting stars, and scroll-scrubbing, rendering clean static final states.
4. **Copy Standards:** Use `"PostgreSQL"` (not `"SQLite/Postgres"`), `"Lagged technical indicators"` (not `"Causal indicators"`), `"Linear Regression"` consistently, and badge `"Replay session · 2026-12-04 · Sample data"`.
