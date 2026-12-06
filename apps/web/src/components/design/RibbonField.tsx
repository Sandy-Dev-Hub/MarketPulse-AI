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

      {/* Full-bleed Desktop SVG Ribbons (5 strands, denser mesh core, routed around center headline) */}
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
            <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#a7f3d0" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="mp-sec-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#059669" stopOpacity="0.18" />
            <stop offset="55%" stopColor="#10b981" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0.35" />
          </linearGradient>
        </defs>

        {/* Strand 1: Far background blurred emerald strand (upper-left) */}
        <g opacity="0.4" style={{ filter: "blur(1px)" }}>
          <path
            d="M -60 470 C 120 330, 180 150, 390 120 C 570 95, 650 35, 780 -40"
            fill="none"
            stroke="url(#mp-sec-grad)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M -60 470 C 120 330, 180 150, 390 120 C 570 95, 650 35, 780 -40"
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

        {/* Strand 2 & 3: Upper-right parallel thin emerald strands */}
        <g opacity="0.52">
          <path
            d="M 520 -30 C 700 60, 780 175, 990 165 C 1180 155, 1310 75, 1500 40"
            fill="none"
            stroke="#10b981"
            strokeOpacity="0.45"
            strokeWidth="1.8"
          />
          <path
            d="M 535 -20 C 715 70, 795 185, 1005 175 C 1195 165, 1325 85, 1515 50"
            fill="none"
            stroke="#34d399"
            strokeOpacity="0.28"
            strokeWidth="1.1"
          />
        </g>

        {/* Strand 4: Lower-right multi-strand emerald ribbon */}
        <g opacity="0.62">
          <path
            d="M 300 700 C 480 565, 710 580, 880 465 C 1030 365, 1170 215, 1500 250"
            fill="none"
            stroke="url(#mp-sec-grad)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 310 710 C 490 575, 720 590, 890 475 C 1040 375, 1180 225, 1510 260"
            fill="none"
            stroke="#10b981"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
          <path
            d="M 300 700 C 480 565, 710 580, 880 465 C 1030 365, 1170 215, 1500 250"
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

        {/* Strand 5: Primary Foreground Ribbon — routed below center headline (y~495) then sweeping up-right */}
        <g filter="url(#mp-ribbon-glow)">
          <path
            d="M 90 700 C 200 540, 380 485, 620 505 C 860 525, 960 320, 1050 185 C 1140 50, 1280 55, 1500 10"
            fill="none"
            stroke="#10b981"
            strokeOpacity="0.3"
            strokeWidth="26"
            strokeLinecap="round"
          />
          {/* Denser wireframe mesh cross-ribs */}
          <path
            d="M 90 700 C 200 540, 380 485, 620 505 C 860 525, 960 320, 1050 185 C 1140 50, 1280 55, 1500 10"
            fill="none"
            stroke="#a7f3d0"
            strokeOpacity="0.42"
            strokeWidth="22"
            strokeDasharray="1.5 6"
            style={{
              animation: `ribbonFlow ${duration}s linear infinite`,
              animationPlayState: isPlaying ? "running" : "paused",
            }}
          />
          {/* Crisp white luminous spine */}
          <path
            d="M 90 700 C 200 540, 380 485, 620 505 C 860 525, 960 320, 1050 185 C 1140 50, 1280 55, 1500 10"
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
