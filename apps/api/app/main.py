from __future__ import annotations

from datetime import datetime, timedelta, timezone
from functools import lru_cache

import redis
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.db import init_sqlite, load_bars_sqlite
from app.providers import DataMode, DelayedProvider, MarketDataProvider, OHLCVBar, ReplayProvider
from app.routers.forecast import router as forecast_router
from app.routers.market import router as market_router
from app.routers.stream import router as stream_router

settings = get_settings()
init_sqlite()

app = FastAPI(
    title="MarketPulse AI API",
    version="0.1.0",
    description="Educational financial intelligence API. Not investment advice.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(market_router)
app.include_router(stream_router)
app.include_router(forecast_router)


def _get_redis_client():
    try:
        client = redis.from_url(settings.redis_url, decode_responses=True, socket_connect_timeout=1)
        client.ping()
        return client
    except Exception:
        return None


@lru_cache
def get_provider(mode: DataMode = DataMode.REPLAY) -> MarketDataProvider:
    if mode == DataMode.DELAYED:
        return DelayedProvider(
            redis_client=_get_redis_client(),
            fallback_loader=load_bars_sqlite,
        )
    return ReplayProvider(bar_loader=load_bars_sqlite)


@app.get("/health")
async def health() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "marketpulse-api",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/history")
async def get_history(
    symbol: str = Query(..., min_length=1, description="Ticker symbol, e.g. RELIANCE.NS or AAPL"),
    interval: str = Query("1d", pattern="^(1d|1wk|1mo)$"),
    days: int = Query(365, ge=1, le=1825),
    mode: DataMode = Query(DataMode.REPLAY),
) -> dict:
    end = datetime.now(timezone.utc)
    start = end - timedelta(days=days)
    provider = get_provider(mode)
    bars: list[OHLCVBar] = await provider.get_history(
        symbol=symbol.upper(),
        start=start,
        end=end,
        interval=interval,
    )
    # If replay has no data yet for this symbol, degrade gracefully to delayed provider.
    if not bars and mode == DataMode.REPLAY:
        bars = await get_provider(DataMode.DELAYED).get_history(
            symbol=symbol.upper(),
            start=start,
            end=end,
            interval=interval,
        )
    return {
        "symbol": symbol.upper(),
        "interval": interval,
        "mode": bars[-1].mode.value if bars else mode.value,
        "as_of": bars[-1].timestamp.isoformat() if bars else datetime.now(timezone.utc).isoformat(),
        "count": len(bars),
        "bars": [b.model_dump(mode="json") for b in bars],
    }
