import { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GlowButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "default" | "holographic" | "emerald";
}

export function GlowButton({
  children,
  className,
  variant = "default",
  type = "button",
  ...props
}: GlowButtonProps) {
  const isHolo = variant === "holographic";

  return (
    <button
      type={type}
      className={cn(
        "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full border px-5 py-2 text-xs font-medium tracking-tight transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]",
        variant === "emerald"
          ? "border-emerald-400/50 bg-emerald-950/40 text-emerald-100 hover:border-emerald-300/80 hover:shadow-[0_0_24px_rgba(16,185,129,0.28)]"
          : isHolo
            ? "border-[#d1fae5]/80 bg-[#0b1110] text-white shadow-[0_0_24px_rgba(110,231,183,0.22)]"
            : "border-white/20 bg-white/[0.04] text-white hover:border-[var(--border-glow)] hover:shadow-[0_0_20px_rgba(110,231,183,0.2)]",
        className
      )}
      {...props}
    >
      {/* Static iridescent conic-gradient base (fallback for prefers-reduced-motion) */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 transition-opacity duration-200",
          isHolo ? "opacity-85 group-hover:opacity-100" : "opacity-0 group-hover:opacity-75"
        )}
        style={{
          background:
            "conic-gradient(from 135deg at 50% 50%, rgba(56,189,248,0.38), rgba(236,72,153,0.34), rgba(250,204,21,0.28), rgba(16,185,129,0.42), rgba(56,189,248,0.38))",
        }}
      />
      {/* Animated shimmer layer (paused/collapsed under prefers-reduced-motion) */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -inset-6 transition-opacity duration-300",
          isHolo ? "opacity-55 group-hover:opacity-80" : "opacity-0 group-hover:opacity-55"
        )}
        style={{
          background:
            "conic-gradient(from 0deg at 50% 50%, transparent 0deg, rgba(255,255,255,0.25) 45deg, rgba(56,189,248,0.3) 90deg, rgba(236,72,153,0.28) 140deg, transparent 220deg)",
          animation: "holoShimmer 6s linear infinite",
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-1.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
        {children}
      </span>
    </button>
  );
}
