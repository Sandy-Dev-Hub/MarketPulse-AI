import { cn } from "@/lib/utils";

export interface FloatingMetric {
  id: string;
  label: string;
  value: number;
  unit?: string;
  tier: "fg" | "mid" | "bg";
  top: string;
  left: string;
}

const DEFAULT_METRICS: FloatingMetric[] = [
  { id: "m1", label: "RELIANCE.NS", value: 1.84, unit: "%", tier: "fg", top: "18%", left: "72%" },
  { id: "m2", label: "TSLA", value: -2.17, unit: "%", tier: "fg", top: "64%", left: "80%" },
  { id: "m3", label: "TCS.NS", value: 0.92, unit: "%", tier: "mid", top: "30%", left: "16%" },
  { id: "m4", label: "NVDA", value: 3.14, unit: "%", tier: "mid", top: "74%", left: "24%" },
  { id: "m5", label: "RSI", value: 62.4, unit: "", tier: "bg", top: "24%", left: "48%" },
  { id: "m6", label: "VOL", value: 2.1, unit: "x", tier: "bg", top: "78%", left: "58%" },
];

interface LiveNumberFieldProps {
  items?: FloatingMetric[];
  className?: string;
}

export function LiveNumberField({
  items = DEFAULT_METRICS,
  className,
}: LiveNumberFieldProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden select-none", className)}
    >
      {items.map((item, idx) => {
        const isNegative = item.value < 0;
        const sign = isNegative ? "-" : item.unit === "%" ? "+" : "";
        const arrow = item.unit === "%" ? (isNegative ? "▼ " : "▲ ") : "";
        const formatted = `${arrow}${sign}${Math.abs(item.value).toFixed(item.unit === "x" ? 1 : 2)}${item.unit ?? ""}`;

        const tierClasses =
          item.tier === "fg"
            ? "text-base sm:text-lg font-medium opacity-95"
            : item.tier === "mid"
              ? "text-xs sm:text-sm font-normal opacity-70"
              : "text-[11px] font-normal opacity-40 blur-[0.4px]";

        return (
          <div
            key={item.id}
            className={cn("absolute font-mono tabular-nums tracking-tight", tierClasses)}
            style={{
              top: item.top,
              left: item.left,
              color: isNegative ? "var(--loss)" : "var(--accent-mint)",
              textShadow: isNegative
                ? "0 0 12px rgba(251, 113, 133, 0.35)"
                : "0 0 12px rgba(52, 211, 153, 0.45)",
              animation: `floatSubtle ${6 + (idx % 3) * 2}s ease-in-out infinite`,
              animationDelay: `${idx * 0.6}s`,
            }}
          >
            <span className="mr-1.5 text-[10px] uppercase tracking-wider text-slate-400/80">
              {item.label}
            </span>
            {formatted}
          </div>
        );
      })}
    </div>
  );
}
