from __future__ import annotations

import logging
from dataclasses import dataclass
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

import pandas as pd

from app.db import upsert_bars_sqlite
from app.providers.base import DataMode, MarketDataProvider, OHLCVBar

logger = logging.getLogger(__name__)

IST = ZoneInfo("Asia/Kolkata")
ET = ZoneInfo("America/New_York")


def exchange_timezone_for(symbol: str) -> ZoneInfo:
    """Return the exchange local timezone for NSE (.NS / ^NSEI) vs US tickers."""
    upper = symbol.upper()
    if upper.endswith(".NS") or upper.endswith(".BO") or upper in {"^NSEI", "^BSESN"}:
        return IST
    return ET


@dataclass
class IngestionReport:
    symbol: str
    raw_count: int
    valid_count: int
    dropped_invalid: int
    deduplicated: int
    forward_filled: int
    exchange_tz: str


def clean_and_validate_bars(
    symbol: str,
    bars: list[OHLCVBar] | pd.DataFrame,
    mode: DataMode = DataMode.DELAYED,
) -> tuple[list[OHLCVBar], IngestionReport]:
    """Validate, deduplicate, sort, and safely forward-fill OHLCV bars.

    Why forward-fill only (never backfill): backfilling copies future prices into
    past rows, which would introduce look-ahead data leakage into ML features.
    """
    tz = exchange_timezone_for(symbol)
    if isinstance(bars, list):
        if not bars:
            return [], IngestionReport(symbol, 0, 0, 0, 0, 0, tz.key)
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
    else:
        df = bars.copy()

    raw_count = len(df)
    if raw_count == 0:
        return [], IngestionReport(symbol, 0, 0, 0, 0, 0, tz.key)

    # Normalise timestamps to exchange timezone first, then store canonical UTC.
    ts_series = pd.to_datetime(df["timestamp"], utc=True)
    df["timestamp"] = ts_series.dt.tz_convert(tz).dt.tz_convert(timezone.utc)

    # Sort chronologically before deduplication or forward-fill.
    df = df.sort_values("timestamp").reset_index(drop=True)

    before_dedup = len(df)
    df = df.drop_duplicates(subset=["timestamp"], keep="last").reset_index(drop=True)
    deduplicated = before_dedup - len(df)

    # Count missing OHLC values before forward-filling.
    price_cols = ["open", "high", "low", "close"]
    missing_before = int(df[price_cols].isna().sum().sum())
    if missing_before > 0:
        df[price_cols] = df[price_cols].ffill()
        logger.info("Forward-filled %d missing price cells for %s", missing_before, symbol)
    df["volume"] = df["volume"].fillna(0.0)

    # Drop leading rows that remain NaN (no prior bar to ffill from) or invalid prices.
    valid_mask = (
        df["open"].notna()
        & df["high"].notna()
        & df["low"].notna()
        & df["close"].notna()
        & (df["open"] > 0)
        & (df["high"] > 0)
        & (df["low"] > 0)
        & (df["close"] > 0)
        & (df["high"] >= df["low"])
        & (df["volume"] >= 0)
    )
    dropped_invalid = int((~valid_mask).sum())
    df = df[valid_mask].reset_index(drop=True)

    cleaned: list[OHLCVBar] = []
    for _, row in df.iterrows():
        cleaned.append(
            OHLCVBar(
                symbol=symbol.upper(),
                timestamp=row["timestamp"].to_pydatetime(),
                open=float(row["open"]),
                high=float(row["high"]),
                low=float(row["low"]),
                close=float(row["close"]),
                volume=float(row["volume"]),
                mode=mode,
            )
        )

    report = IngestionReport(
        symbol=symbol.upper(),
        raw_count=raw_count,
        valid_count=len(cleaned),
        dropped_invalid=dropped_invalid,
        deduplicated=deduplicated,
        forward_filled=missing_before,
        exchange_tz=tz.key,
    )
    return cleaned, report


async def ingest_symbol(
    provider: MarketDataProvider,
    symbol: str,
    start: datetime,
    end: datetime,
    interval: str = "1d",
) -> IngestionReport:
    """Fetch bars from a provider, clean/validate them, and upsert into storage."""
    raw_bars = await provider.get_history(symbol, start=start, end=end, interval=interval)
    cleaned, report = clean_and_validate_bars(symbol, raw_bars, mode=provider.mode)
    if cleaned:
        upsert_bars_sqlite(cleaned, interval=interval)
    return report
