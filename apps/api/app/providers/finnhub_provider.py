from __future__ import annotations

import asyncio
import json
import logging
from datetime import datetime, timezone
from typing import AsyncIterator

import websockets

from app.providers.base import DataMode, MarketDataProvider, OHLCVBar, Tick
from app.providers.yfinance_provider import DelayedProvider

logger = logging.getLogger(__name__)


class LiveProvider(MarketDataProvider):
    """Finnhub WebSocket live provider for US stocks with graceful Delayed fallback."""

    mode = DataMode.LIVE

    def __init__(self, api_key: str = "", fallback_provider: DelayedProvider | None = None) -> None:
        self._api_key = api_key
        self._fallback = fallback_provider

    async def get_history(
        self,
        symbol: str,
        start: datetime,
        end: datetime,
        interval: str = "1d",
    ) -> list[OHLCVBar]:
        if self._fallback is not None:
            bars = await self._fallback.get_history(symbol, start, end, interval)
            return [b.model_copy(update={"mode": DataMode.LIVE}) for b in bars]
        raise NotImplementedError("LiveProvider.get_history requires a fallback provider.")

    async def get_quote(self, symbol: str) -> Tick:
        if self._fallback is not None:
            tick = await self._fallback.get_quote(symbol)
            return tick.model_copy(update={"mode": DataMode.LIVE})
        raise NotImplementedError("LiveProvider.get_quote requires FINNHUB_API_KEY or fallback.")

    async def stream(self, symbols: list[str]) -> AsyncIterator[Tick]:
        if not self._api_key:
            logger.warning("FINNHUB_API_KEY not set; degrading LiveProvider stream to fallback")
            if self._fallback is not None:
                async for tick in self._fallback.stream(symbols):
                    yield tick.model_copy(update={"mode": DataMode.LIVE})
                return
            raise RuntimeError("FINNHUB_API_KEY is missing and no fallback provider is configured.")

        uri = f"wss://ws.finnhub.io?token={self._api_key}"
        async with websockets.connect(uri, ping_interval=20, ping_timeout=20) as ws:
            for sym in symbols:
                await ws.send(json.dumps({"type": "subscribe", "symbol": sym}))

            while True:
                raw = await ws.recv()
                msg = json.loads(raw)
                if msg.get("type") == "trade":
                    for trade in msg.get("data", []):
                        price = float(trade.get("p", 0))
                        if price <= 0:
                            continue
                        ts = datetime.fromtimestamp(trade["t"] / 1000.0, tz=timezone.utc)
                        yield Tick(
                            symbol=trade["s"],
                            price=price,
                            volume=float(trade.get("v", 0.0)),
                            timestamp=ts,
                            mode=DataMode.LIVE,
                        )
                await asyncio.sleep(0)
