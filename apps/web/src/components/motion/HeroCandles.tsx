"use client";

import { useEffect, useRef } from "react";
import { CandleBar, CandleSource, SeededCandleSource } from "@/lib/ohlcGenerator";
import { cn } from "@/lib/utils";

interface HeroCandlesProps {
  source?: CandleSource;
  introComplete?: boolean;
  pointerOffsetX?: number;
  className?: string;
}

const DEFAULT_SOURCE = new SeededCandleSource();

export function HeroCandles({
  source = DEFAULT_SOURCE,
  introComplete = false,
  pointerOffsetX = 0,
  className,
}: HeroCandlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef(pointerOffsetX);
  const introRef = useRef(introComplete);

  useEffect(() => {
    pointerRef.current = pointerOffsetX;
  }, [pointerOffsetX]);

  useEffect(() => {
    introRef.current = introComplete;
  }, [introComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let bars: CandleBar[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      const count = width < 640 ? 20 : width < 1024 ? 30 : 42;
      bars = source.getInitialBars(count);
    };

    resize();
    window.addEventListener("resize", resize);

    let inView = true;
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((e) => e.isIntersecting);
            },
            { threshold: 0.05 }
          )
        : null;
    io?.observe(canvas);

    let rafId = 0;
    const startTs = performance.now();
    let lastTickTs = startTs;
    let tickStep = 1;
    let fpsFrames = 0;
    let fpsLastReport = startTs;

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);

      if (!inView || document.visibilityState === "hidden") {
        return;
      }

      fpsFrames += 1;
      if (now - fpsLastReport >= 1000) {
        const fps = Math.round((fpsFrames * 1000) / (now - fpsLastReport));
        canvas.setAttribute("data-fps", String(fps));
        fpsFrames = 0;
        fpsLastReport = now;
      }

      // Live tick update on rightmost active candle every 1.2s
      if (!reducedMotion && now - lastTickTs >= 1200 && bars.length > 0) {
        const lastIdx = bars.length - 1;
        bars[lastIdx] = source.nextTick(bars[lastIdx], tickStep++);
        lastTickTs = now;
      }

      const elapsed = now - startTs;
      const buildProgress =
        reducedMotion || introRef.current ? 1 : Math.min(1, elapsed / 1400);
      const easedBuild = 1 - Math.pow(1 - buildProgress, 3);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (bars.length === 0) return;

      // Auto-fit price range to the generated bars so candle bodies have bold 14-38px height
      let minPrice = Infinity;
      let maxPrice = -Infinity;
      for (const b of bars) {
        if (b.low < minPrice) minPrice = b.low;
        if (b.high > maxPrice) maxPrice = b.high;
      }
      const pad = Math.max(4, (maxPrice - minPrice) * 0.12);
      minPrice -= pad;
      maxPrice += pad;
      const range = Math.max(1, maxPrice - minPrice);
      const step = width / bars.length;
      const bodyW = Math.max(5, Math.min(10, step * 0.42));
      const parallaxShift = reducedMotion ? 0 : pointerRef.current * 8;

      for (let i = 0; i < bars.length; i++) {
        const bar = bars[i];
        // Stagger left-to-right slightly during initial build-in
        const itemProgress =
          easedBuild >= 1
            ? 1
            : Math.max(0, Math.min(1, (easedBuild * 1.35) - (i / bars.length) * 0.35));

        const x = i * step + step * 0.5 + parallaxShift;
        const baseY = height - 8;
        const usableH = height - 18;
        const yHigh = baseY - ((bar.high - minPrice) / range) * usableH * itemProgress;
        const yLow = baseY - ((bar.low - minPrice) / range) * usableH * itemProgress;
        const yOpen = baseY - ((bar.open - minPrice) / range) * usableH * itemProgress;
        const yClose = baseY - ((bar.close - minPrice) / range) * usableH * itemProgress;

        const top = Math.min(yOpen, yClose);
        const rawH = Math.abs(yOpen - yClose);
        const bodyH = Math.max(6, rawH);

        // Dim center candles subtly behind the CTA buttons so contrast stays high
        const centerDist = Math.abs(x - width / 2) / (width * 0.5);
        const centerFade = Math.min(1, 0.22 + centerDist * 0.95);
        const isUp = bar.close >= bar.open;

        if (bar.ghost) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 * centerFade})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, yHigh);
          ctx.lineTo(x, yLow);
          ctx.stroke();
          ctx.strokeRect(x - bodyW / 2, top, bodyW, bodyH);
        } else {
          const color = isUp
            ? `rgba(52, 211, 153, ${0.88 * centerFade})`
            : `rgba(251, 113, 133, ${0.85 * centerFade})`;
          ctx.strokeStyle = color;
          ctx.fillStyle = color;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(x, yHigh);
          ctx.lineTo(x, yLow);
          ctx.stroke();

          ctx.beginPath();
          ctx.roundRect(x - bodyW / 2, top, bodyW, bodyH, 2);
          ctx.fill();
        }
      }

      if (reducedMotion) {
        cancelAnimationFrame(rafId);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      io?.disconnect();
    };
  }, [source]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="hero-candles"
      className={cn("pointer-events-none h-40 w-full sm:h-48", className)}
    />
  );
}
