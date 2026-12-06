from __future__ import annotations

import asyncio
from datetime import datetime, timedelta, timezone

import pytest

from app.providers.base import DataMode, OHLCVBar, Tick
from app.providers.finnhub_provider import LiveProvider
from app.providers.replay import ReplayProvider
from app.providers.yfinance_provider import DelayedProvider


def _make_bars(symbol: str, count: int = 5, reverse: bool = False) -> list[OHLCVBar]:
    base = datetime(2025, 1, 1, 9, 15, tzinfo=timezone.utc)
    bars = [
        OHLCVBar(
            symbol=symbol,
            timestamp=base + timedelta(days=i),
            open=100.0 + i,
            high=102.0 + i,
            low=99.0 + i,
            close=101.0 + i,
            volume=1000.0 + i * 10,
            mode=DataMode.REPLAY,
        )
        for i in range(count)
    ]
    if reverse:
        bars.reverse()
    return bars


def test_tick_rejects_naive_timestamp() -> None:
    with pytest.raises(ValueError, match="timezone-aware"):
        Tick(
            symbol="AAPL",
            price=150.0,
            volume=100.0,
            timestamp=datetime(2025, 1, 1, 10, 0),  # naive
            mode=DataMode.REPLAY,
        )


@pytest.mark.asyncio
async def test_provider_contract_timezone_aware_ticks() -> None:
    """Every active provider must return Tick objects with timezone-aware timestamps."""
    sample_bars = _make_bars("RELIANCE.NS", count=3)

    replay = ReplayProvider(
        bars_by_symbol={"RELIANCE.NS": sample_bars},
        speed=1000.0,
        base_interval_seconds=0.0,
    )
    delayed = DelayedProvider(
        redis_client=None,
        fallback_loader=lambda sym, s, e: sample_bars if sym == "RELIANCE.NS" else [],
    )
    # Monkeypatch yf.Ticker so the contract test runs offline and deterministically.
    import app.providers.yfinance_provider as yf_mod

    class _FailTicker:
        def __init__(self, *_args, **_kwargs):
            pass

        def history(self, **_kwargs):
            raise RuntimeError("offline test")

    orig_ticker = yf_mod.yf.Ticker
    yf_mod.yf.Ticker = _FailTicker
    try:
        for provider in (replay, delayed):
            tick = await provider.get_quote("RELIANCE.NS")
            assert isinstance(tick, Tick)
            assert tick.symbol == "RELIANCE.NS"
            assert tick.timestamp.tzinfo is not None
            assert tick.timestamp.utcoffset() == timedelta(0)
            assert tick.mode == provider.mode
    finally:
        yf_mod.yf.Ticker = orig_ticker


@pytest.mark.asyncio
async def test_replay_provider_chronological_ordering() -> None:
    """ReplayProvider must stream ticks in chronological order even if stored unordered."""
    unordered = _make_bars("TCS.NS", count=6, reverse=True)
    replay = ReplayProvider(
        bars_by_symbol={"TCS.NS": unordered},
        speed=100.0,
        base_interval_seconds=0.0,
    )

    ticks: list[Tick] = []
    async for tick in replay.stream(["TCS.NS"]):
        ticks.append(tick)

    assert len(ticks) == 6
    timestamps = [t.timestamp for t in ticks]
    assert timestamps == sorted(timestamps)
    assert all(t.mode == DataMode.REPLAY for t in ticks)


@pytest.mark.asyncio
async def test_replay_provider_seek_and_pause() -> None:
    bars = _make_bars("^NSEI", count=5)
    replay = ReplayProvider(
        bars_by_symbol={"^NSEI": bars},
        speed=60.0,
        base_interval_seconds=0.001,
    )

    # Seek to day 3 (index 2)
    replay.seek(bars[2].timestamp)
    replay.pause()
    assert replay.is_paused is True

    collected: list[Tick] = []

    async def _consume() -> None:
        async for tick in replay.stream(["^NSEI"]):
            collected.append(tick)

    task = asyncio.create_task(_consume())
    await asyncio.sleep(0.02)
    assert len(collected) == 0  # Still paused

    replay.resume()
    await task
    assert len(collected) == 3
    assert collected[0].timestamp == bars[2].timestamp


@pytest.mark.asyncio
async def test_live_provider_stub_raises_not_implemented() -> None:
    live = LiveProvider()
    with pytest.raises(NotImplementedError):
        await live.get_quote("AAPL")
