# MarketPulse AI Design System — Learning Note

## 1. Design Tokens (`globals.css`)
Instead of hardcoding hex colors across components, we define semantic CSS custom properties in `:root` and expose them to Tailwind v4 via `@theme inline`:
- **Surfaces:** `--bg-canvas` (`#060908`), `--bg-surface` (`#0B0E0D`), `--bg-glass` (`rgba(255,255,255,0.03)`).
- **Borders:** `--border-subtle` (`rgba(255,255,255,0.08)`), `--border-glow` (`rgba(167,243,208,0.72)`).
- **Accents & Semantics:** `--accent-emerald` (`#10B981`), `--accent-mint` (`#34D399`), and a single `--loss` (`#FB7185`) token from which `--loss-soft` and `--loss-border` are derived using CSS `color-mix()`.
- **Typography:** Light grotesque headings (`font-weight: 300–400`, negative tracking `-0.025em`) paired with `JetBrains Mono` (`tabular-nums`) so numbers never jitter when prices update.

---

## 2. SVG Ribbons: Gradients, Filters & `stroke-dashoffset`
In `RibbonField.tsx`, the flowing ribbons are built with pure SVG `<path>` elements:
1. **Gradients (`<linearGradient>`):** Transition smoothly from deep emerald (`#059669`) to luminous white (`#FFFFFF`) along the curve.
2. **Glow Filter (`<filter id="mp-ribbon-glow">`):** Applies `<feGaussianBlur stdDeviation="7" />` and composites the blur behind `<feMergeNode in="SourceGraphic" />` so the white core radiates an emerald halo.
3. **Mesh & Flow (`stroke-dasharray` + `stroke-dashoffset`):** A wide dashed stroke (`strokeDasharray="2 10"`) creates the 3D cross-rib lattice; animating `stroke-dashoffset` from `0` to `-120` makes energy travel along the curve on the GPU compositor without JavaScript per-frame math.

---

## 3. `backdrop-filter` Glassmorphism
Glass panels (`GlassTable`, `SparkleFrame`, `PillTabs`) combine:
- Ultra-low opacity fill (`rgba(255, 255, 255, 0.03)`)
- `backdrop-filter: blur(12px)` so ribbons or charts behind the panel diffuse softly
- A `1px` semi-transparent border (`rgba(255, 255, 255, 0.08)`) that catches light like bevelled glass.

---

## 4. CSS Masks & Full-Height Column Highlights
Both `GridBackground` and `GlassTable` use CSS `mask-image` instead of fake dark overlay `<div>`s:
```css
mask-image: linear-gradient(to bottom, black 55%, transparent 100%);
```
Why? An overlay `<div>` only works on a solid-color background; a CSS `mask-image` makes the element itself smoothly transparent so any background (ribbons, radial glow, grid) shows through cleanly.

For `GlassTable`, an HTML `<table>` cannot easily render a continuous rounded rim (`--border-glow`) and vertical gradient across `<col>` elements. Instead, we layer a CSS Grid highlight backdrop behind the grid rows, animating `transition-all duration-200` on hover, click, `onFocus`, and `ArrowLeft`/`ArrowRight` keyboard navigation. Every demo table also carries a visible `"Sample data"` badge.

---

## 5. `conic-gradient` Holographic Borders & Shimmer
In `GlowButton.tsx`, the holographic hover effect uses a `conic-gradient(...)` layer sweeping through emerald, cyan, magenta, and gold at low opacity (`0.20–0.32`), faded in via `opacity-0 group-hover:opacity-80`. Because only `opacity` transitions, it stays 60fps.

---

## 6. Depth-of-Field via Blur & Opacity
Instead of expensive 3D WebGL scenes, `RibbonField` and `LiveNumberField` simulate 3D camera depth using three visual tiers:
- **Foreground:** High opacity (`0.95`), crisp stroke/text, bright glow.
- **Mid-ground:** Medium opacity (`0.65–0.70`).
- **Background:** Low opacity (`0.40–0.45`) + subtle `blur(0.4px–0.8px)`.

---

## 7. Why Code-Driven Animation Beats GIFs / Video Loops
- **Resolution-independent:** SVG paths stay razor-sharp on 4K displays and Retina laptops.
- **Tiny payload:** ~3 KB of React/SVG vs. 5–15 MB of GIF/MP4.
- **Interactive & data-bound:** `LiveNumberField` displays real provider prices, and `RibbonField` can speed up or pause dynamically with Time Machine replay speed.

---

## 8. Scroll-Story Technique (`IntersectionObserver`)
On the landing page (`LandingPage.tsx`), the **"How MarketPulse thinks"** section (`Data → Models → Anomalies → Copilot`) highlights each stage as it enters the viewport:
- We attach refs to the 4 stage cards and observe them with `IntersectionObserver({ threshold: 0.55 })`.
- Unlike `window.addEventListener("scroll", ...)` which fires on every pixel on the main thread, `IntersectionObserver` runs asynchronously in the browser and only triggers React state updates when a card crosses the 55% visibility threshold.
- Combined with `RibbonField`'s continuous background and CSS `transition-all duration-300`, the story feels scroll-driven while staying at 60fps and respecting `prefers-reduced-motion`.

## 9. Checkpoint A Hero Motion: Aurora Gradients, Canvas Candles & Single Nav
- **GPU-Cheap Aurora Cones (`AuroraCones.tsx`):** Instead of applying expensive `filter: blur(80px)` on full-screen DOM elements, we pre-soften multi-stop `radial-gradient` layers (`0.45–0.62` peak opacity) fading smoothly to `transparent` and animate **only** `transform` (`translate3d`, `scale`) and `opacity` with `contain: layout paint`. A subtle dark radial scrim behind the headline and tagline pill guarantees WCAG AA contrast (`>= 4.5:1`). Mobile (`<768px`) renders a single static gradient.
- **Deterministic Canvas Candles (`HeroCandles.tsx` + `ohlcGenerator.ts`):** Uses a seeded Mulberry32 PRNG behind a `CandleSource` interface (ready to swap in `ReplayProvider` later). Draws ~36 sparse candles floating in a `60–72%` hero height band (`--accent-mint` up, muted `--loss` down, ~38% ghosted outlines) with `requestAnimationFrame`, capped `DPR <= 2`, slow horizontal drift + cursor parallax, and pauses when off-screen or hidden.
- **Single Unified Nav (`TopNav.tsx`):** One shared top bar across all routes (logo left, centered glass pill nav with `"Soon"` badges on unbuilt routes, right CTAs) with the hero bleeding seamlessly behind it via `-mt-16 pt-20`.

## 10. Checkpoint B Patterns: Marquees & Spotlight Dimming
- **Dual-Direction Marquees (`IntroTicker.tsx`):** Two ticker rows duplicate their item list (`[...ROW, ...ROW]`) and translate `-50%` on the X-axis (`marqueeLeft` / `marqueeRight`) for a seamless infinite loop. Hovering pauses the animation (`group-hover:[animation-play-state:paused]`), and `motion-reduce:hidden` swaps in a clean static wrapped list for `prefers-reduced-motion`.
- **Spotlight Dimming (`ModulesGrid.tsx`):** Tracking `hoveredNum` in React state lets all non-hovered sibling cards dim smoothly to `opacity-45` while the focused/hovered card elevates with `--border-glow`—drawing attention without layout shift.
- **Single-Source Project Facts (`lib/projectFacts.ts`):** All headline stats (`7` modules, `4+1` models, `3` data modes, `2` markets) live in one typed module so marketing numbers cannot drift from actual deliverables.

## 11. Performance & Accessibility Trade-Offs
- **Off-screen pausing:** `RibbonField` uses `IntersectionObserver` to set `animationPlayState: "paused"` when scrolled out of view.
- **Mobile fallback:** On `<768px` (`md:hidden`), SVG filters are replaced by a lightweight static CSS radial gradient to save battery.
- **`prefers-reduced-motion`:** `globals.css` collapses all animation/transition durations to `0.01ms` when the user enables reduced motion in OS settings.
- **Accessibility:** Decorative animations carry `aria-hidden="true"`; `PillTabs` supports `ArrowLeft`/`ArrowRight` keyboard navigation; `MetricTooltip` uses `0.55` opacity with a visible `focus-visible` ring; gains/losses pair color with `+`/`-` signs and `▲`/`▼` arrows.

---

## 9. 5 Viva Questions with Model Answers
1. **Q: Why use CSS `mask-image` instead of a dark gradient `<div>` overlay for the table bottom fade?**
   **A:** A `<div>` overlay assumes a flat background color and hides anything underneath; `mask-image` fades the table's actual alpha channel so radial glows and grids behind it remain visible.
2. **Q: How does `RibbonField` avoid wasting GPU/battery when scrolled off-screen?**
   **A:** An `IntersectionObserver` tracks visibility and toggles `animationPlayState` between `"running"` and `"paused"`, while mobile viewports fall back to a static radial gradient.
3. **Q: Why pair `tabular-nums` with `JetBrains Mono` for financial numbers?**
   **A:** Tabular numerals give every digit (`0–9`) identical width so rapidly updating WebSocket prices don't shift column layouts horizontally.
4. **Q: Why must color never be the only indicator for gains and losses?**
   **A:** Roughly 8% of men have red-green color vision deficiency (deuteranopia). Pairing color with `+`/`-` signs and `▲`/`▼` arrows ensures WCAG accessibility.
5. **Q: Why use a single `--loss` CSS variable with `color-mix()`?**
   **A:** Deriving `--loss-soft` and `--loss-border` from one `--loss` token guarantees consistent hues across text, badges, and chart candles and makes theme adjustments a single-line change.

---

## 10. 3 Small Exercises
1. **Test reduced motion:** In Chrome DevTools -> Rendering -> Emulate CSS media feature `prefers-reduced-motion: reduce`, reload `/design-system`, and verify ribbon/wave motion stops.
2. **Test keyboard navigation:** On `/design-system`, tab into `PillTabs` and press `ArrowRight` / `ArrowLeft`, then tab to the `MetricTooltip` info icon and verify the focus ring and tooltip appear.
3. **Compare fonts:** Toggle between **Inter Tight** and **Geist Variant** on `/design-system` and notice the subtle differences in numeral and heading proportions.
