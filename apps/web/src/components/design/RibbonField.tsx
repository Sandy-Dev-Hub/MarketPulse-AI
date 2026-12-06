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

      {/* Full-bleed Desktop SVG Ribbons (4 S-curve strands with mesh core & depth blur) */}
      <svg
        viewBox="0 0 1440 680"
        preserveAspectRatio="xMidYMid slice"
        className="hidden h-full w-full md:block"
      >
        <defs>
          <filter id="mp-ribbon-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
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
            <stop offset="0%" stopColor="#059669" stopOpacity="0.18" />
            <stop offset="55%" stopColor="#10b981" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0.35" />
          </linearGradient>
        </defs>

        {/* Strand 1: Far background blurred emerald strand */}
        <g opacity="0.4" style={{ filter: "blur(1px)" }}>
          <path
            d="M -60 470 C 140 350, 180 180, 390 150 C 570 125, 640 45, 760 -40"
            fill="none"
            stroke="url(#mp-sec-grad)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M -60 470 C 140 350, 180 180, 390 150 C 570 125, 640 45, 760 -40"
            fill="none"
            stroke="#34d399"
            strokeOpacity="0.32"
            strokeWidth="1.2"
            strokeDasharray="10 14"
            style={{
              animation: `ribbonFlow ${duration * 1.45}s linear infinite`,
              animationPlayState: isPlaying ? "running" : "paused",
            }}
          />
        </g>

        {/* Strand 2: Upper-right thin parallel emerald strand */}
        <g opacity="0.52">
          <path
            d="M 480 -30 C 660 80, 740 220, 960 205 C 1150 192, 1290 90, 1500 50"
            fill="none"
            stroke="#10b981"
            strokeOpacity="0.45"
            strokeWidth="2"
          />
          <path
            d="M 495 -20 C 675 90, 755 230, 975 215 C 1165 202, 1305 100, 1515 60"
            fill="none"
            stroke="#34d399"
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />
        </g>

        {/* Strand 3: Lower-right emerald multi-strand ribbon */}
        <g opacity="0.65">
          <path
            d="M 320 700 C 490 540, 710 560, 860 420 C 1010 280, 1140 165, 1490 215"
            fill="none"
            stroke="url(#mp-sec-grad)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 320 700 C 490 540, 710 560, 860 420 C 1010 280, 1140 165, 1490 215"
            fill="none"
            stroke="#6ee7b7"
            strokeOpacity="0.48"
            strokeWidth="1.4"
            strokeDasharray="16 18"
            style={{
              animation: `ribbonFlow ${duration * 1.15}s linear infinite`,
              animationPlayState: isPlaying ? "running" : "paused",
            }}
          />
        </g>

        {/* Strand 4: Primary Foreground Ribbon (white wireframe mesh core + outer rails) */}
        <g filter="url(#mp-ribbon-glow)">
          <path
            d="M 120 700 C 210 510, 340 390, 560 420 C 770 448, 860 270, 940 155 C 1020 40, 1210 55, 1490 10"
            fill="none"
            stroke="#10b981"
            strokeOpacity="0.3"
            strokeWidth="26"
            strokeLinecap="round"
          />
          <path
            d="M 120 700 C 210 510, 340 390, 560 420 C 770 448, 860 270, 940 155 C 1020 40, 1210 55, 1490 10"
            fill="none"
            stroke="#a7f3d0"
            strokeOpacity="0.36"
            strokeWidth="20"
            strokeDasharray="2 10"
            style={{
              animation: `ribbonFlow ${duration}s linear infinite`,
              animationPlayState: isPlaying ? "running" : "paused",
            }}
          />
          <path
            d="M 120 700 C 210 510, 340 390, 560 420 C 770 448, 860 270, 940 155 C 1020 40, 1210 55, 1490 10"
            fill="none"
            stroke="url(#mp-core-grad)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}
