import { cn } from "@/lib/utils";

interface HeroGridBracketProps {
  className?: string;
}

/**
 * Centered 5x3 hairline grid with glowing emerald L-bracket positioned ABOVE
 * the hero headline near the tagline pill so it never overlaps text.
 */
export function HeroGridBracket({ className }: HeroGridBracketProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none relative mx-auto h-[120px] w-[264px] overflow-hidden",
        className
      )}
      style={{
        backgroundImage: `
          linear-gradient(to right, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 1px, transparent 1px)
        `,
        backgroundSize: "44px 44px",
        maskImage: "radial-gradient(ellipse at center, black 45%, transparent 88%)",
        WebkitMaskImage: "radial-gradient(ellipse at center, black 45%, transparent 88%)",
      }}
    >
      <svg
        viewBox="0 0 88 88"
        className="absolute left-[44px] top-[18px] h-[88px] w-[88px]"
        style={{
          animation: "bracketSlide 7s ease-in-out infinite",
          filter: "drop-shadow(0 0 8px rgba(52, 211, 153, 0.88))",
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
