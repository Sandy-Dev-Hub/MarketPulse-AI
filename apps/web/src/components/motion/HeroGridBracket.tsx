import { cn } from "@/lib/utils";

interface HeroGridBracketProps {
  className?: string;
}

/**
 * Centered 6x3 hairline grid with a glowing emerald snake-style line that
 * continuously traces along the 44px grid intersections.
 */
export function HeroGridBracket({ className }: HeroGridBracketProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none relative mx-auto h-[132px] w-[264px] overflow-hidden",
        className
      )}
      style={{
        backgroundImage: `
          linear-gradient(to right, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 1px, transparent 1px)
        `,
        backgroundSize: "44px 44px",
        maskImage: "radial-gradient(ellipse at center, black 48%, transparent 90%)",
        WebkitMaskImage: "radial-gradient(ellipse at center, black 48%, transparent 90%)",
      }}
    >
      <svg
        viewBox="0 0 264 132"
        className="absolute inset-0 h-full w-full"
        style={{
          filter: "drop-shadow(0 0 8px rgba(52, 211, 153, 0.9))",
        }}
      >
        <defs>
          <linearGradient id="mp-snake-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#6ee7b7" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
        {/* Closed grid-aligned path (perimeter = 528px) traced like Snake */}
        <path
          d="M 44 44 L 132 44 L 132 0 L 220 0 L 220 88 L 132 88 L 132 132 L 44 132 Z"
          fill="none"
          stroke="url(#mp-snake-grad)"
          strokeWidth="2"
          strokeLinecap="square"
          strokeLinejoin="miter"
          strokeDasharray="110 418"
          style={{
            animation: "snakeTrace 5.5s linear infinite",
          }}
        />
      </svg>
    </div>
  );
}
