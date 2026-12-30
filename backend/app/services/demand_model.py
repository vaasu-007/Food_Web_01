"""History-only demand forecaster.

The model is trained on daily unit sales per store x product family (see
src/evaluate_models.py and notebooks). At serving time it only sees a product's
own sales history, so it can be called with the API's `historical_sales` list.

Feature definitions mirror the training data exactly:
  - sales            = value on the last observed day (day t)
  - lag_k            = value k days before t (lag_1 = t-1 ...)
  - roll_mean_w      = mean of the w days BEFORE t (day t excluded)
  - roll_std_7       = sample std of the 7 days BEFORE t
  - calendar         = features of the day being predicted
All level-type features are divided by (28-day mean + 1), and the target is
predicted as a ratio of the same level, so the model is scale-free.
"""
from __future__ import annotations

import math
from datetime import date, timedelta
from pathlib import Path
from typing import Optional

import joblib
import numpy as np
import pandas as pd

MODEL_VERSION = "history-only-v1"
HORIZON = 7
MIN_HISTORY = 29  # the last observed day plus the 28 days before it (28-day window)

_bundle = None


def load_bundle(path: Path):
    """Load and cache the model bundle. Returns None if the file is missing."""
    global _bundle
    if _bundle is None:
        if not path.exists():
            return None
        _bundle = joblib.load(path)
    return _bundle


def _features(h: list[float], target_day: date) -> tuple[np.ndarray, float]:
    """Feature row for predicting `target_day`. h[-1] is the last observed day (t).

    Requires len(h) >= MIN_HISTORY.
    """
    n = len(h)
    sales = h[n - 1]                      # day t
    lag1, lag7, lag14, lag28 = h[n - 2], h[n - 8], h[n - 15], h[n - 29]
    last7 = np.asarray(h[n - 8:n - 1], dtype=float)    # days t-7 .. t-1
    last28 = np.asarray(h[n - 29:n - 1], dtype=float)  # days t-28 .. t-1
    roll7 = float(last7.mean())
    roll28 = float(last28.mean())
    std7 = float(last7.std(ddof=1))

    scale = roll28 + 1.0
    dow = target_day.weekday()
    return np.array([
        sales / scale, lag1 / scale, lag7 / scale, lag14 / scale, lag28 / scale,
        roll7 / scale, roll28 / scale, std7 / scale,
        dow, target_day.day, target_day.month, (target_day.month - 1) // 3 + 1, int(dow >= 5),
    ], dtype=float), scale


def forecast_daily(history: list[float], start_date: date, horizon: int = HORIZON) -> Optional[list[float]]:
    """Recursive multi-day forecast. `history` ends the day before `start_date`.

    Returns None if the model is not loaded. Raises ValueError if history is too short.
    """
    if len(history) < MIN_HISTORY:
        raise ValueError(f"At least {MIN_HISTORY} days of sales history are required.")
    bundle = load_bundle(_model_path())
    if bundle is None:
        return None
    model = bundle["model"]
    names = bundle["features"]
    h = [float(v) for v in history]
    out: list[float] = []
    for k in range(horizon):
        day = start_date + timedelta(days=k)
        x, scale = _features(h, day)
        ratio = float(model.predict(pd.DataFrame([x], columns=names))[0])
        value = max(0.0, ratio * scale)
        out.append(round(value, 2))
        h.append(value)  # feed the forecast back in for the next day
    return out


def _model_path() -> Path:
    from app.config import settings
    return Path(settings.DEMAND_MODEL_PATH)
