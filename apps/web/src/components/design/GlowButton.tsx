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
  return (
    <button
      type={type}
      className={cn(
        "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full border px-5 py-2 text-xs font-medium tracking-tight transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mint)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]",
        variant === "emerald"
          ? "border-emerald-400/45 bg-emerald-950/35 text-emerald-200 hover:border-emerald-300/80 hover:shadow-[0_0_24px_rgba(16,185,129,0.28)]"
          : "border-white/20 bg-white/[0.03] text-white hover:border-[var(--border-glow)] hover:shadow-[0_0_22px_rgba(110,231,183,0.22)]",
        className
      )}
      {...props}
    >
      {/* Holographic conic-gradient sheen on hover (or permanent when variant="holographic") */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 transition-opacity duration-300",
          variant === "holographic" ? "opacity-85" : "opacity-0 group-hover:opacity-80"
        )}
        style={{
          background:
            "conic-gradient(from 140deg at 50% 50%, rgba(16,185,129,0.32), rgba(56,189,248,0.28), rgba(236,72,153,0.24), rgba(250,204,21,0.2), rgba(16,185,129,0.32))",
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </button>
  );
}
