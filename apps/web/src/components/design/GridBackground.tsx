import { cn } from "@/lib/utils";

interface GridBackgroundProps {
  className?: string;
  cellSize?: number;
}

export function GridBackground({ className, cellSize = 44 }: GridBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      style={{
        backgroundImage: `
          linear-gradient(to right, var(--grid-line) 1px, transparent 1px),
          linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)
        `,
        backgroundSize: `${cellSize}px ${cellSize}px`,
        maskImage: "radial-gradient(ellipse at center, black 45%, transparent 92%)",
        WebkitMaskImage: "radial-gradient(ellipse at center, black 45%, transparent 92%)",
      }}
    />
  );
}
