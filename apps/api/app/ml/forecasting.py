from __future__ import annotations

import math
import warnings
from dataclasses import asdict, dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, root_mean_squared_error
from sklearn.model_selection import TimeSeriesSplit
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from statsmodels.tsa.arima.model import ARIMA
from xgboost import XGBClassifier

from app.ml.features import FEATURE_COLUMNS, build_features, build_supervised_dataset


@dataclass
class ModelMetrics:
    name: str
    mae: float
    rmse: float
    directional_accuracy: float
    is_baseline: bool = False
    beats_baseline_rmse: bool = False
    beats_baseline_dir: bool = False
    folds: int = 5


@dataclass
class ForecastPoint:
    step: int
    timestamp: str
    predicted_return: float
    predicted_price: float
    lower_band: float
    upper_band: float


def get_walk_forward_splits(n_samples: int, n_splits: int = 5) -> list[tuple[np.ndarray, np.ndarray]]:
    """Return strictly chronological (train_idx, test_idx) folds using TimeSeriesSplit."""
    effective_splits = min(n_splits, max(2, n_samples // 25))
    splitter = TimeSeriesSplit(n_splits=effective_splits)
    return list(splitter.split(np.arange(n_samples)))


def _directional_accuracy(y_true: np.ndarray, y_pred: np.ndarray) -> float:
    if len(y_true) == 0:
        return 0.0
    true_dir = y_true > 0.0
    pred_dir = y_pred > 0.0
    return float(np.mean(true_dir == pred_dir))


def _fit_predict_arima(train_ret: np.ndarray, steps: int) -> np.ndarray:
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            model = ARIMA(train_ret, order=(1, 0, 1)).fit()
            fc = model.forecast(steps=steps)
            return np.asarray(fc, dtype=float)
    except Exception:
        return np.zeros(steps, dtype=float)


def _try_lstm_fold(
    X_train: np.ndarray,
    y_train: np.ndarray,
    X_test: np.ndarray,
) -> np.ndarray | None:
    """Optional Keras LSTM behind feature flag; returns None if TensorFlow is absent."""
    try:
        import tensorflow as tf  # type: ignore
    except ImportError:
        return None

    scaler = StandardScaler()
    X_tr = scaler.fit_transform(X_train).reshape((X_train.shape[0], 1, X_train.shape[1]))
    X_te = scaler.transform(X_test).reshape((X_test.shape[0], 1, X_test.shape[1]))

    model = tf.keras.Sequential(
        [
            tf.keras.layers.Input(shape=(1, X_train.shape[1])),
            tf.keras.layers.LSTM(16),
            tf.keras.layers.Dense(1),
        ]
    )
    model.compile(optimizer="adam", loss="mse")
    model.fit(X_tr, y_train, epochs=8, batch_size=16, verbose=0)
    return model.predict(X_te, verbose=0).reshape(-1)


def evaluate_and_forecast(
    symbol: str,
    df: pd.DataFrame,
    horizon: int = 5,
    n_splits: int = 5,
    enable_lstm: bool = False,
    model_dir: Path | None = None,
) -> dict[str, Any]:
    """Run walk-forward validation on returns, persist artifacts, and forecast `horizon` days."""
    supervised = build_supervised_dataset(df)
    if len(supervised) < 40:
        raise ValueError(f"Need at least 40 supervised rows for {symbol}, got {len(supervised)}")

    X = supervised[FEATURE_COLUMNS].to_numpy(dtype=float)
    y_ret = supervised["target_return"].to_numpy(dtype=float)
    y_dir = supervised["target_direction"].to_numpy(dtype=int)

    splits = get_walk_forward_splits(len(supervised), n_splits=n_splits)

    oof_true: list[float] = []
    oof_preds: dict[str, list[float]] = {
        "Naive Baseline": [],
        "Linear Regression": [],
        "ARIMA(1,0,1)": [],
        "XGBoost": [],
    }
    if enable_lstm:
        oof_preds["LSTM (Keras)"] = []

    for train_idx, test_idx in splits:
        # Chronological sanity guard
        assert int(np.max(train_idx)) < int(np.min(test_idx))

        X_tr, X_te = X[train_idx], X[test_idx]
        y_tr, y_te = y_ret[train_idx], y_ret[test_idx]
        y_dir_tr = y_dir[train_idx]

        oof_true.extend(y_te.tolist())

        # 1. Naive Baseline (tomorrow = today -> 0% return)
        oof_preds["Naive Baseline"].extend(np.zeros(len(test_idx), dtype=float).tolist())

        # 2. Ridge Linear Regression
        lr = Pipeline([("scaler", StandardScaler()), ("ridge", Ridge(alpha=5.0))])
        lr.fit(X_tr, y_tr)
        oof_preds["Linear Regression"].extend(lr.predict(X_te).tolist())

        # 3. ARIMA on stationary returns
        arima_fc = _fit_predict_arima(y_tr, steps=len(test_idx))
        oof_preds["ARIMA(1,0,1)"].extend(arima_fc.tolist())

        # 4. XGBoost Classifier -> directional probability mapped to volatility-scaled return
        xgb = XGBClassifier(
            n_estimators=60,
            max_depth=3,
            learning_rate=0.05,
            subsample=0.8,
            random_state=42,
            eval_metric="logloss",
        )
        # Handle edge case where a small fold has only 1 class
        if len(np.unique(y_dir_tr)) < 2:
            oof_preds["XGBoost"].extend(np.zeros(len(test_idx), dtype=float).tolist())
        else:
            xgb.fit(X_tr, y_dir_tr)
            prob_up = xgb.predict_proba(X_te)[:, 1]
            daily_vol = float(np.std(y_tr)) if len(y_tr) > 1 else 0.01
            xgb_ret = (2.0 * prob_up - 1.0) * daily_vol
            oof_preds["XGBoost"].extend(xgb_ret.tolist())

        # 5. Optional LSTM
        if enable_lstm:
            lstm_pred = _try_lstm_fold(X_tr, y_tr, X_te)
            if lstm_pred is None:
                oof_preds.pop("LSTM (Keras)", None)
            else:
                oof_preds["LSTM (Keras)"].extend(lstm_pred.tolist())

    y_true_arr = np.asarray(oof_true, dtype=float)
    baseline_arr = np.asarray(oof_preds["Naive Baseline"], dtype=float)
    baseline_rmse = float(root_mean_squared_error(y_true_arr, baseline_arr))
    baseline_dir = _directional_accuracy(y_true_arr, baseline_arr)

    metrics_list: list[ModelMetrics] = []
    for name, preds in oof_preds.items():
        pred_arr = np.asarray(preds, dtype=float)
        mae = float(mean_absolute_error(y_true_arr, pred_arr))
        rmse = float(root_mean_squared_error(y_true_arr, pred_arr))
        dir_acc = _directional_accuracy(y_true_arr, pred_arr)
        is_base = name == "Naive Baseline"
        metrics_list.append(
            ModelMetrics(
                name=name,
                mae=round(mae, 6),
                rmse=round(rmse, 6),
                directional_accuracy=round(dir_acc, 4),
                is_baseline=is_base,
                beats_baseline_rmse=(not is_base) and (rmse < baseline_rmse),
                beats_baseline_dir=(not is_base) and (dir_acc > baseline_dir),
                folds=len(splits),
            )
        )

    # Fit final Linear Regression & XGBoost on all supervised rows for forward inference
    final_lr = Pipeline([("scaler", StandardScaler()), ("ridge", Ridge(alpha=5.0))])
    final_lr.fit(X, y_ret)

    final_xgb = XGBClassifier(
        n_estimators=60,
        max_depth=3,
        learning_rate=0.05,
        subsample=0.8,
        random_state=42,
        eval_metric="logloss",
    )
    if len(np.unique(y_dir)) >= 2:
        final_xgb.fit(X, y_dir)

    # Select lowest-RMSE model overall (honest: if nothing beats Naive Baseline, Baseline wins)
    best_metric = min(metrics_list, key=lambda m: m.rmse)
    selected_name = best_metric.name

    # Compute residual std for uncertainty band
    selected_oof = np.asarray(oof_preds[selected_name], dtype=float)
    residual_std = float(np.std(y_true_arr - selected_oof))
    residual_std = max(residual_std, 0.005)

    # Latest causal feature row (last row of full feature frame)
    full_feat = build_features(df).dropna(subset=FEATURE_COLUMNS)
    latest_row = full_feat.iloc[-1]
    latest_X = latest_row[FEATURE_COLUMNS].to_numpy(dtype=float).reshape(1, -1)
    last_close = float(latest_row["close"])
    last_ts = pd.to_datetime(latest_row["timestamp"], utc=True).to_pydatetime()

    # Step-1 predicted return from the selected model
    if selected_name == "Linear Regression":
        step1_ret = float(final_lr.predict(latest_X)[0])
    elif selected_name == "ARIMA(1,0,1)":
        step1_ret = float(_fit_predict_arima(y_ret, steps=horizon)[0])
    elif selected_name == "XGBoost" and len(np.unique(y_dir)) >= 2:
        prob_up = float(final_xgb.predict_proba(latest_X)[0, 1])
        step1_ret = (2.0 * prob_up - 1.0) * float(np.std(y_ret))
    else:
        step1_ret = 0.0

    # Multi-step forecast path (damped mean-reverting return for steps > 1)
    arima_path = _fit_predict_arima(y_ret, steps=horizon) if selected_name == "ARIMA(1,0,1)" else None
    forecast_points: list[ForecastPoint] = []
    running_price = last_close
    for step in range(1, horizon + 1):
        if arima_path is not None:
            ret_s = float(arima_path[step - 1])
        else:
            # Decay predicted return toward 0 over longer horizons to avoid runaway extrapolation
            ret_s = step1_ret * (0.75 ** (step - 1))

        running_price = running_price * (1.0 + ret_s)
        band_width = 1.96 * residual_std * math.sqrt(step) * last_close
        fc_ts = last_ts + timedelta(days=step)
        forecast_points.append(
            ForecastPoint(
                step=step,
                timestamp=fc_ts.isoformat(),
                predicted_return=round(ret_s, 6),
                predicted_price=round(running_price, 2),
                lower_band=round(max(0.01, running_price - band_width), 2),
                upper_band=round(running_price + band_width, 2),
            )
        )

    if model_dir is not None:
        model_dir.mkdir(parents=True, exist_ok=True)
        safe_sym = symbol.replace("^", "IDX_").replace(".", "_")
        joblib.dump(
            {
                "symbol": symbol,
                "trained_at": datetime.now(timezone.utc).isoformat(),
                "selected_model": selected_name,
                "linear_regression": final_lr,
                "metrics": [asdict(m) for m in metrics_list],
            },
            model_dir / f"{safe_sym}.joblib",
        )

    return {
        "symbol": symbol,
        "selected_model": selected_name,
        "residual_std": round(residual_std, 6),
        "models": [asdict(m) for m in metrics_list],
        "forecast": [asdict(f) for f in forecast_points],
    }
