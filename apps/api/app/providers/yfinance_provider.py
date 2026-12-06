from __future__ import annotations

import asyncio
import json
import logging
from datetime import datetime, timezone
from typing import AsyncIterator

import pandas as pd
import yfinance as yf

from app.providers.base import DataMode, MarketDataProvider, OHLCVBar, Tick, ensure_utc
from app.providers.replay import BarLoader

logger = logging.getLogger(__name__)


class DelayedProvider(MarketDataProvider):
    """Delayed market data using yfinance + Redis cache with stored-data fallback."""

    mode = DataMode.DELAYED

    def __init__(
        self,
        redis_client=None,
        fallback_loader: BarLoader | None = None,
        cache_ttl_seconds: int = 300,
        poll_interval_seconds: float = 15.0,
    ) -> None:
        self._redis = redis_client
        self._fallback_loader = fallback_loader
        self._cache_ttl = cache_ttl_seconds
        self._poll_interval = poll_interval_seconds

    def _cache_get(self, key: str) -> str | None:
        if self._redis is None:
            return None
        try:
            return self._redis.get(key)
        except Exception as exc:
            logger.debug("Redis get failed (%s); continuing without cache", exc)
            return None

    def _cache_set(self, key: str, value: str) -> None:
        if self._redis is None:
            return
        try:
            self._redis.setex(key, self._cache_ttl, value)
        except Exception as exc:
            logger.debug("Redis setex failed (%s); continuing without cache", exc)

    @staticmethod
    def _df_to_bars(symbol: str, df: pd.DataFrame) -> list[OHLCVBar]:
        if df.empty:
            return []
        # yfinance may return MultiIndex columns when a single ticker is requested in newer versions.
        if isinstance(df.columns, pd.MultiIndex):
            df = df.droplevel(1, axis=1)

        bars: list[OHLCVBar] = []
        for idx, row in df.iterrows():
            ts = idx.to_pydatetime() if hasattr(idx, "to_pydatetime") else idx
            if ts.tzinfo is None:
                ts = ts.replace(tzinfo=timezone.utc)
            else:
                ts = ts.astimezone(timezone.utc)
            close_val = float(row["Close"])
            if close_val <= 0:
                continue
            bars.append(
                OHLCVBar(
                    symbol=symbol,
                    timestamp=ts,
                    open=float(row.get("Open", close_val)),
                    high=float(row.get("High", close_val)),
                    low=float(row.get("Low", close_val)),
                    close=close_val,
                    volume=max(0.0, float(row.get("Volume", 0.0))),
                    mode=DataMode.DELAYED,
                )
            )
        bars.sort(key=lambda b: b.timestamp)
        return bars

    async def get_history(
        self,
        symbol: str,
        start: datetime,
        end: datetime,
        interval: str = "1d",
    ) -> list[OHLCVBar]:
        start_utc = ensure_utc(start)
        end_utc = ensure_utc(end)
        cache_key = f"history:{symbol}:{interval}:{start_utc.date()}:{end_utc.date()}"

        cached = self._cache_get(cache_key)
        if cached:
            raw = json.loads(cached)
            return [OHLCVBar.model_validate(item) for item in raw]

        try:
            df = await asyncio.to_thread(
                yf.download,
                symbol,
                start=start_utc.strftime("%Y-%m-%d"),
                end=end_utc.strftime("%Y-%m-%d"),
                interval=interval,
                progress=False,
                auto_adjust=False,
            )
            bars = self._df_to_bars(symbol, df)
            if bars:
                self._cache_set(cache_key, json.dumps([b.model_dump(mode="json") for b in bars]))
                return bars
        except Exception as exc:
            logger.warning("yfinance history failed for %s: %s", symbol, exc)

        # Graceful degradation to last stored bars if external API fails or returns empty.
        if self._fallback_loader is not None:
            stored = self._fallback_loader(symbol, start_utc, end_utc)
            return [b.model_copy(update={"mode": DataMode.DELAYED}) for b in stored]
        return []

    async def get_quote(self, symbol: str) -> Tick:
        cache_key = f"quote:{symbol}"
        cached = self._cache_get(cache_key)
        if cached:
            return Tick.model_validate_json(cached)

        try:
            ticker = yf.Ticker(symbol)
            df = await asyncio.to_thread(ticker.history, period="5d", interval="1d")
            bars = self._df_to_bars(symbol, df)
            if bars:
                latest = bars[-1]
                tick = Tick(
                    symbol=symbol,
                    price=latest.close,
                    volume=latest.volume,
                    timestamp=latest.timestamp,
                    mode=DataMode.DELAYED,
                )
                self._cache_set(cache_key, tick.model_dump_json())
                return tick
        except Exception as exc:
            logger.warning("yfinance quote failed for %s: %s", symbol, exc)

        if self._fallback_loader is not None:
            stored = self._fallback_loader(symbol, None, None)
            if stored:
                latest = stored[-1]
                return Tick(
                    symbol=symbol,
                    price=latest.close,
                    volume=latest.volume,
                    timestamp=latest.timestamp,
                    mode=DataMode.DELAYED,
                )
        raise LookupError(f"Unable to fetch delayed quote for {symbol}")

    async def stream(self, symbols: list[str]) -> AsyncIterator[Tick]:
        while True:
            for sym in symbols:
                try:
                    yield await self.get_quote(sym)
                except LookupError:
                    continue
            await asyncio.sleep(self._poll_interval)
