import { cn } from "@/lib/utils";

interface WaveSkeletonProps {
  className?: string;
  height?: number;
  label?: string;
}

export function WaveSkeleton({
  className,
  height = 220,
  label = "Loading market data...",
}: WaveSkeletonProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]",
        className
      )}
      style={{ height }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 flex w-[200%] items-center"
        style={{ animation: "waveDrift 8s linear infinite" }}
      >
        <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="h-full w-full">
          <path
            d="M 0 110 C 150 40, 250 170, 400 100 C 550 30, 650 160, 800 95 C 950 35, 1050 165, 1200 110 L 1200 200 L 0 200 Z"
            fill="var(--wave-ambient)"
          />
          <path
            d="M 0 110 C 150 40, 250 170, 400 100 C 550 30, 650 160, 800 95 C 950 35, 1050 165, 1200 110"
            fill="none"
            stroke="rgba(52, 211, 153, 0.22)"
            strokeWidth="2"
          />
        </svg>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
