from __future__ import annotations

from datetime import datetime, timezone
from zoneinfo import ZoneInfo

import pandas as pd

from app.analytics.market_status import get_market_status
from app.ingestion.pipeline import clean_and_validate_bars, exchange_timezone_for
from app.providers.base import DataMode


def test_ingestion_validates_deduplicates_sorts_and_ffills() -> None:
    df = pd.DataFrame(
        [
            # Out of order + duplicate timestamp + missing close + invalid negative row
            {
                "timestamp": datetime(2025, 1, 3, 9, 15, tzinfo=timezone.utc),
                "open": 102.0,
                "high": 105.0,
                "low": 101.0,
                "close": None,  # should forward-fill from Jan 2 close (101.5)
                "volume": 500.0,
            },
            {
                "timestamp": datetime(2025, 1, 2, 9, 15, tzinfo=timezone.utc),
                "open": 100.0,
                "high": 103.0,
                "low": 99.0,
                "close": 101.5,
                "volume": 400.0,
            },
            {
                "timestamp": datetime(2025, 1, 2, 9, 15, tzinfo=timezone.utc),  # duplicate
                "open": 100.0,
                "high": 103.0,
                "low": 99.0,
                "close": 101.5,
                "volume": 450.0,
            },
            {
                "timestamp": datetime(2025, 1, 4, 9, 15, tzinfo=timezone.utc),
                "open": -5.0,  # invalid negative price -> dropped
                "high": 100.0,
                "low": 95.0,
                "close": 98.0,
                "volume": 100.0,
            },
        ]
    )

    bars, report = clean_and_validate_bars("RELIANCE.NS", df, mode=DataMode.DELAYED)
    assert report.exchange_tz == "Asia/Kolkata"
    assert report.deduplicated == 1
    assert report.forward_filled == 1
    assert report.dropped_invalid == 1
    assert report.valid_count == 2
    assert bars[0].timestamp < bars[1].timestamp
    assert bars[1].close == 101.5  # forward-filled from Jan 2, never backfilled


def test_exchange_timezone_mapping() -> None:
    assert exchange_timezone_for("RELIANCE.NS").key == "Asia/Kolkata"
    assert exchange_timezone_for("^NSEI").key == "Asia/Kolkata"
    assert exchange_timezone_for("AAPL").key == "America/New_York"


def test_market_status_nse_and_nyse_hours() -> None:
    # Monday 2025-01-06 at 10:00 IST (04:30 UTC) -> NSE OPEN, NYSE CLOSED (04:30 ET pre-market)
    ist = ZoneInfo("Asia/Kolkata")
    mon_ist_morning = datetime(2025, 1, 6, 10, 0, tzinfo=ist)
    status = get_market_status(mon_ist_morning)
    assert status["markets"]["NSE"]["is_open"] is True
    assert status["markets"]["NYSE"]["is_open"] is False

    # Sunday 2025-01-05 -> both CLOSED (Weekend)
    sun = datetime(2025, 1, 5, 12, 0, tzinfo=timezone.utc)
    status_sun = get_market_status(sun)
    assert status_sun["markets"]["NSE"]["reason"] == "Weekend"
    assert status_sun["markets"]["NYSE"]["reason"] == "Weekend"

    # Independence Day India (Aug 15, 2025 Friday) at 11:00 IST -> NSE Holiday
    aug15 = datetime(2025, 8, 15, 11, 0, tzinfo=ist)
    status_hol = get_market_status(aug15)
    assert status_hol["markets"]["NSE"]["is_open"] is False
    assert status_hol["markets"]["NSE"]["reason"] == "Exchange holiday"
