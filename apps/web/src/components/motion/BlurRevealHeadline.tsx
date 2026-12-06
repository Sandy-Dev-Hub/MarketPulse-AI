"use client";

import { cn } from "@/lib/utils";

interface BlurRevealHeadlineProps {
  words: { text: string; highlight?: boolean }[];
  revealed: boolean;
  className?: string;
}

export function BlurRevealHeadline({
  words,
  revealed,
  className,
}: BlurRevealHeadlineProps) {
  return (
    <h1
      className={cn(
        "hero-glow-text text-4xl font-light tracking-[-0.025em] text-white sm:text-6xl",
        className
      )}
    >
      {words.map((word, idx) => (
        <span
          key={`${word.text}-${idx}`}
          className={cn(
            "inline-block transition-all duration-500 ease-out",
            revealed ? "translate-y-0 opacity-100 blur-0" : "translate-y-2 opacity-0 blur-[8px]",
            word.highlight &&
              "bg-gradient-to-r from-[#d1fae5] via-[#6ee7b7] to-[#34d399] bg-clip-text text-transparent"
          )}
          style={{
            transitionDelay: revealed ? `${idx * 90}ms` : "0ms",
          }}
        >
          {word.text}
          {idx < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </h1>
  );
}
