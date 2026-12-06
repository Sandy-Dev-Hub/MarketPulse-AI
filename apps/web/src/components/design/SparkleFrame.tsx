import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SparkleFrameProps {
  children: ReactNode;
  className?: string;
}

export function SparkleFrame({ children, className }: SparkleFrameProps) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-6 backdrop-blur-md",
        className
      )}
    >
      {/* Corner anchor dots */}
      <span
        aria-hidden="true"
        className="absolute -left-1 -top-1 h-2 w-2 rounded-full bg-slate-200/80 shadow-[0_0_8px_rgba(255,255,255,0.6)]"
      />
      <span
        aria-hidden="true"
        className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-slate-200/80 shadow-[0_0_8px_rgba(255,255,255,0.6)]"
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-1 -left-1 h-2 w-2 rounded-full bg-slate-200/80 shadow-[0_0_8px_rgba(255,255,255,0.6)]"
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-1 -right-1 h-2 w-2 rounded-full bg-slate-200/80 shadow-[0_0_8px_rgba(255,255,255,0.6)]"
      />

      {/* Ambient sparkle dots */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-10 top-6 h-1 w-1 rounded-full bg-emerald-200/70 shadow-[0_0_6px_rgba(110,231,183,0.9)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-14 top-8 h-1 w-1 rounded-full bg-white/70 shadow-[0_0_6px_rgba(255,255,255,0.8)]"
      />

      {children}
    </div>
  );
}
