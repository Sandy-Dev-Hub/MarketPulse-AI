from __future__ import annotations

from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from app.db import upsert_bars_sqlite, upsert_symbol_sqlite
from app.main import app
from app.providers.base import DataMode, OHLCVBar
from app.routers.stream import set_active_mode


def test_mode_switch_endpoint() -> None:
    set_active_mode(DataMode.REPLAY)
    client = TestClient(app)

    res = client.get("/api/mode")
    assert res.status_code == 200
    assert res.json()["mode"] == "REPLAY"

    res_post = client.post("/api/mode", json={"mode": "DELAYED"})
    assert res_post.status_code == 200
    assert res_post.json()["mode"] == "DELAYED"

    # Reset back to REPLAY
    set_active_mode(DataMode.REPLAY)


def test_ws_market_streams_replay_ticks_and_pong(tmp_path, monkeypatch) -> None:
    db_file = tmp_path / "ws_test.db"
    monkeypatch.setenv("LOCAL_SQLITE_PATH", str(db_file))
    from app.config import get_settings

    get_settings.cache_clear()
    set_active_mode(DataMode.REPLAY)

    upsert_symbol_sqlite("RELIANCE.NS", "Reliance", "NSE", "Energy", "INR", db_path=db_file)
    base = datetime.now(timezone.utc) - timedelta(days=5)
    bars = [
        OHLCVBar(
            symbol="RELIANCE.NS",
            timestamp=base + timedelta(days=i),
            open=2500.0 + i,
            high=2510.0 + i,
            low=2490.0 + i,
            close=2505.0 + i,
            volume=10000.0,
            mode=DataMode.REPLAY,
        )
        for i in range(3)
    ]
    upsert_bars_sqlite(bars, db_path=db_file)

    client = TestClient(app)
    with client.websocket_connect("/ws/market?symbols=RELIANCE.NS&speed=200") as ws:
        msg1 = ws.receive_json()
        assert msg1["type"] == "tick"
        assert msg1["data"]["symbol"] == "RELIANCE.NS"
        assert msg1["data"]["mode"] == "REPLAY"
        assert msg1["data"]["price"] == 2505.0

        ws.send_json({"type": "ping"})
        # Read until pong arrives (may receive another tick first)
        seen_pong = False
        for _ in range(5):
            msg = ws.receive_json()
            if msg["type"] == "pong":
                seen_pong = True
                break
        assert seen_pong is True

    get_settings.cache_clear()
