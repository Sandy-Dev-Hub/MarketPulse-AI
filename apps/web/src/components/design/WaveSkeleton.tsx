"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface WaveSkeletonProps {
  className?: string;
  height?: number;
  variant?: "chart" | "table" | "card";
  label?: string;
}

export function WaveSkeleton({
  className,
  height,
  variant = "chart",
  label = "Loading market data...",
}: WaveSkeletonProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const resolvedHeight =
    height ?? (variant === "chart" ? 220 : variant === "table" ? 180 : 120);

  return (
    <div
      ref={ref}
      role="status"
      aria-label={label}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]",
        className
      )}
      style={{ height: resolvedHeight }}
    >
      {/* Chart & Card variants show the flowing faint emerald wave line */}
      {variant !== "table" && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex w-[200%] items-center"
          style={{
            animation: "waveDrift 8s linear infinite",
            animationPlayState: inView ? "running" : "paused",
          }}
        >
          <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="h-full w-full">
            <defs>
              <linearGradient id="mp-wave-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.11" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path
              d="M 0 115 C 150 55, 250 165, 400 105 C 550 45, 650 155, 800 100 C 950 45, 1050 160, 1200 115 L 1200 200 L 0 200 Z"
              fill="url(#mp-wave-fill)"
            />
            <path
              d="M 0 115 C 150 55, 250 165, 400 105 C 550 45, 650 155, 800 100 C 950 45, 1050 160, 1200 115"
              fill="none"
              stroke="rgba(52, 211, 153, 0.22)"
              strokeWidth="1.75"
            />
          </svg>
        </div>
      )}

      {/* Table variant uses shimmering bars only */}
      {variant === "table" && (
        <div aria-hidden="true" className="relative z-10 flex h-full flex-col justify-center space-y-3 p-5">
          <div className="h-3 w-1/3 animate-pulse rounded bg-white/[0.06]" />
          <div className="h-3 w-full animate-pulse rounded bg-white/[0.05]" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-white/[0.04]" />
          <div className="h-3 w-4/6 animate-pulse rounded bg-white/[0.03]" />
        </div>
      )}

      {variant === "card" && (
        <div aria-hidden="true" className="relative z-10 flex h-full flex-col justify-between p-4">
          <div className="h-3 w-24 rounded bg-white/[0.06]" />
          <div className="h-6 w-32 rounded bg-white/[0.05]" />
        </div>
      )}
      <span className="sr-only">{label}</span>
    </div>
  );
}
