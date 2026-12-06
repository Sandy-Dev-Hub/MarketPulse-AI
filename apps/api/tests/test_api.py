from __future__ import annotations

from datetime import datetime, timezone

from fastapi.testclient import TestClient

from app.db import upsert_bars_sqlite, upsert_symbol_sqlite
from app.main import app
from app.providers.base import DataMode, OHLCVBar


def test_health_endpoint() -> None:
    client = TestClient(app)
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["service"] == "marketpulse-api"
    assert "timestamp" in body


def test_history_endpoint_returns_stored_bars(tmp_path, monkeypatch) -> None:
    db_file = tmp_path / "test.db"
    monkeypatch.setenv("LOCAL_SQLITE_PATH", str(db_file))
    from app.config import get_settings

    get_settings.cache_clear()

    upsert_symbol_sqlite("TEST.NS", "Test Co", "NSE", "IT", "INR", db_path=db_file)
    upsert_bars_sqlite(
        [
            OHLCVBar(
                symbol="TEST.NS",
                timestamp=datetime.now(timezone.utc),
                open=100.0,
                high=105.0,
                low=99.0,
                close=104.0,
                volume=5000.0,
                mode=DataMode.REPLAY,
            )
        ],
        db_path=db_file,
    )

    client = TestClient(app)
    res = client.get("/api/history?symbol=TEST.NS&interval=1d&mode=REPLAY")
    assert res.status_code == 200
    body = res.json()
    assert body["symbol"] == "TEST.NS"
    assert body["count"] == 1
    assert body["bars"][0]["close"] == 104.0
    get_settings.cache_clear()


def test_phase1_endpoints_with_seeded_temp_db(tmp_path, monkeypatch) -> None:
    from datetime import timedelta

    db_file = tmp_path / "phase1.db"
    monkeypatch.setenv("LOCAL_SQLITE_PATH", str(db_file))
    from app.config import get_settings

    get_settings.cache_clear()

    upsert_symbol_sqlite("AAA.NS", "Alpha", "NSE", "IT", "INR", db_path=db_file)
    upsert_symbol_sqlite("BBB.NS", "Beta", "NSE", "Financials", "INR", db_path=db_file)
    base = datetime.now(timezone.utc) - timedelta(days=65)
    for sym, mult in [("AAA.NS", 1.0), ("BBB.NS", 2.0)]:
        bars = [
            OHLCVBar(
                symbol=sym,
                timestamp=base + timedelta(days=i),
                open=(100.0 + i) * mult,
                high=(102.0 + i) * mult,
                low=(99.0 + i) * mult,
                close=(101.0 + i) * mult,
                volume=1000.0 + i * 20,
                mode=DataMode.REPLAY,
            )
            for i in range(60)
        ]
        upsert_bars_sqlite(bars, db_path=db_file)

    client = TestClient(app)

    q_res = client.get("/api/quote?symbol=AAA.NS&mode=REPLAY")
    assert q_res.status_code == 200
    assert q_res.json()["symbol"] == "AAA.NS"

    ind_res = client.get("/api/indicators?symbol=AAA.NS&days=180&mode=REPLAY")
    assert ind_res.status_code == 200
    ind_body = ind_res.json()
    assert ind_body["latest"]["sma_20"] is not None
    assert ind_body["latest"]["rsi_14"] is not None

    gl_res = client.get("/api/gainers-losers?market=NSE&limit=2")
    assert gl_res.status_code == 200
    assert len(gl_res.json()["gainers"]) == 2

    sec_res = client.get("/api/sector-performance?market=NSE")
    assert sec_res.status_code == 200
    assert len(sec_res.json()["sectors"]) == 2

    ms_res = client.get("/api/market-status")
    assert ms_res.status_code == 200
    assert "NSE" in ms_res.json()["markets"]
    assert "NYSE" in ms_res.json()["markets"]

    get_settings.cache_clear()
