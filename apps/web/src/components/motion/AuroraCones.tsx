import { cn } from "@/lib/utils";

interface AuroraConesProps {
  className?: string;
}

/**
 * Pre-softened multi-stop radial gradients animated ONLY with transform + opacity
 * (0.45-0.7 peak opacity, no live CSS blur filters) for 60fps GPU compositing.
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
            "radial-gradient(ellipse 75% 65% at 50% 0%, rgba(52, 211, 153, 0.45) 0%, rgba(16, 185, 129, 0.16) 45%, transparent 78%)",
        }}
      />

      {/* Desktop layered pre-softened cones (0.45-0.65 peak opacity, transform/opacity only) */}
      <div className="hidden md:block" style={{ contain: "layout paint" }}>
        {/* Left diagonal light cone */}
        <div
          className="absolute -top-28 left-[12%] h-[540px] w-[460px] -rotate-[16deg] mix-blend-screen"
          style={{
            background:
              "radial-gradient(ellipse 52% 84% at 50% 0%, rgba(52, 211, 153, 0.52) 0%, rgba(16, 185, 129, 0.18) 46%, transparent 76%)",
            animation: "auroraDriftA 11s ease-in-out infinite",
          }}
        />
        {/* Center primary light cone */}
        <div
          className="absolute -top-24 left-1/2 h-[580px] w-[580px] -translate-x-1/2 mix-blend-screen"
          style={{
            background:
              "radial-gradient(ellipse 50% 85% at 50% 0%, rgba(110, 231, 183, 0.62) 0%, rgba(16, 185, 129, 0.22) 48%, transparent 78%)",
            animation: "auroraDriftB 14s ease-in-out infinite",
          }}
        />
        {/* Right diagonal light cone */}
        <div
          className="absolute -top-28 right-[10%] h-[520px] w-[420px] rotate-[16deg] mix-blend-screen"
          style={{
            background:
              "radial-gradient(ellipse 52% 84% at 50% 0%, rgba(16, 185, 129, 0.48) 0%, rgba(5, 150, 105, 0.16) 46%, transparent 76%)",
            animation: "auroraDriftA 13s ease-in-out infinite reverse",
          }}
        />
      </div>
    </div>
  );
}
