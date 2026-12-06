import { cn } from "@/lib/utils";

interface AuroraConesProps {
  className?: string;
}

/**
 * Pre-softened multi-stop radial gradients animated ONLY with transform + opacity
 * (0.45-0.68 peak opacity, no live CSS blur filters) for 60fps GPU compositing.
 */
export function AuroraCones({ className }: AuroraConesProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      {/* Mobile / low-power single static cone */}
      <div
        className="absolute inset-x-0 top-0 h-[72%] md:hidden"
        style={{
          background:
            "radial-gradient(ellipse 80% 65% at 50% 0%, rgba(52, 211, 153, 0.48) 0%, rgba(16, 185, 129, 0.18) 45%, transparent 78%)",
        }}
      />

      {/* Desktop layered pre-softened cones (must have inset-0 so absolute children aren't clipped) */}
      <div className="hidden md:block absolute inset-0">
        {/* Left diagonal light beam */}
        <div
          className="absolute -top-32 left-[8%] h-[620px] w-[520px] -rotate-[22deg]"
          style={{
            background:
              "radial-gradient(ellipse 46% 85% at 50% 0%, rgba(74, 222, 128, 0.48) 0%, rgba(16, 185, 129, 0.18) 44%, transparent 76%)",
            animation: "auroraDriftA 11s ease-in-out infinite",
          }}
        />
        {/* Center primary aurora cone */}
        <div
          className="absolute -top-24 left-1/2 h-[640px] w-[620px]"
          style={{
            background:
              "radial-gradient(ellipse 48% 86% at 50% 0%, rgba(110, 231, 183, 0.56) 0%, rgba(16, 185, 129, 0.22) 48%, transparent 78%)",
            animation: "auroraDriftB 14s ease-in-out infinite",
          }}
        />
        {/* Right diagonal light beam */}
        <div
          className="absolute -top-32 right-[6%] h-[580px] w-[480px] rotate-[22deg]"
          style={{
            background:
              "radial-gradient(ellipse 46% 85% at 50% 0%, rgba(52, 211, 153, 0.45) 0%, rgba(5, 150, 105, 0.16) 44%, transparent 76%)",
            animation: "auroraDriftA 13s ease-in-out infinite reverse",
          }}
        />
      </div>
    </div>
  );
}
