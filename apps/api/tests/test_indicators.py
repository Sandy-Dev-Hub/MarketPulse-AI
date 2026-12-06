from __future__ import annotations

import math
import pandas as pd
import pytest

from app.analytics.indicators import (
    bollinger_bands,
    ema,
    macd,
    rolling_volatility,
    rsi,
    sma,
    volume_ratio,
)


def test_sma_matches_hand_computation() -> None:
    s = pd.Series([10.0, 20.0, 30.0, 40.0, 50.0])
    out = sma(s, window=3)
    assert math.isnan(out.iloc[0])
    assert math.isnan(out.iloc[1])
    assert out.iloc[2] == pytest.approx(20.0)  # (10+20+30)/3
    assert out.iloc[3] == pytest.approx(30.0)  # (20+30+40)/3
    assert out.iloc[4] == pytest.approx(40.0)  # (30+40+50)/3


def test_ema_matches_hand_computation() -> None:
    # For span=3, alpha = 2 / (3 + 1) = 0.5
    s = pd.Series([10.0, 20.0, 30.0, 40.0])
    out = ema(s, span=3)
    # Recursive EWM with adjust=False:
    # e0 = 10
    # e1 = 0.5*20 + 0.5*10 = 15
    # e2 = 0.5*30 + 0.5*15 = 22.5
    # e3 = 0.5*40 + 0.5*22.5 = 31.25
    assert math.isnan(out.iloc[0])
    assert math.isnan(out.iloc[1])
    assert out.iloc[2] == pytest.approx(22.5)
    assert out.iloc[3] == pytest.approx(31.25)


def test_rsi_monotonic_up_and_hand_computed() -> None:
    # Strictly increasing series -> avg_loss == 0 -> RSI == 100 after window
    up = pd.Series([float(i) for i in range(1, 20)])
    out_up = rsi(up, window=14)
    assert math.isnan(out_up.iloc[13])
    assert out_up.iloc[14] == pytest.approx(100.0)

    # Known alternating sequence with window=2 (alpha = 0.5):
    # prices: [10, 12, 11, 13] -> deltas: [NaN, +2, -1, +2]
    # gains:  [NaN, 2, 0, 2], losses: [NaN, 0, 1, 0]
    # ewm(alpha=0.5, adjust=False) starting at index 1:
    #   idx1: avg_gain=2.0, avg_loss=0.0
    #   idx2: avg_gain=0.5*0 + 0.5*2 = 1.0, avg_loss=0.5*1 + 0.5*0 = 0.5 -> RS=2 -> RSI=66.6667
    #   idx3: avg_gain=0.5*2 + 0.5*1 = 1.5, avg_loss=0.5*0 + 0.5*0.5 = 0.25 -> RS=6 -> RSI=85.7143
    seq = pd.Series([10.0, 12.0, 11.0, 13.0])
    out = rsi(seq, window=2)
    assert math.isnan(out.iloc[1])
    assert out.iloc[2] == pytest.approx(100.0 - 100.0 / 3.0, rel=1e-4)
    assert out.iloc[3] == pytest.approx(100.0 - 100.0 / 7.0, rel=1e-4)


def test_macd_constant_and_linear_series() -> None:
    # Constant series -> fast EMA == slow EMA -> MACD, signal, hist all 0
    const = pd.Series([100.0] * 40)
    m, sig, hist = macd(const, fast=12, slow=26, signal=9)
    assert m.iloc[-1] == pytest.approx(0.0)
    assert sig.iloc[-1] == pytest.approx(0.0)
    assert hist.iloc[-1] == pytest.approx(0.0)

    # Strictly rising series -> fast EMA > slow EMA -> MACD > 0
    rising = pd.Series([100.0 + i for i in range(40)])
    m2, sig2, hist2 = macd(rising, fast=12, slow=26, signal=9)
    assert m2.iloc[-1] > 0.0
    assert hist2.iloc[-1] == pytest.approx(m2.iloc[-1] - sig2.iloc[-1])


def test_rolling_volatility_matches_hand_computation() -> None:
    # Prices: 100, 110 (+10%), 99 (-10%), 108.9 (+10%)
    prices = pd.Series([100.0, 110.0, 99.0, 108.9])
    vol = rolling_volatility(prices, window=3, annualize=False)
    # Returns = [0.10, -0.10, 0.10]; mean = 1/30; sample std (ddof=1):
    rets = [0.10, -0.10, 0.10]
    mean_r = sum(rets) / 3.0
    expected_std = math.sqrt(sum((r - mean_r) ** 2 for r in rets) / 2.0)
    assert vol.iloc[3] == pytest.approx(expected_std, rel=1e-6)


def test_volume_ratio_matches_hand_computation() -> None:
    vols = pd.Series([100.0, 200.0, 300.0, 400.0])
    vr = volume_ratio(vols, window=3)
    # At idx 2: vol=300, avg(100,200,300)=200 -> 1.5
    # At idx 3: vol=400, avg(200,300,400)=300 -> 4/3
    assert math.isnan(vr.iloc[1])
    assert vr.iloc[2] == pytest.approx(1.5)
    assert vr.iloc[3] == pytest.approx(4.0 / 3.0)


def test_bollinger_bands_matches_hand_computation() -> None:
    s = pd.Series([10.0, 20.0, 30.0])
    upper, mid, lower = bollinger_bands(s, window=3, num_std=2.0)
    # mean = 20, sample std([10,20,30], ddof=1) = 10
    assert mid.iloc[2] == pytest.approx(20.0)
    assert upper.iloc[2] == pytest.approx(40.0)
    assert lower.iloc[2] == pytest.approx(0.0)
