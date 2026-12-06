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
    let barStepIdx = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      const count = width < 640 ? 18 : width < 1024 ? 26 : 36;
      // Keep 2 extra off-screen buffer bars so continuous scroll never leaves a gap
      bars = source.getInitialBars(count + 2);
      barStepIdx = count + 2;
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
    let prevFrameTs = startTs;
    let scrollPx = 0;
    let fpsFrames = 0;
    let fpsLastReport = startTs;

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);

      if (!inView || document.visibilityState === "hidden") {
        prevFrameTs = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0, (now - prevFrameTs) / 1000));
      prevFrameTs = now;

      fpsFrames += 1;
      if (now - fpsLastReport >= 1000) {
        const fps = Math.round((fpsFrames * 1000) / (now - fpsLastReport));
        canvas.setAttribute("data-fps", String(fps));
        fpsFrames = 0;
        fpsLastReport = now;
      }

      const elapsed = now - startTs;
      const buildProgress =
        reducedMotion || introRef.current ? 1 : Math.min(1, elapsed / 1400);
      const easedBuild = 1 - Math.pow(1 - buildProgress, 3);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (bars.length < 3) return;

      const visibleCount = bars.length - 2;
      const step = width / visibleCount;
      const bodyW = Math.max(7, Math.min(11, step * 0.36));

      // Continuous smooth conveyor scroll (no snap/repeat!)
      if (!reducedMotion) {
        scrollPx += dt * 16; // 16px/sec steady flow
        while (scrollPx >= step) {
          scrollPx -= step;
          bars.shift();
          bars.push(source.nextBar(bars[bars.length - 1], barStepIdx++));
        }
      }

      let minPrice = Infinity;
      let maxPrice = -Infinity;
      for (const b of bars) {
        if (b.low < minPrice) minPrice = b.low;
        if (b.high > maxPrice) maxPrice = b.high;
      }
      const pad = Math.max(3, (maxPrice - minPrice) * 0.1);
      minPrice -= pad;
      maxPrice += pad;
      const range = Math.max(1, maxPrice - minPrice);

      const parallaxShift = reducedMotion ? 0 : pointerRef.current * 10;
      const bandTop = height * 0.08;
      const bandHeight = height * 0.78;

      for (let i = 0; i < bars.length; i++) {
        const bar = bars[i];
        const itemProgress =
          easedBuild >= 1
            ? 1
            : Math.max(0, Math.min(1, easedBuild * 1.35 - (i / bars.length) * 0.35));

        const x = i * step + step * 0.5 - scrollPx + parallaxShift;
        if (x < -step || x > width + step) continue;

        const mapY = (p: number) =>
          bandTop + bandHeight - ((p - minPrice) / range) * bandHeight * itemProgress;

        const yHigh = mapY(bar.high);
        const yLow = mapY(bar.low);
        const yOpen = mapY(bar.open);
        const yClose = mapY(bar.close);

        const top = Math.min(yOpen, yClose);
        const bodyH = Math.max(12, Math.abs(yOpen - yClose));

        // Dim center candles subtly behind the CTA buttons so contrast stays high
        const centerDist = Math.abs(x - width / 2) / (width * 0.5);
        const centerFade = Math.min(1, 0.18 + centerDist * 0.95);
        const isUp = bar.close >= bar.open;

        if (bar.ghost) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.12 * centerFade})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, yHigh);
          ctx.lineTo(x, yLow);
          ctx.stroke();
          ctx.strokeRect(x - bodyW / 2, top, bodyW, bodyH);
        } else {
          const color = isUp
            ? `rgba(52, 211, 153, ${0.92 * centerFade})`
            : `rgba(251, 113, 133, ${0.55 * centerFade})`;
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
      className={cn("pointer-events-none h-36 w-full sm:h-44", className)}
    />
  );
}
