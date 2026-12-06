from __future__ import annotations

import asyncio
import json
import logging
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Query, WebSocket, WebSocketDisconnect
from pydantic import BaseModel

from app.config import get_settings
from app.db import list_symbols_sqlite, load_bars_sqlite
from app.providers import DataMode, DelayedProvider, LiveProvider, MarketDataProvider, ReplayProvider

logger = logging.getLogger(__name__)

router = APIRouter(tags=["stream"])

# Process-wide active provider mode state (defaults to REPLAY for reliable demos).
_active_mode: DataMode = DataMode.REPLAY


class ModeUpdateRequest(BaseModel):
    mode: DataMode


def get_active_mode() -> DataMode:
    return _active_mode


def set_active_mode(mode: DataMode) -> DataMode:
    global _active_mode
    _active_mode = mode
    return _active_mode


def build_provider(mode: DataMode, speed: float = 10.0) -> MarketDataProvider:
    settings = get_settings()
    delayed = DelayedProvider(fallback_loader=load_bars_sqlite)
    if mode == DataMode.LIVE:
        return LiveProvider(api_key=settings.finnhub_api_key, fallback_provider=delayed)
    if mode == DataMode.DELAYED:
        return delayed
    return ReplayProvider(
        bar_loader=load_bars_sqlite,
        speed=speed,
        base_interval_seconds=0.8,
    )


@router.get("/api/mode")
async def read_mode() -> dict[str, str]:
    return {
        "mode": get_active_mode().value,
        "as_of": datetime.now(timezone.utc).isoformat(),
    }


@router.post("/api/mode")
async def update_mode(body: ModeUpdateRequest) -> dict[str, str]:
    mode = set_active_mode(body.mode)
    return {
        "mode": mode.value,
        "as_of": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/api/symbols")
async def get_symbols() -> dict[str, Any]:
    return {
        "symbols": list_symbols_sqlite(),
        "as_of": datetime.now(timezone.utc).isoformat(),
    }


@router.websocket("/ws/market")
async def ws_market(
    websocket: WebSocket,
    symbols: str = Query("RELIANCE.NS,TCS.NS,HDFCBANK.NS,AAPL,MSFT,NVDA,^NSEI,^GSPC"),
    speed: float = Query(10.0, gt=0.1, le=200.0),
    heartbeat_seconds: float = Query(15.0, ge=1.0, le=60.0),
) -> None:
    """Stream normalized Ticks from the active MarketDataProvider with heartbeats."""
    await websocket.accept()
    symbol_list = [s.strip().upper() for s in symbols.split(",") if s.strip()]
    mode = get_active_mode()
    provider = build_provider(mode, speed=speed)

    async def _send_ticks() -> None:
        while True:
            current_mode = get_active_mode()
            nonlocal provider
            if current_mode != provider.mode:
                provider = build_provider(current_mode, speed=speed)

            sent_any = False
            async for tick in provider.stream(symbol_list):
                sent_any = True
                await websocket.send_json(
                    {
                        "type": "tick",
                        "data": tick.model_dump(mode="json"),
                    }
                )
                # Switch immediately if /api/mode changed mid-stream.
                if get_active_mode() != provider.mode:
                    break
            if not sent_any:
                await asyncio.sleep(1.0)

    async def _heartbeat() -> None:
        while True:
            await asyncio.sleep(heartbeat_seconds)
            await websocket.send_json(
                {
                    "type": "heartbeat",
                    "mode": get_active_mode().value,
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                }
            )

    async def _receive_control() -> None:
        while True:
            raw = await websocket.receive_text()
            try:
                msg = json.loads(raw)
                if msg.get("type") == "ping":
                    await websocket.send_json(
                        {
                            "type": "pong",
                            "timestamp": datetime.now(timezone.utc).isoformat(),
                        }
                    )
            except json.JSONDecodeError:
                pass

    tasks = [
        asyncio.create_task(_send_ticks()),
        asyncio.create_task(_heartbeat()),
        asyncio.create_task(_receive_control()),
    ]
    try:
        done, pending = await asyncio.wait(tasks, return_when=asyncio.FIRST_EXCEPTION)
        for task in done:
            exc = task.exception()
            if exc and not isinstance(exc, WebSocketDisconnect):
                logger.debug("WebSocket task ended: %s", exc)
    except WebSocketDisconnect:
        pass
    finally:
        for task in tasks:
            task.cancel()
