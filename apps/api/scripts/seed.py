"""Seed 2 years of daily OHLCV data for ~15 NSE + US symbols and indices."""

from __future__ import annotations

import asyncio
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

# Allow running directly via `python scripts/seed.py` from apps/api
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.db import init_sqlite, upsert_bars_sqlite, upsert_symbol_sqlite
from app.providers.yfinance_provider import DelayedProvider

SEED_SYMBOLS = [
    # Indian Indices & NSE Large Caps
    ("^NSEI", "NIFTY 50", "NSE", "Index", "INR"),
    ("^BSESN", "SENSEX", "BSE", "Index", "INR"),
    ("RELIANCE.NS", "Reliance Industries", "NSE", "Energy", "INR"),
    ("TCS.NS", "Tata Consultancy Services", "NSE", "IT", "INR"),
    ("HDFCBANK.NS", "HDFC Bank", "NSE", "Financials", "INR"),
    ("INFY.NS", "Infosys", "NSE", "IT", "INR"),
    ("ICICIBANK.NS", "ICICI Bank", "NSE", "Financials", "INR"),
    ("ITC.NS", "ITC Limited", "NSE", "Consumer Staples", "INR"),
    ("SBIN.NS", "State Bank of India", "NSE", "Financials", "INR"),
    # US Indices & Large Caps
    ("^GSPC", "S&P 500", "NYSE", "Index", "USD"),
    ("^IXIC", "NASDAQ Composite", "NASDAQ", "Index", "USD"),
    ("AAPL", "Apple Inc.", "NASDAQ", "Technology", "USD"),
    ("MSFT", "Microsoft Corporation", "NASDAQ", "Technology", "USD"),
    ("NVDA", "NVIDIA Corporation", "NASDAQ", "Technology", "USD"),
    ("GOOGL", "Alphabet Inc.", "NASDAQ", "Communication Services", "USD"),
    ("AMZN", "Amazon.com Inc.", "NASDAQ", "Consumer Discretionary", "USD"),
    ("TSLA", "Tesla Inc.", "NASDAQ", "Consumer Discretionary", "USD"),
]


async def seed() -> None:
    db_path = init_sqlite()
    print(f"Seeding database at: {db_path}")

    provider = DelayedProvider()
    end = datetime.now(timezone.utc)
    start = end - timedelta(days=730)

    total_bars = 0
    for symbol, name, exchange, sector, currency in SEED_SYMBOLS:
        upsert_symbol_sqlite(symbol, name, exchange, sector, currency, db_path=db_path)
        bars = await provider.get_history(symbol, start=start, end=end, interval="1d")
        count = upsert_bars_sqlite(bars, interval="1d", db_path=db_path)
        total_bars += count
        print(f"  {symbol:<14} -> {count} bars")

    print(f"Done. Stored {total_bars} bars across {len(SEED_SYMBOLS)} symbols.")


if __name__ == "__main__":
    asyncio.run(seed())
