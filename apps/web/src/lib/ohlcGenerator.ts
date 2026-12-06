export interface CandleBar {
  open: number;
  high: number;
  low: number;
  close: number;
  ghost?: boolean;
}

export interface CandleSource {
  getInitialBars(count: number): CandleBar[];
  nextTick(prev: CandleBar, stepIndex: number): CandleBar;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic mock OHLC generator so every reload produces identical candles.
 * Implements CandleSource so ReplayProvider can drop in seamlessly later.
 */
export class SeededCandleSource implements CandleSource {
  private readonly seed: number;

  constructor(seed = 20261206) {
    this.seed = seed;
  }

  getInitialBars(count: number): CandleBar[] {
    const rand = mulberry32(this.seed);
    const bars: CandleBar[] = [];
    let price = 100;

    for (let i = 0; i < count; i++) {
      const drift = (rand() - 0.48) * 6.5;
      const open = price;
      const close = Math.max(45, Math.min(165, open + drift));
      const wickUp = rand() * 5.5;
      const wickDown = rand() * 5.5;
      const high = Math.max(open, close) + wickUp;
      const low = Math.min(open, close) - wickDown;
      // ~35% subtle ghosted candles like the reference rhythm
      const ghost = rand() < 0.35;
      bars.push({ open, high, low, close, ghost });
      price = close;
    }
    return bars;
  }

  nextTick(prev: CandleBar, stepIndex: number): CandleBar {
    const rand = mulberry32(this.seed + stepIndex * 97);
    const delta = (rand() - 0.49) * 3.8;
    const close = Math.max(45, Math.min(165, prev.close + delta));
    return {
      open: prev.open,
      high: Math.max(prev.high, close),
      low: Math.min(prev.low, close),
      close,
      ghost: false,
    };
  }
}
