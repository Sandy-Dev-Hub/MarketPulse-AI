from __future__ import annotations

from datetime import datetime, timedelta, timezone

import numpy as np
import pandas as pd
from fastapi.testclient import TestClient

from app.db import upsert_bars_sqlite, upsert_symbol_sqlite
from app.main import app
from app.ml.features import FEATURE_COLUMNS, build_features
from app.ml.forecasting import evaluate_and_forecast, get_walk_forward_splits
from app.providers.base import DataMode, OHLCVBar


def _synthetic_ohlcv(n: int = 160, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    base = datetime(2025, 1, 1, 9, 15, tzinfo=timezone.utc)
    returns = rng.normal(loc=0.0005, scale=0.015, size=n)
    prices = 100.0 * np.cumprod(1.0 + returns)
    volumes = rng.integers(1000, 10000, size=n).astype(float)
    return pd.DataFrame(
        {
            "timestamp": [base + timedelta(days=i) for i in range(n)],
            "open": prices * 0.995,
            "high": prices * 1.01,
            "low": prices * 0.99,
            "close": prices,
            "volume": volumes,
        }
    )


def test_no_future_data_leakage_in_features() -> None:
    """Mutating future bars (t > k) MUST NOT change any feature value at t <= k."""
    df_orig = _synthetic_ohlcv(n=120)
    df_mutated = df_orig.copy()

    cutoff = 80
    # Extreme shock in future rows only
    df_mutated.loc[cutoff + 1 :, "close"] *= 5.0
    df_mutated.loc[cutoff + 1 :, "volume"] *= 20.0

    feat_orig = build_features(df_orig)
    feat_mutated = build_features(df_mutated)

    pd.testing.assert_frame_equal(
        feat_orig.loc[:cutoff, FEATURE_COLUMNS],
        feat_mutated.loc[:cutoff, FEATURE_COLUMNS],
    )


def test_walk_forward_splits_are_strictly_chronological() -> None:
    """Every TimeSeriesSplit fold must train strictly before test without shuffling."""
    splits = get_walk_forward_splits(n_samples=150, n_splits=5)
    assert len(splits) == 5
    prev_test_max = -1
    for train_idx, test_idx in splits:
        assert np.max(train_idx) < np.min(test_idx)
        assert np.all(np.diff(train_idx) == 1)
        assert np.all(np.diff(test_idx) == 1)
        assert np.max(test_idx) > prev_test_max
        prev_test_max = int(np.max(test_idx))


def test_metrics_sanity_and_baseline_included(tmp_path) -> None:
    df = _synthetic_ohlcv(n=160)
    result = evaluate_and_forecast(
        symbol="SYNTH.NS",
        df=df,
        horizon=5,
        model_dir=tmp_path,
    )
    models = result["models"]
    names = {m["name"] for m in models}
    assert "Naive Baseline" in names
    assert "Linear Regression" in names
    assert "ARIMA(1,0,1)" in names
    assert "XGBoost" in names

    for m in models:
        assert m["mae"] >= 0.0
        assert m["rmse"] >= m["mae"]
        assert 0.0 <= m["directional_accuracy"] <= 1.0

    assert len(result["forecast"]) == 5
    for pt in result["forecast"]:
        assert pt["lower_band"] <= pt["predicted_price"] <= pt["upper_band"]


def test_forecast_endpoint(tmp_path, monkeypatch) -> None:
    db_file = tmp_path / "forecast_test.db"
    monkeypatch.setenv("LOCAL_SQLITE_PATH", str(db_file))
    from app.config import get_settings

    get_settings.cache_clear()

    df = _synthetic_ohlcv(n=150)
    # Shift timestamps so they fall inside the last 730 days relative to now
    now = datetime.now(timezone.utc)
    start = now - timedelta(days=155)
    upsert_symbol_sqlite("FCST.NS", "Forecast Test", "NSE", "IT", "INR", db_path=db_file)
    bars = [
        OHLCVBar(
            symbol="FCST.NS",
            timestamp=start + timedelta(days=i),
            open=float(row["open"]),
            high=float(row["high"]),
            low=float(row["low"]),
            close=float(row["close"]),
            volume=float(row["volume"]),
            mode=DataMode.REPLAY,
        )
        for i, row in df.iterrows()
    ]
    upsert_bars_sqlite(bars, db_path=db_file)

    client = TestClient(app)
    res = client.get("/api/forecast?symbol=FCST.NS&horizon=5&mode=REPLAY")
    assert res.status_code == 200
    body = res.json()
    assert body["symbol"] == "FCST.NS"
    assert len(body["forecast"]) == 5
    assert len(body["models"]) >= 4
    assert "caveat" in body
    get_settings.cache_clear()
