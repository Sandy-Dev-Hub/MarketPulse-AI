import { cn } from "@/lib/utils";

interface HeroGridBracketProps {
  className?: string;
}

/**
 * Centered 5x4 hairline grid with a glowing emerald L-bracket tracing grid lines
 * behind the upper-center headline area.
 */
export function HeroGridBracket({ className }: HeroGridBracketProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute left-1/2 top-12 h-[220px] w-[264px] -translate-x-1/2 overflow-hidden sm:top-14",
        className
      )}
      style={{
        backgroundImage: `
          linear-gradient(to right, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 1px, transparent 1px)
        `,
        backgroundSize: "44px 44px",
        maskImage: "radial-gradient(ellipse at center, black 45%, transparent 85%)",
        WebkitMaskImage: "radial-gradient(ellipse at center, black 45%, transparent 85%)",
      }}
    >
      {/* Illuminated L-bracket sliding smoothly along the 44px grid intersections */}
      <svg
        viewBox="0 0 88 88"
        className="absolute left-[44px] top-[44px] h-[88px] w-[88px]"
        style={{
          animation: "bracketSlide 7s ease-in-out infinite",
          filter: "drop-shadow(0 0 8px rgba(52, 211, 153, 0.85))",
        }}
      >
        <path
          d="M 0 0 L 0 44 L 44 44 L 44 88"
          fill="none"
          stroke="#34d399"
          strokeWidth="1.75"
          strokeLinecap="square"
        />
      </svg>
    </div>
  );
}
