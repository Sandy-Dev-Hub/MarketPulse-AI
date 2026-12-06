from __future__ import annotations

import math
from datetime import datetime, timedelta, timezone
from typing import Any

import pandas as pd
from fastapi import APIRouter, HTTPException, Query

from app.analytics.indicators import compute_indicators_frame
from app.analytics.market_status import get_market_status
from app.cache import (
    TTL_INDICATORS,
    TTL_MARKET_STATUS,
    TTL_QUOTE,
    TTL_RANKINGS,
    CacheClient,
)
from app.db import list_symbols_sqlite, load_bars_sqlite
from app.providers import DataMode, DelayedProvider, MarketDataProvider, ReplayProvider

router = APIRouter(prefix="/api", tags=["market"])


def _clean_float(val: Any) -> float | None:
    if val is None:
        return None
    f = float(val)
    return None if math.isnan(f) or math.isinf(f) else round(f, 4)


def _provider_for(mode: DataMode) -> MarketDataProvider:
    if mode == DataMode.DELAYED:
        return DelayedProvider(fallback_loader=load_bars_sqlite)
    return ReplayProvider(bar_loader=load_bars_sqlite)


def _matches_market(exchange: str, market: str) -> bool:
    if market == "ALL":
        return True
    if market == "NSE":
        return exchange in {"NSE", "BSE"}
    return exchange in {"NYSE", "NASDAQ"}


@router.get("/quote")
async def get_quote(
    symbol: str = Query(..., min_length=1),
    mode: DataMode = Query(DataMode.REPLAY),
) -> dict[str, Any]:
    sym = symbol.upper()
    cache = CacheClient.from_settings()
    cache_key = f"api:quote:{mode.value}:{sym}"
    cached = cache.get_json(cache_key)
    if cached is not None:
        return cached

    provider = _provider_for(mode)
    try:
        tick = await provider.get_quote(sym)
    except LookupError:
        if mode == DataMode.REPLAY:
            try:
                tick = await _provider_for(DataMode.DELAYED).get_quote(sym)
            except LookupError as exc:
                raise HTTPException(status_code=404, detail=f"No quote found for {sym}") from exc
        else:
            raise HTTPException(status_code=404, detail=f"No quote found for {sym}")

    payload = {
        "symbol": tick.symbol,
        "price": round(tick.price, 4),
        "volume": tick.volume,
        "as_of": tick.timestamp.isoformat(),
        "mode": tick.mode.value,
    }
    cache.set_json(cache_key, payload, TTL_QUOTE)
    return payload


@router.get("/indicators")
async def get_indicators(
    symbol: str = Query(..., min_length=1),
    days: int = Query(180, ge=30, le=1825),
    mode: DataMode = Query(DataMode.REPLAY),
) -> dict[str, Any]:
    sym = symbol.upper()
    cache = CacheClient.from_settings()
    cache_key = f"api:indicators:{mode.value}:{sym}:{days}"
    cached = cache.get_json(cache_key)
    if cached is not None:
        return cached

    end = datetime.now(timezone.utc)
    start = end - timedelta(days=days)
    provider = _provider_for(mode)
    bars = await provider.get_history(sym, start=start, end=end, interval="1d")
    if not bars and mode == DataMode.REPLAY:
        bars = await _provider_for(DataMode.DELAYED).get_history(sym, start=start, end=end, interval="1d")
    if not bars:
        raise HTTPException(status_code=404, detail=f"No history found for {sym}")

    df = pd.DataFrame(
        [
            {
                "timestamp": b.timestamp.isoformat(),
                "close": b.close,
                "volume": b.volume,
            }
            for b in bars
        ]
    )
    ind_df = compute_indicators_frame(df)
    latest = ind_df.iloc[-1]

    indicator_cols = [
        "sma_20",
        "sma_50",
        "ema_12",
        "ema_26",
        "rsi_14",
        "macd",
        "macd_signal",
        "macd_hist",
        "volatility_20",
        "volume_ratio_20",
        "bb_upper",
        "bb_middle",
        "bb_lower",
    ]
    latest_dict = {col: _clean_float(latest[col]) for col in indicator_cols}
    series = [
        {
            "timestamp": row["timestamp"],
            "close": _clean_float(row["close"]),
            **{col: _clean_float(row[col]) for col in indicator_cols},
        }
        for _, row in ind_df.tail(60).iterrows()
    ]

    payload = {
        "symbol": sym,
        "mode": bars[-1].mode.value,
        "as_of": bars[-1].timestamp.isoformat(),
        "latest": latest_dict,
        "series": series,
    }
    cache.set_json(cache_key, payload, TTL_INDICATORS)
    return payload


@router.get("/gainers-losers")
async def get_gainers_losers(
    market: str = Query("ALL", pattern="^(ALL|NSE|US)$"),
    limit: int = Query(5, ge=1, le=20),
) -> dict[str, Any]:
    cache = CacheClient.from_settings()
    cache_key = f"api:gainers_losers:{market}:{limit}"
    cached = cache.get_json(cache_key)
    if cached is not None:
        return cached

    symbols = list_symbols_sqlite()
    movers: list[dict[str, Any]] = []
    latest_ts: datetime | None = None

    for meta in symbols:
        if meta["sector"] == "Index" or not _matches_market(meta["exchange"] or "", market):
            continue
        bars = load_bars_sqlite(meta["symbol"])
        if len(bars) < 2:
            continue
        prev_close = bars[-2].close
        curr = bars[-1]
        change_pct = ((curr.close - prev_close) / prev_close) * 100.0 if prev_close > 0 else 0.0
        if latest_ts is None or curr.timestamp > latest_ts:
            latest_ts = curr.timestamp
        movers.append(
            {
                "symbol": meta["symbol"],
                "name": meta["name"],
                "exchange": meta["exchange"],
                "sector": meta["sector"],
                "price": round(curr.close, 2),
                "change_pct": round(change_pct, 2),
                "as_of": curr.timestamp.isoformat(),
            }
        )

    movers.sort(key=lambda m: m["change_pct"], reverse=True)
    payload = {
        "market": market,
        "mode": DataMode.REPLAY.value,
        "as_of": (latest_ts or datetime.now(timezone.utc)).isoformat(),
        "gainers": movers[:limit],
        "losers": list(reversed(movers[-limit:])) if movers else [],
    }
    cache.set_json(cache_key, payload, TTL_RANKINGS)
    return payload


@router.get("/sector-performance")
async def get_sector_performance(
    market: str = Query("ALL", pattern="^(ALL|NSE|US)$"),
) -> dict[str, Any]:
    cache = CacheClient.from_settings()
    cache_key = f"api:sector_perf:{market}"
    cached = cache.get_json(cache_key)
    if cached is not None:
        return cached

    symbols = list_symbols_sqlite()
    buckets: dict[str, list[float]] = {}
    latest_ts: datetime | None = None

    for meta in symbols:
        sector = meta["sector"] or "Other"
        if sector == "Index" or not _matches_market(meta["exchange"] or "", market):
            continue
        bars = load_bars_sqlite(meta["symbol"])
        if len(bars) < 2:
            continue
        prev_close = bars[-2].close
        curr = bars[-1]
        if prev_close <= 0:
            continue
        pct = ((curr.close - prev_close) / prev_close) * 100.0
        buckets.setdefault(sector, []).append(pct)
        if latest_ts is None or curr.timestamp > latest_ts:
            latest_ts = curr.timestamp

    sectors = [
        {
            "sector": sec,
            "avg_change_pct": round(sum(vals) / len(vals), 2),
            "symbol_count": len(vals),
        }
        for sec, vals in buckets.items()
    ]
    sectors.sort(key=lambda s: s["avg_change_pct"], reverse=True)

    payload = {
        "market": market,
        "mode": DataMode.REPLAY.value,
        "as_of": (latest_ts or datetime.now(timezone.utc)).isoformat(),
        "sectors": sectors,
    }
    cache.set_json(cache_key, payload, TTL_RANKINGS)
    return payload


@router.get("/market-status")
async def market_status() -> dict[str, Any]:
    cache = CacheClient.from_settings()
    cache_key = "api:market_status"
    cached = cache.get_json(cache_key)
    if cached is not None:
        return cached

    payload = get_market_status()
    cache.set_json(cache_key, payload, TTL_MARKET_STATUS)
    return payload
