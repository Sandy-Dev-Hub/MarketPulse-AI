from __future__ import annotations

from abc import ABC, abstractmethod
from datetime import datetime, timezone
from enum import Enum
from typing import AsyncIterator

from pydantic import BaseModel, Field, field_validator


class DataMode(str, Enum):
    LIVE = "LIVE"
    DELAYED = "DELAYED"
    REPLAY = "REPLAY"


def ensure_utc(dt: datetime) -> datetime:
    """Validate that a datetime is timezone-aware and convert to UTC."""
    if dt.tzinfo is None or dt.utcoffset() is None:
        raise ValueError("Timestamp must be timezone-aware")
    return dt.astimezone(timezone.utc)


class Tick(BaseModel):
    """Normalized market tick emitted by every MarketDataProvider."""

    symbol: str = Field(..., min_length=1)
    price: float = Field(..., gt=0)
    volume: float = Field(default=0.0, ge=0)
    timestamp: datetime
    mode: DataMode

    @field_validator("timestamp")
    @classmethod
    def _validate_tz(cls, value: datetime) -> datetime:
        return ensure_utc(value)


class OHLCVBar(BaseModel):
    """Normalized OHLCV bar returned by get_history."""

    symbol: str = Field(..., min_length=1)
    timestamp: datetime
    open: float = Field(..., gt=0)
    high: float = Field(..., gt=0)
    low: float = Field(..., gt=0)
    close: float = Field(..., gt=0)
    volume: float = Field(default=0.0, ge=0)
    mode: DataMode

    @field_validator("timestamp")
    @classmethod
    def _validate_tz(cls, value: datetime) -> datetime:
        return ensure_utc(value)


class MarketDataProvider(ABC):
    """Strategy interface for market data sources (Live, Delayed, Replay)."""

    mode: DataMode

    @abstractmethod
    async def get_history(
        self,
        symbol: str,
        start: datetime,
        end: datetime,
        interval: str = "1d",
    ) -> list[OHLCVBar]:
        """Return historical OHLCV bars sorted chronologically (ascending)."""

    @abstractmethod
    async def get_quote(self, symbol: str) -> Tick:
        """Return the latest available Tick for a symbol."""

    @abstractmethod
    async def stream(self, symbols: list[str]) -> AsyncIterator[Tick]:
        """Yield Tick objects asynchronously for the requested symbols."""
        yield  # pragma: no cover
