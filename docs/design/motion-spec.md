# MarketPulse AI — Motion & Visual Architecture Specification

> **Status:** STEP 1 & STEP 2 Analysis Only — **No code written yet.** Awaiting approval before STEP 3.  
> **Source Analyzed:** Reference MP4 (`720×540`, `30 fps`, `98.54s`), extracted into `reference/frames/overview/` (`1 fps`, 99 frames) and `10 fps` slices in `reference/frames/hero/`, `reference/frames/table/`, and `reference/frames/story/`.

---

## 1. HERO SECTION (`00:00.0 – 00:04.5`, `reference/frames/hero/`)

### 1.1 Timeline Table

| Timestamp | Visual Event | Easing / Timing |
|---|---|---|
| `0.0s` (`f_001`) | Dark obsidian canvas (`#060908`) with faint ambient emerald silhouette. | — |
| `0.3s – 0.8s` (`f_008`) | Diagonal aurora light cones descend from top edge; central `5×4` hairline grid fades in with an illuminated emerald L-bracket tracing its lines; bottom candlestick row grows upward from baseline; top-center nav pill appears; bottom-right vertical `"Scroll to explore ↓"` cue fades in. | `cubic-bezier(0.22, 1, 0.36, 1)` (smooth ease-out), ~500ms |
| `0.8s – 1.6s` (`f_016`) | Top nav pill expands horizontally to reveal all links; headline reveals word-by-word with subtle `blur(8px) -> blur(0px)` + `translateY(8px) -> 0` stagger (~90ms/word); selected words get mint-to-emerald horizontal gradient. | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `1.6s – 2.2s` (`f_025`) | Subtitle and dual CTA pills fade/scale in; corner-dot frame anchors settle; L-bracket continues gliding along grid lines. | `ease-out`, 400ms |
| `2.2s+` (`f_040`) | **Idle loop:** Aurora cones pulse gently in opacity/scale (6–8s); candlestick row updates/scrolls subtly over time; cursor hover/move adds subtle parallax/glow response. | Linear / `ease-in-out` infinite |

### 1.2 Element Breakdown (Observed)
- **Aurora / Light-Beam:** 2–3 wide, heavily blurred (`blur(60–90px)`) diagonal light cones originating from the top edge (`~15°–25°` tilt), transitioning from `#34D399` / `#10B981` (`0.18–0.24` opacity) into `#060908` using `mix-blend-mode: screen`.
- **Bottom Candlestick Row:** ~36–40 vertical bars spanning full width across the bottom ~25% of the hero, `~8–10px` body width with `~14–18px` spacing and `1px` vertical wicks. Mix of bright solid emerald (`#34D399` / `#22C55E`) active candles and faint hollow/dark-outlined candles (`rgba(255,255,255,0.08)`), with a dark radial vignette under the center CTAs so buttons remain high-contrast.
- **Grid & Glowing Corner Bracket:** Centered `5×4` square grid (`~44px` cells) behind the upper-center headline, with a crisp glowing `#34D399` L-shaped corner bracket (`drop-shadow(0 0 8px #34D399)`) sliding along the grid intersections.
- **Nav Pill:** Frosted glass pill (`rounded-full`, `backdrop-filter: blur(12px)`, `1px solid rgba(255,255,255,0.1)`), active item highlighted with soft emerald-glass pill.
- **Scroll Cue:** Vertical rotated text `"Scroll to explore ↓"` pinned at bottom-right.
- **Cursor Interaction:** Moving the cursor subtly shifts aurora/candle parallax and highlights hovered nav/CTA elements.

---

## 2. STORY SECTION (`01:07.0 – 01:14.0`, `reference/frames/story/`)

### 2.1 Observed Geometry & Motion
- **3D Perspective Grid Floor:** Positioned on the right half: a foreshortened trapezoid grid (`perspective: 700px; rotateX(62deg)`) with ~8×4 grid lines in `rgba(255,255,255,0.12)`, paired with a vertical backdrop grid rising behind it.
- **Timeline with Labeled Nodes & Glowing Spheres:** 4 evenly spaced nodes along the front edge of the floor, each with a thin vertical stem rising to a glowing emerald-white sphere (`#A7F3D0` core + `rgba(16,185,129,0.45)` radial bloom) at ascending heights.
- **Floating Glowing Bracket Shapes:** Crisp glowing emerald `L`, `┐`, and `—` segments (`#34D399`) translate/pulse across the vertical backdrop grid (`f_005 -> f_020 -> f_040 -> f_060`).
- **Scroll-Driven Transitions:** As the user scrolls through the section, nodes illuminate sequentially (`node 1 -> 2 -> 3 -> 4`), the left-column body copy highlights key phrases in `#34D399`, and the top headline animates a mint-to-lime gradient (`#34D399 -> #BEF264`) across its highlighted words.

---

## 3. TABLE SECTION (`00:28.0 – 00:33.0`, `reference/frames/table/`)

- **Perimeter Glint (`f_010`):** A soft white luminous arc glides along the rounded `SparkleFrame` border above the table as the heading blurs in.
- **Pill Tab Switching:** Active tab is solid `#FFFFFF` with `#060908` text; inactive tabs brighten text subtly on hover.
- **Column Hover & Shimmer (`f_035`):** Moving across columns smoothly shifts a full-height vertical glass highlight (`200ms ease-out`)—subtle white-glass sheen on intermediate hover, full emerald-mint rim (`--border-glow`) + vertical emerald gradient on the selected/focused column.
- **Holographic Button:** Iridescent `conic-gradient` (cyan, magenta, gold, emerald) shimmer inside the active column's pill CTA.
- **Bottom Fade & Sparkles:** Lower rows fade via `mask-image` into a radial emerald glow containing subtle floating sparkle dots beneath `"See more details ↓"`.

---

## 4. TRANSITIONS BETWEEN SECTIONS

- **Hero → Next Section:** Hero content scrolls upward while the bottom candlestick vignette blends seamlessly into the `#060908` canvas (no hard horizontal seam).
- **Persistent Scene:** The aurora/ambient glow and grid language carry across sections via one continuous background layer (`#060908`) so elements never clip or abruptly restart.
- **Scroll Scrubbing:** The Story section's 4 timeline nodes and floating brackets scrub/activate smoothly with scroll progress (`IntersectionObserver` / scroll-progress listener) rather than firing abruptly.

---

## 5. Open Questions & Proposed Defaults

| # | Detail Not Fully Explicit in MP4 | Proposed Default for MarketPulse AI |
|---|---|---|
| 1 | Exact aurora cone count & blur radius on `1440px` vs `390px` | 3 layered CSS/canvas cones (`blur(72px)`) on desktop; 1 static radial cone on `<768px` and `prefers-reduced-motion`. |
| 2 | Exact candlestick count & live update cadence | ~42 candles on `1440px` (scaled to ~18 on `390px`), built from `ReplayProvider` / mock OHLC bars; live pulse updates the rightmost candle every ~1.2s via `requestAnimationFrame` (paused off-screen). |
| 3 | Intro duration & skip behavior | ~2.0s intro sequence, skippable on click/key/scroll, and persisted via `sessionStorage.setItem("mp_intro_seen", "1")` wrapped in `try/catch`. |
| 4 | Story section pinning vs. continuous scroll | Non-blocking scroll-scrubbed progress (no forced scroll-jacking) so keyboard/trackpad scrolling stays natural. |

---

## 6. STEP 2: Mapping to MarketPulse AI

- **Remove old 2D SVG ribbons (`RibbonField`)** from the landing page completely.
- **Hero (`/`):**
  - Top-down **Aurora light cones** (`screen` blend mode, slow drift).
  - **Bottom Candlestick Row** (`<canvas>` with `requestAnimationFrame`, capped DPR `<=2`, paused off-screen): driven by real/mock OHLC data (`--accent-mint` up candles, `--loss` down candles), building in during the 2s intro and updating the latest candle live.
  - **Headline & Grid:** Centered `5×4` grid + glowing emerald L-bracket behind `"Beyond Numbers. Into Intelligence."`, word-by-word blur-in reveal with `"Intelligence"` in mint gradient.
  - **Glass Nav Pill:** `Overview`, `Lab`, `Radar`, `Time Machine`, `Copilot` (linking cleanly).
  - **CTAs, Badge & Cue:** `"Open terminal"` (solid white/emerald pill), `"Watch replay demo"` (dark glass pill), `"Data as of ... | Mode: REPLAY"` badge, and vertical `"Scroll to explore ↓"` cue.
  - **Floating Live Numbers:** Returns, RSI, and volume ratios floating in outer margins (away from headline and buttons).
- **Story Section (`"How MarketPulse thinks"`):**
  - **3D Perspective Grid Floor** (`perspective` + `rotateX`) with 4 ascending glowing sphere nodes: **Data → Models → Anomalies → Copilot**.
  - **Floating Glowing Brackets** highlighting a candle, an anomaly spike, and a Copilot answer as nodes light up in scroll order.
  - Headline highlights key words in mint-to-lime gradient.
- **Tables & Lower Sections:**
  - Keep `GlassTable` (AI Model Comparison + Stock Battle), `PillTabs`, `WaveSkeleton`, What-If `-50%..+50%` teaser (`"Hypothetical, not a forecast"`), Architecture strip, and `"Educational use only. Not investment advice."` footer.

---

**Ready for your review.** Please approve `docs/design/motion-spec.md` (or request any adjustments) before I begin **STEP 3 (Build)**.
