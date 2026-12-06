"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface RibbonFieldProps {
  className?: string;
  speedMultiplier?: number;
  paused?: boolean;
}

export function RibbonField({
  className,
  speedMultiplier = 1,
  paused = false,
}: RibbonFieldProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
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

  const isPlaying = inView && !paused;
  const duration = Math.max(4, 24 / Math.max(0.25, speedMultiplier));

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      {/* Mobile / low-power static gradient fallback */}
      <div
        className="absolute inset-0 md:hidden"
        style={{
          background:
            "radial-gradient(ellipse at 65% 35%, rgba(16, 185, 129, 0.16), transparent 60%), radial-gradient(ellipse at 25% 75%, rgba(52, 211, 153, 0.1), transparent 55%)",
        }}
      />

      {/* Desktop SVG Ribbons */}
      <svg
        viewBox="0 0 1200 620"
        preserveAspectRatio="xMidYMid slice"
        className="hidden h-full w-full md:block"
      >
        <defs>
          <filter id="mp-ribbon-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="mp-core-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#a7f3d0" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="mp-sec-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#059669" stopOpacity="0.2" />
            <stop offset="55%" stopColor="#10b981" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0.35" />
          </linearGradient>
        </defs>

        {/* Background blurred depth ribbon (upper-left) */}
        <g opacity="0.45" style={{ filter: "blur(0.8px)" }}>
          <path
            d="M -40 420 C 120 320, 140 160, 320 140 C 480 122, 540 40, 620 -30"
            fill="none"
            stroke="url(#mp-sec-grad)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M -40 420 C 120 320, 140 160, 320 140 C 480 122, 540 40, 620 -30"
            fill="none"
            stroke="#34d399"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeDasharray="10 14"
            style={{
              animation: `ribbonFlow ${duration * 1.4}s linear infinite`,
              animationPlayState: isPlaying ? "running" : "paused",
            }}
          />
        </g>

        {/* Lower-right emerald multi-strand ribbon */}
        <g opacity="0.65">
          <path
            d="M 280 640 C 420 500, 620 530, 740 410 C 860 290, 960 160, 1240 200"
            fill="none"
            stroke="url(#mp-sec-grad)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 280 640 C 420 500, 620 530, 740 410 C 860 290, 960 160, 1240 200"
            fill="none"
            stroke="#6ee7b7"
            strokeOpacity="0.5"
            strokeWidth="1.5"
            strokeDasharray="16 18"
            style={{
              animation: `ribbonFlow ${duration * 1.15}s linear infinite`,
              animationPlayState: isPlaying ? "running" : "paused",
            }}
          />
        </g>

        {/* Primary Foreground Ribbon: mesh sheath + luminous white core */}
        <g filter="url(#mp-ribbon-glow)">
          {/* Outer mesh rails */}
          <path
            d="M 110 640 C 190 470, 290 360, 480 390 C 660 418, 720 260, 790 150 C 860 40, 1020 55, 1240 10"
            fill="none"
            stroke="#10b981"
            strokeOpacity="0.32"
            strokeWidth="26"
            strokeLinecap="round"
          />
          {/* Cross-rib lattice via dashed wide stroke */}
          <path
            d="M 110 640 C 190 470, 290 360, 480 390 C 660 418, 720 260, 790 150 C 860 40, 1020 55, 1240 10"
            fill="none"
            stroke="#a7f3d0"
            strokeOpacity="0.35"
            strokeWidth="22"
            strokeDasharray="2 10"
            style={{
              animation: `ribbonFlow ${duration}s linear infinite`,
              animationPlayState: isPlaying ? "running" : "paused",
            }}
          />
          {/* Crisp white luminous spine */}
          <path
            d="M 110 640 C 190 470, 290 360, 480 390 C 660 418, 720 260, 790 150 C 860 40, 1020 55, 1240 10"
            fill="none"
            stroke="url(#mp-core-grad)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}
