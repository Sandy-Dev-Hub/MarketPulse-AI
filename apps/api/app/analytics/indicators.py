from __future__ import annotations

import math
import pandas as pd


def sma(series: pd.Series, window: int = 20) -> pd.Series:
    """Simple Moving Average over `window` periods."""
    if window <= 0:
        raise ValueError("window must be positive")
    return series.astype(float).rolling(window=window, min_periods=window).mean()


def ema(series: pd.Series, span: int = 20) -> pd.Series:
    """Exponential Moving Average with standard smoothing factor 2/(span+1)."""
    if span <= 0:
        raise ValueError("span must be positive")
    return series.astype(float).ewm(span=span, adjust=False, min_periods=span).mean()


def rsi(series: pd.Series, window: int = 14) -> pd.Series:
    """Relative Strength Index using Wilder's exponential smoothing."""
    if window <= 0:
        raise ValueError("window must be positive")
    prices = series.astype(float)
    delta = prices.diff()
    gains = delta.clip(lower=0.0)
    losses = (-delta).clip(lower=0.0)

    # Wilder's smoothing uses alpha = 1 / window; adjust=False matches recursive RMA.
    avg_gain = gains.ewm(alpha=1.0 / window, min_periods=window, adjust=False).mean()
    avg_loss = losses.ewm(alpha=1.0 / window, min_periods=window, adjust=False).mean()

    rs = avg_gain / avg_loss.replace(0.0, float("nan"))
    rsi_val = 100.0 - (100.0 / (1.0 + rs))
    # When avg_loss is 0 and avg_gain > 0, RSI is 100; when both are 0, RSI is 50 (flat).
    rsi_val = rsi_val.where(avg_loss != 0.0, other=100.0)
    rsi_val = rsi_val.where((avg_gain != 0.0) | (avg_loss != 0.0), other=50.0)
    # Preserve initial NaNs before the first full `window` of changes.
    rsi_val.iloc[:window] = float("nan")
    return rsi_val


def macd(
    series: pd.Series,
    fast: int = 12,
    slow: int = 26,
    signal: int = 9,
) -> tuple[pd.Series, pd.Series, pd.Series]:
    """Moving Average Convergence Divergence (MACD line, signal line, histogram)."""
    if not (0 < fast < slow):
        raise ValueError("fast must be > 0 and < slow")
    if signal <= 0:
        raise ValueError("signal must be positive")

    prices = series.astype(float)
    fast_ema = prices.ewm(span=fast, adjust=False).mean()
    slow_ema = prices.ewm(span=slow, adjust=False).mean()
    macd_line = fast_ema - slow_ema
    signal_line = macd_line.ewm(span=signal, adjust=False).mean()
    histogram = macd_line - signal_line
    return macd_line, signal_line, histogram


def rolling_volatility(
    series: pd.Series,
    window: int = 20,
    annualize: bool = True,
    trading_days: int = 252,
) -> pd.Series:
    """Rolling standard deviation of simple daily returns."""
    if window <= 1:
        raise ValueError("window must be > 1")
    returns = series.astype(float).pct_change()
    vol = returns.rolling(window=window, min_periods=window).std(ddof=1)
    if annualize:
        vol = vol * math.sqrt(trading_days)
    return vol


def volume_ratio(volume: pd.Series, window: int = 20) -> pd.Series:
    """Current volume divided by its `window`-day simple moving average."""
    if window <= 0:
        raise ValueError("window must be positive")
    vol = volume.astype(float)
    avg_vol = vol.rolling(window=window, min_periods=window).mean()
    return vol / avg_vol.replace(0.0, float("nan"))


def bollinger_bands(
    series: pd.Series,
    window: int = 20,
    num_std: float = 2.0,
) -> tuple[pd.Series, pd.Series, pd.Series]:
    """Bollinger Bands: (upper, middle SMA, lower)."""
    if window <= 1:
        raise ValueError("window must be > 1")
    if num_std <= 0:
        raise ValueError("num_std must be positive")
    prices = series.astype(float)
    middle = sma(prices, window=window)
    std = prices.rolling(window=window, min_periods=window).std(ddof=1)
    upper = middle + num_std * std
    lower = middle - num_std * std
    return upper, middle, lower


def compute_indicators_frame(df: pd.DataFrame) -> pd.DataFrame:
    """Compute all Phase 1 technical indicators on an OHLCV DataFrame."""
    out = df.copy()
    close = out["close"]
    vol = out["volume"]

    out["sma_20"] = sma(close, window=20)
    out["sma_50"] = sma(close, window=50)
    out["ema_12"] = ema(close, span=12)
    out["ema_26"] = ema(close, span=26)
    out["rsi_14"] = rsi(close, window=14)

    macd_line, signal_line, hist = macd(close, fast=12, slow=26, signal=9)
    out["macd"] = macd_line
    out["macd_signal"] = signal_line
    out["macd_hist"] = hist

    out["volatility_20"] = rolling_volatility(close, window=20, annualize=True)
    out["volume_ratio_20"] = volume_ratio(vol, window=20)

    bb_upper, bb_mid, bb_lower = bollinger_bands(close, window=20, num_std=2.0)
    out["bb_upper"] = bb_upper
    out["bb_middle"] = bb_mid
    out["bb_lower"] = bb_lower
    return out
