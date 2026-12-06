from __future__ import annotations

import pandas as pd

from app.analytics.indicators import compute_indicators_frame

FEATURE_COLUMNS = [
    "ret_1d",
    "ret_2d",
    "ret_5d",
    "sma_20_ratio",
    "sma_50_ratio",
    "ema_spread",
    "rsi_14_norm",
    "macd_hist_norm",
    "volatility_20",
    "volume_ratio_20",
]


def build_features(df: pd.DataFrame) -> pd.DataFrame:
    """Build strictly causal features using ONLY data available at or before time t.

    Never uses centered windows, future shifts, or backfilling.
    """
    if df.empty:
        return pd.DataFrame(columns=["timestamp", "close", *FEATURE_COLUMNS])

    work = df.sort_values("timestamp").reset_index(drop=True)
    ind = compute_indicators_frame(work)

    close = ind["close"].astype(float)
    out = pd.DataFrame(
        {
            "timestamp": ind["timestamp"],
            "close": close,
            "ret_1d": close.pct_change(1),
            "ret_2d": close.pct_change(2),
            "ret_5d": close.pct_change(5),
            "sma_20_ratio": (close / ind["sma_20"]) - 1.0,
            "sma_50_ratio": (close / ind["sma_50"]) - 1.0,
            "ema_spread": (ind["ema_12"] / ind["ema_26"]) - 1.0,
            "rsi_14_norm": ind["rsi_14"] / 100.0,
            "macd_hist_norm": ind["macd_hist"] / close.replace(0.0, float("nan")),
            "volatility_20": ind["volatility_20"],
            "volume_ratio_20": ind["volume_ratio_20"],
        }
    )
    return out


def build_supervised_dataset(df: pd.DataFrame) -> pd.DataFrame:
    """Attach next-day return and direction targets; drop rows with incomplete windows."""
    feat = build_features(df)
    if feat.empty:
        return feat

    # Shift(-1) aligns t+1 return as the target for features observed at time t.
    feat["target_return"] = feat["close"].shift(-1) / feat["close"] - 1.0
    feat["target_direction"] = (feat["target_return"] > 0.0).astype(int)
    return feat.dropna(subset=[*FEATURE_COLUMNS, "target_return"]).reset_index(drop=True)
