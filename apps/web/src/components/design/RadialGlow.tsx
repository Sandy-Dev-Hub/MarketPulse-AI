import { cn } from "@/lib/utils";

interface RadialGlowProps {
  className?: string;
}

export function RadialGlow({ className }: RadialGlowProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute -z-10 blur-2xl", className)}
      style={{
        background:
          "radial-gradient(ellipse at center, rgba(16, 185, 129, 0.24) 0%, rgba(16, 185, 129, 0.06) 45%, transparent 72%)",
      }}
    />
  );
}
