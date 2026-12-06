export interface CandleBar {
  open: number;
  high: number;
  low: number;
  close: number;
  ghost?: boolean;
}

export interface CandleSource {
  getInitialBars(count: number): CandleBar[];
  nextBar(prev: CandleBar, stepIndex: number): CandleBar;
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
 * Mostly emerald up-candles with ~38% faint ghost outlines and muted down-candles.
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
      // Bias slightly upward so ~80% of solid candles are emerald like frame 01
      const isUp = rand() < 0.8;
      const mag = 2.2 + rand() * 5.2;
      const drift = isUp ? mag : -mag * 0.85;
      const open = price;
      const close = Math.max(55, Math.min(145, open + drift));
      const wickUp = 1.0 + rand() * 3.2;
      const wickDown = 1.0 + rand() * 3.2;
      const high = Math.max(open, close) + wickUp;
      const low = Math.min(open, close) - wickDown;
      const ghost = rand() < 0.38;
      bars.push({ open, high, low, close, ghost });
      // Keep vertical band centered around 95-115 so candles float cleanly in 60-72% band
      price = close * 0.85 + 100 * 0.15;
    }
    return bars;
  }

  nextBar(prev: CandleBar, stepIndex: number): CandleBar {
    const rand = mulberry32(this.seed + stepIndex * 131);
    const isUp = rand() < 0.8;
    const mag = 3.2 + rand() * 7.8;
    const drift = isUp ? mag : -mag * 0.85;
    const open = prev.close * 0.85 + 100 * 0.15;
    const close = Math.max(52, Math.min(148, open + drift));
    const wickUp = 1.5 + rand() * 4.5;
    const wickDown = 1.5 + rand() * 4.5;
    return {
      open,
      high: Math.max(open, close) + wickUp,
      low: Math.min(open, close) - wickDown,
      close,
      ghost: rand() < 0.38,
    };
  }

  nextTick(prev: CandleBar, stepIndex: number): CandleBar {
    const rand = mulberry32(this.seed + stepIndex * 97);
    const delta = (rand() - 0.46) * 3.2;
    const close = Math.max(55, Math.min(145, prev.close + delta));
    return {
      open: prev.open,
      high: Math.max(prev.high, close),
      low: Math.min(prev.low, close),
      close,
      ghost: false,
    };
  }
}
