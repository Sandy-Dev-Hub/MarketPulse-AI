from __future__ import annotations

import sqlite3
from datetime import datetime, timezone
from pathlib import Path

from app.config import get_settings
from app.providers.base import DataMode, OHLCVBar, ensure_utc


def init_sqlite(db_path: Path | None = None) -> Path:
    """Create local SQLite tables matching the core OHLCV & symbol schema."""
    path = db_path or get_settings().sqlite_path
    path.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(path) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS symbols (
                symbol TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                exchange TEXT NOT NULL,
                sector TEXT,
                currency TEXT NOT NULL DEFAULT 'USD'
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS ohlcv_bars (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                symbol TEXT NOT NULL,
                interval TEXT NOT NULL DEFAULT '1d',
                ts TEXT NOT NULL,
                open REAL NOT NULL,
                high REAL NOT NULL,
                low REAL NOT NULL,
                close REAL NOT NULL,
                volume REAL NOT NULL DEFAULT 0,
                UNIQUE (symbol, interval, ts)
            )
            """
        )
        conn.execute(
            """
            CREATE INDEX IF NOT EXISTS idx_ohlcv_bars_symbol_ts
            ON ohlcv_bars (symbol, ts DESC)
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS model_metrics (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                symbol TEXT NOT NULL,
                model_name TEXT NOT NULL,
                mae REAL NOT NULL,
                rmse REAL NOT NULL,
                directional_accuracy REAL NOT NULL,
                is_baseline INTEGER NOT NULL DEFAULT 0,
                trained_at TEXT NOT NULL
            )
            """
        )
    return path


def upsert_symbol_sqlite(
    symbol: str,
    name: str,
    exchange: str,
    sector: str | None,
    currency: str,
    db_path: Path | None = None,
) -> None:
    path = init_sqlite(db_path)
    with sqlite3.connect(path) as conn:
        conn.execute(
            """
            INSERT INTO symbols (symbol, name, exchange, sector, currency)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(symbol) DO UPDATE SET
                name = excluded.name,
                exchange = excluded.exchange,
                sector = excluded.sector,
                currency = excluded.currency
            """,
            (symbol, name, exchange, sector, currency),
        )


def upsert_bars_sqlite(
    bars: list[OHLCVBar],
    interval: str = "1d",
    db_path: Path | None = None,
) -> int:
    if not bars:
        return 0
    path = init_sqlite(db_path)
    rows = [
        (
            b.symbol,
            interval,
            ensure_utc(b.timestamp).isoformat(),
            b.open,
            b.high,
            b.low,
            b.close,
            b.volume,
        )
        for b in bars
    ]
    with sqlite3.connect(path) as conn:
        conn.executemany(
            """
            INSERT INTO ohlcv_bars (symbol, interval, ts, open, high, low, close, volume)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(symbol, interval, ts) DO UPDATE SET
                open = excluded.open,
                high = excluded.high,
                low = excluded.low,
                close = excluded.close,
                volume = excluded.volume
            """,
            rows,
        )
    return len(rows)


def load_bars_sqlite(
    symbol: str,
    start: datetime | None = None,
    end: datetime | None = None,
    interval: str = "1d",
    db_path: Path | None = None,
) -> list[OHLCVBar]:
    path = init_sqlite(db_path)
    query = (
        "SELECT symbol, ts, open, high, low, close, volume "
        "FROM ohlcv_bars WHERE symbol = ? AND interval = ?"
    )
    params: list[str] = [symbol, interval]
    if start is not None:
        query += " AND ts >= ?"
        params.append(ensure_utc(start).isoformat())
    if end is not None:
        query += " AND ts <= ?"
        params.append(ensure_utc(end).isoformat())
    query += " ORDER BY ts ASC"

    with sqlite3.connect(path) as conn:
        rows = conn.execute(query, params).fetchall()

    bars: list[OHLCVBar] = []
    for sym, ts_str, o, h, l, c, v in rows:
        ts = datetime.fromisoformat(ts_str)
        if ts.tzinfo is None:
            ts = ts.replace(tzinfo=timezone.utc)
        bars.append(
            OHLCVBar(
                symbol=sym,
                timestamp=ts,
                open=o,
                high=h,
                low=l,
                close=c,
                volume=v,
                mode=DataMode.REPLAY,
            )
        )
    return bars


def list_symbols_sqlite(db_path: Path | None = None) -> list[dict[str, str | None]]:
    """Return all registered symbols with exchange, sector, and currency metadata."""
    path = init_sqlite(db_path)
    with sqlite3.connect(path) as conn:
        rows = conn.execute(
            "SELECT symbol, name, exchange, sector, currency FROM symbols ORDER BY symbol ASC"
        ).fetchall()
    return [
        {
            "symbol": r[0],
            "name": r[1],
            "exchange": r[2],
            "sector": r[3],
            "currency": r[4],
        }
        for r in rows
    ]


def save_model_metrics_sqlite(
    symbol: str,
    metrics: list[dict],
    db_path: Path | None = None,
) -> None:
    """Persist walk-forward evaluation metrics for a symbol."""
    path = init_sqlite(db_path)
    now = datetime.now(timezone.utc).isoformat()
    rows = [
        (
            symbol,
            m["name"],
            float(m["mae"]),
            float(m["rmse"]),
            float(m["directional_accuracy"]),
            1 if m.get("is_baseline") else 0,
            now,
        )
        for m in metrics
    ]
    with sqlite3.connect(path) as conn:
        conn.execute("DELETE FROM model_metrics WHERE symbol = ?", (symbol,))
        conn.executemany(
            """
            INSERT INTO model_metrics (symbol, model_name, mae, rmse, directional_accuracy, is_baseline, trained_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            rows,
        )
