from __future__ import annotations

from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import pandas as pd
from fastapi import APIRouter, HTTPException, Query

from app.cache import CacheClient
from app.db import load_bars_sqlite, save_model_metrics_sqlite
from app.ml.forecasting import evaluate_and_forecast
from app.providers import DataMode, DelayedProvider, ReplayProvider

router = APIRouter(prefix="/api", tags=["forecast"])

MODEL_DIR = Path(__file__).resolve().parent.parent.parent / "models"


@router.get("/forecast")
async def get_forecast(
    symbol: str = Query(..., min_length=1),
    horizon: int = Query(5, ge=1, le=15),
    enable_lstm: bool = Query(False),
    mode: DataMode = Query(DataMode.REPLAY),
) -> dict[str, Any]:
    sym = symbol.upper()
    cache = CacheClient.from_settings()
    cache_key = f"api:forecast:{mode.value}:{sym}:{horizon}:{enable_lstm}"
    cached = cache.get_json(cache_key)
    if cached is not None:
        return cached

    end = datetime.now(timezone.utc)
    start = end - timedelta(days=730)
    provider = (
        DelayedProvider(fallback_loader=load_bars_sqlite)
        if mode == DataMode.DELAYED
        else ReplayProvider(bar_loader=load_bars_sqlite)
    )
    bars = await provider.get_history(sym, start=start, end=end, interval="1d")
    if not bars and mode == DataMode.REPLAY:
        bars = await DelayedProvider(fallback_loader=load_bars_sqlite).get_history(
            sym, start=start, end=end, interval="1d"
        )
    if len(bars) < 90:
        raise HTTPException(
            status_code=400,
            detail=f"Need at least 90 historical bars to evaluate models for {sym} (got {len(bars)}).",
        )

    df = pd.DataFrame(
        [
            {
                "timestamp": b.timestamp,
                "open": b.open,
                "high": b.high,
                "low": b.low,
                "close": b.close,
                "volume": b.volume,
            }
            for b in bars
        ]
    )

    result = evaluate_and_forecast(
        symbol=sym,
        df=df,
        horizon=horizon,
        enable_lstm=enable_lstm,
        model_dir=MODEL_DIR,
    )
    save_model_metrics_sqlite(sym, result["models"])

    historical = [
        {
            "timestamp": b.timestamp.isoformat(),
            "close": round(b.close, 2),
        }
        for b in bars[-60:]
    ]

    payload = {
        "symbol": sym,
        "mode": bars[-1].mode.value,
        "as_of": bars[-1].timestamp.isoformat(),
        "horizon": horizon,
        "selected_model": result["selected_model"],
        "residual_std": result["residual_std"],
        "models": result["models"],
        "historical": historical,
        "forecast": result["forecast"],
        "caveat": (
            "Educational use only. Not investment advice. Daily stock returns behave close to a random walk; "
            "directional accuracy near 50-55% is normal, and shaded bands show statistical uncertainty, not guaranteed prices."
        ),
    }
    cache.set_json(cache_key, payload, ttl_seconds=600)
    return payload
