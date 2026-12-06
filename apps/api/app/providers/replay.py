from __future__ import annotations

import asyncio
from datetime import datetime, timezone
from typing import AsyncIterator, Callable

from app.providers.base import DataMode, MarketDataProvider, OHLCVBar, Tick, ensure_utc


BarLoader = Callable[[str, datetime | None, datetime | None], list[OHLCVBar]]


class ReplayProvider(MarketDataProvider):
    """Replays stored historical bars as Ticks at a configurable speed."""

    mode = DataMode.REPLAY

    def __init__(
        self,
        bar_loader: BarLoader | None = None,
        bars_by_symbol: dict[str, list[OHLCVBar]] | None = None,
        speed: float = 1.0,
        base_interval_seconds: float = 1.0,
    ) -> None:
        if speed <= 0:
            raise ValueError("speed must be > 0")
        self._bar_loader = bar_loader
        self._bars_by_symbol = bars_by_symbol or {}
        self._speed = speed
        self._base_interval_seconds = base_interval_seconds
        self._paused = False
        self._pause_event = asyncio.Event()
        self._pause_event.set()
        self._cursor_ts: datetime | None = None

    @property
    def speed(self) -> float:
        return self._speed

    @property
    def is_paused(self) -> bool:
        return self._paused

    def set_speed(self, speed: float) -> None:
        if speed <= 0:
            raise ValueError("speed must be > 0")
        self._speed = speed

    def pause(self) -> None:
        self._paused = True
        self._pause_event.clear()

    def resume(self) -> None:
        self._paused = False
        self._pause_event.set()

    def seek(self, timestamp: datetime) -> None:
        """Jump replay cursor to the first bar at or after `timestamp`."""
        self._cursor_ts = ensure_utc(timestamp)

    def _load_bars(
        self,
        symbol: str,
        start: datetime | None = None,
        end: datetime | None = None,
    ) -> list[OHLCVBar]:
        if symbol in self._bars_by_symbol:
            bars = self._bars_by_symbol[symbol]
        elif self._bar_loader is not None:
            bars = self._bar_loader(symbol, start, end)
        else:
            bars = []

        filtered = []
        for bar in bars:
            ts = ensure_utc(bar.timestamp)
            if start is not None and ts < ensure_utc(start):
                continue
            if end is not None and ts > ensure_utc(end):
                continue
            filtered.append(bar.model_copy(update={"mode": DataMode.REPLAY}))

        # Sort chronologically so replay order is deterministic regardless of storage order.
        filtered.sort(key=lambda b: b.timestamp)
        return filtered

    async def get_history(
        self,
        symbol: str,
        start: datetime,
        end: datetime,
        interval: str = "1d",
    ) -> list[OHLCVBar]:
        return self._load_bars(symbol, start=start, end=end)

    async def get_quote(self, symbol: str) -> Tick:
        bars = self._load_bars(symbol)
        if not bars:
            raise LookupError(f"No stored replay bars found for {symbol}")
        target = bars[-1]
        if self._cursor_ts is not None:
            at_or_before = [b for b in bars if b.timestamp <= self._cursor_ts]
            target = at_or_before[-1] if at_or_before else bars[0]
        return Tick(
            symbol=symbol,
            price=target.close,
            volume=target.volume,
            timestamp=target.timestamp,
            mode=DataMode.REPLAY,
        )

    async def stream(self, symbols: list[str]) -> AsyncIterator[Tick]:
        merged: list[OHLCVBar] = []
        for sym in symbols:
            merged.extend(self._load_bars(sym))
        merged.sort(key=lambda b: (b.timestamp, b.symbol))

        prev_ts: datetime | None = None
        for bar in merged:
            if self._cursor_ts is not None and bar.timestamp < self._cursor_ts:
                continue
            await self._pause_event.wait()
            # Re-check cursor after resuming in case seek() was called while paused.
            if self._cursor_ts is not None and bar.timestamp < self._cursor_ts:
                continue
            if prev_ts is not None and bar.timestamp > prev_ts:
                delay = self._base_interval_seconds / self._speed
                if delay > 0:
                    await asyncio.sleep(delay)
            prev_ts = bar.timestamp
            self._cursor_ts = bar.timestamp
            yield Tick(
                symbol=bar.symbol,
                price=bar.close,
                volume=bar.volume,
                timestamp=bar.timestamp,
                mode=DataMode.REPLAY,
            )
