import { ArrowDownRight, ArrowUpRight, Info } from "lucide-react";

const COLOR_TOKENS = [
  { name: "--bg-canvas", hex: "#060908", role: "Primary obsidian backdrop" },
  { name: "--bg-surface", hex: "#0B0E0D", role: "Elevated card / wave surface" },
  { name: "--bg-glass", hex: "rgba(255,255,255,0.03)", role: "Translucent glass panels" },
  { name: "--border-subtle", hex: "rgba(255,255,255,0.08)", role: "1px hairline dividers" },
  { name: "--border-glow", hex: "rgba(167,243,208,0.72)", role: "Active/hovered column rim" },
  { name: "--accent-emerald", hex: "#10B981", role: "Gains, ribbons, radial glow" },
  { name: "--accent-mint", hex: "#34D399", role: "Primary highlights & numbers" },
  { name: "--loss", hex: "#FB7185", role: "Single loss token (text & chart)" },
  { name: "--text-primary", hex: "#F8FAFC", role: "Headings & primary values" },
  { name: "--text-muted", hex: "#94A3B8", role: "Labels & secondary copy" },
];

export default function DesignSystemPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      <header className="border-b border-[var(--border-subtle)] pb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-mint)]">
          Step A — Design System Tokens
        </p>
        <h1 className="hero-glow-text mt-2 text-4xl font-medium tracking-[-0.03em] text-white">
          MarketPulse AI Design Language
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
          Obsidian surfaces, emerald/mint luminance, Inter Tight display &amp; UI typography, and
          JetBrains Mono tabular numerals. Signature animated components arrive in Step B.
        </p>
      </header>

      {/* Color Swatches */}
      <section className="space-y-4">
        <h2 className="text-lg font-medium tracking-tight text-white">Color &amp; Surface Tokens</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {COLOR_TOKENS.map((t) => (
            <div
              key={t.name}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
            >
              <div
                className="h-12 w-full rounded-lg border border-white/10"
                style={{ background: `var(${t.name})` }}
              />
              <div className="mt-2.5 font-mono text-xs font-medium text-white">{t.name}</div>
              <div className="font-mono text-[11px] text-[var(--text-muted)]">{t.hex}</div>
              <div className="mt-1 text-[11px] text-slate-400">{t.role}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography & Tabular Numerals */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-6 backdrop-blur-md">
          <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Typography (Inter Tight)
          </h2>
          <div className="mt-4 space-y-3">
            <div className="hero-glow-text text-4xl font-medium tracking-[-0.03em] text-white">
              Beyond Numbers. Into Intelligence.
            </div>
            <div className="text-xl font-medium tracking-[-0.02em] text-slate-100">
              Section Heading — Tight Grotesque
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              Body copy uses Inter Tight with clean contrast (WCAG AA) over obsidian surfaces.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-6 backdrop-blur-md">
          <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Numeric Formatting &amp; Semantic States
          </h2>
          <div className="mt-4 space-y-3 font-mono tabular-nums text-sm">
            <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
              <span className="text-slate-300">NIFTY 50 (Index = Points)</span>
              <span className="font-semibold text-white">24,677.80</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
              <span className="text-slate-300">RELIANCE.NS (Gain)</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-mint)]">
                <ArrowUpRight className="h-4 w-4" /> ₹1,312.40 (+1.84%)
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[var(--loss-border)] bg-[var(--loss-soft)] px-3 py-2">
              <span className="text-slate-200">TSLA (Loss via --loss)</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--loss)]">
                <ArrowDownRight className="h-4 w-4" /> $342.10 (-2.17%)
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-sans">
              <span className="text-xs text-slate-300">
                Info-dot contrast (0.55 opacity + focus ring)
              </span>
              <button
                type="button"
                aria-label="Metric explanation"
                className="rounded-full p-1 text-white/55 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)]"
              >
                <Info className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
