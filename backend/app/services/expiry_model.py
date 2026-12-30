"""Expiry proxy-risk model (demo).

The model was trained to reproduce a rule-based PROXY label from stock and order data
(see src/evaluate_models.py). It does not predict observed expiry outcomes, and on held-out
data it is only moderately accurate (about 48% accuracy against a 51% majority baseline).
It is shown in the app only for sample items, and always labelled as such.
"""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

MODEL_FILE = Path(__file__).resolve().parents[2] / "ml_models" / "expiry_risk_model_v2.joblib"
DEMO_FILE = Path(__file__).resolve().parents[2] / "demo_data" / "expiry_demo.json"

LABEL_TEXT = {
    "Past_expiry_at_last_order_date": "Past expiry at last order",
    "Low_proxy": "Low",
    "Medium_proxy": "Medium",
    "High_proxy": "High",
}
ACTION = {
    "Past_expiry_at_last_order_date": "Check the batch today and prioritise it for use or donation.",
    "High_proxy": "Use or donate this batch first.",
    "Medium_proxy": "Plan promotion or donation for this batch.",
    "Low_proxy": "Continue standard storage and first-in, first-out rotation.",
}


@lru_cache(maxsize=1)
def _bundle():
    if not MODEL_FILE.exists():
        return None
    return joblib.load(MODEL_FILE)


@lru_cache(maxsize=1)
def _demo_items() -> list[dict]:
    with DEMO_FILE.open(encoding="utf-8") as fh:
        return json.load(fh)["items"]


def _engineered(row: dict) -> dict:
    """Same feature engineering as in training (src/evaluate_models.py and notebook 02)."""
    stock = float(row["stock_quantity"])
    reorder = float(row["reorder_level"])
    reorder_qty = float(row["reorder_quantity"])
    price = float(row["Unit_Price"])
    turnover = float(row["inventory_turnover_rate"])
    pct = float(row["percentage_numeric"])
    return {
        **row,
        "product_category": row.get("product_category") or "Unknown",
        "stock_vs_reorder": stock / (abs(reorder) + 1),
        "reorder_qty_vs_stock": reorder_qty / (abs(stock) + 1),
        "log_price": float(np.log1p(max(price, 0.0))),
        "turnover_x_pct": turnover * pct,
    }


def predict_demo_items() -> dict:
    bundle = _bundle()
    items = _demo_items()
    if bundle is None:
        return {"available": False, "items": []}

    model = bundle["model"]
    features = bundle["features"]
    rows = [_engineered(item) for item in items]
    frame = pd.DataFrame([{f: r[f] for f in features} for r in rows], columns=features)
    labels = model.predict(frame)
    probs = model.predict_proba(frame)
    classes = list(model.classes_)

    out = []
    for item, label, prob_row in zip(items, labels, probs):
        confidence = float(prob_row[classes.index(label)])
        out.append({
            "id": item["id"],
            "product_name": item["product_name"],
            "product_category": item["product_category"],
            "warehouse_location": item["warehouse_location"],
            "stock_quantity": item["stock_quantity"],
            "predicted_label": str(label),
            "predicted_risk": LABEL_TEXT.get(str(label), str(label)),
            "confidence": round(confidence, 3),
            "recommended_action": ACTION.get(str(label), ""),
            "rule_label": item["rule_label"],
            "matches_rule_label": str(label) == item["rule_label"],
        })
    return {
        "available": True,
        "model": "expiry_risk_model_v2 (proxy-rule classifier)",
        "holdout_accuracy": 0.475,
        "majority_baseline_accuracy": 0.510,
        "disclaimer": (
            "Demo only. This model reproduces a rule-based proxy label built from stock and order data. "
            "It is not an observed expiry outcome and must not be used as a food-safety decision. "
            "On held-out data it is about 48% accurate, no better than always predicting the most common class."
        ),
        "items": out,
    }
