"use client";

import { cn } from "@/lib/utils";

interface BlurRevealHeadlineProps {
  lines: { text: string; highlight?: boolean }[][];
  revealed: boolean;
  className?: string;
}

export function BlurRevealHeadline({
  lines,
  revealed,
  className,
}: BlurRevealHeadlineProps) {
  let wordCounter = 0;

  return (
    <h1
      className={cn(
        "hero-glow-text text-4xl font-light leading-[1.08] tracking-[-0.025em] text-white sm:text-6xl",
        className
      )}
    >
      {lines.map((line, lineIdx) => (
        <span key={lineIdx} className="block">
          {line.map((word, idx) => {
            const delay = wordCounter++ * 90;
            return (
              <span
                key={`${word.text}-${idx}`}
                className={cn(
                  "inline-block transition-all duration-500 ease-out",
                  revealed
                    ? "translate-y-0 opacity-100 blur-0"
                    : "translate-y-2 opacity-0 blur-[8px]",
                  word.highlight &&
                    "bg-gradient-to-r from-[#ffffff] via-[#a7f3d0] to-[#34d399] bg-clip-text text-transparent"
                )}
                style={{
                  transitionDelay: revealed ? `${delay}ms` : "0ms",
                }}
              >
                {word.text}
                {idx < line.length - 1 ? "\u00A0" : ""}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}
