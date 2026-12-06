import { cn } from "@/lib/utils";

interface AuroraConesProps {
  className?: string;
}

/**
 * Pre-softened multi-stop radial/conic gradients animated ONLY with transform + opacity
 * (no live CSS blur filters on large layers) for 60fps GPU compositing.
 */
export function AuroraCones({ className }: AuroraConesProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      {/* Mobile / low-power single static cone */}
      <div
        className="absolute inset-x-0 top-0 h-[75%] md:hidden"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(52, 211, 153, 0.20) 0%, rgba(16, 185, 129, 0.07) 45%, transparent 78%)",
        }}
      />

      {/* Desktop layered pre-softened cones (animated via transform/opacity only) */}
      <div
        className="hidden md:block"
        style={{ contain: "layout paint" }}
      >
        {/* Left diagonal light cone */}
        <div
          className="absolute -top-24 left-[14%] h-[460px] w-[420px] -rotate-12 mix-blend-screen"
          style={{
            background:
              "radial-gradient(ellipse 55% 80% at 50% 0%, rgba(52, 211, 153, 0.30) 0%, rgba(16, 185, 129, 0.11) 45%, transparent 76%)",
            animation: "auroraDriftA 11s ease-in-out infinite",
          }}
        />
        {/* Center primary light cone */}
        <div
          className="absolute -top-20 left-1/2 h-[500px] w-[520px] -translate-x-1/2 mix-blend-screen"
          style={{
            background:
              "radial-gradient(ellipse 52% 82% at 50% 0%, rgba(110, 231, 183, 0.28) 0%, rgba(16, 185, 129, 0.10) 48%, transparent 78%)",
            animation: "auroraDriftB 14s ease-in-out infinite",
          }}
        />
        {/* Right diagonal light cone */}
        <div
          className="absolute -top-24 right-[12%] h-[440px] w-[380px] rotate-12 mix-blend-screen"
          style={{
            background:
              "radial-gradient(ellipse 55% 80% at 50% 0%, rgba(16, 185, 129, 0.25) 0%, rgba(5, 150, 105, 0.08) 45%, transparent 76%)",
            animation: "auroraDriftA 13s ease-in-out infinite reverse",
          }}
        />
      </div>
    </div>
  );
}
