"""Re-compute accuracy metrics for the saved models on their held-out test splits.

Run from the project root:
    python src/evaluate_models.py

Demand: time-based split (last 20% of target dates are the test set).
Expiry: stratified 80/20 split, random_state=42 (same as notebook 02).
"""
from pathlib import Path
import warnings

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    f1_score,
    mean_absolute_error,
    r2_score,
)
from sklearn.model_selection import train_test_split

warnings.filterwarnings("ignore")
ROOT = Path(__file__).resolve().parent.parent
PROC = ROOT / "data" / "processed"
MODELS = ROOT / "models"


def demand_metrics(model_file: str, label: str) -> None:
    obj = joblib.load(MODELS / model_file)
    is_bundle = isinstance(obj, dict)
    if is_bundle:
        feats, cat, encs = obj["features"], obj["categorical"], obj["encoders"]
        model = obj["model"]
    else:  # original Ridge: a bare sklearn Pipeline that encodes categoricals itself
        feats = ["store_nbr", "city", "state", "store_type", "cluster", "family", "sales", "onpromotion",
                 "transactions", "dcoilwtico", "is_national_holiday", "is_regional_holiday",
                 "is_local_holiday", "sales_lag_1", "sales_lag_7", "sales_lag_14", "sales_lag_28",
                 "sales_roll_mean_7", "sales_roll_mean_28", "sales_roll_std_7", "target_day_of_week",
                 "target_day_of_month", "target_month", "target_quarter", "target_is_weekend"]
        cat, encs, model = [], {}, obj
    dd = pd.read_csv(PROC / "demand_processed.csv", parse_dates=["date", "target_date"])
    dd["target_day_of_week"] = dd["target_date"].dt.dayofweek
    dd["target_day_of_month"] = dd["target_date"].dt.day
    dd["target_month"] = dd["target_date"].dt.month
    dd["target_day_of_year"] = dd["target_date"].dt.dayofyear
    dd["target_quarter"] = dd["target_date"].dt.quarter
    dd["target_is_weekend"] = (dd["target_day_of_week"] >= 5).astype(int)
    dd["lag7_over_roll28"] = dd["sales_lag_7"] / (dd["sales_roll_mean_28"] + 1)
    dd["lag1_over_roll7"] = dd["sales_lag_1"] / (dd["sales_roll_mean_7"] + 1)
    dd["roll7_over_roll28"] = dd["sales_roll_mean_7"] / (dd["sales_roll_mean_28"] + 1)

    ud = np.sort(dd["target_date"].unique())
    test_start = ud[int(len(ud) * 0.8)]
    te = dd[dd["target_date"] >= test_start].copy()

    X = te[feats].copy()
    for c in cat:
        X[c] = encs[c].transform(te[[c]]).ravel()
    y = te["target_next_day_sales"].to_numpy()
    p = model.predict(X)
    naive = te["sales"].to_numpy()

    print(f"\n=== DEMAND: {label} ({model_file}) ===")
    print(f"test rows: {len(te):,}  test starts: {test_start}")
    print(f"model  MAE {mean_absolute_error(y, p):8.2f}  R2 {r2_score(y, p):.4f}  "
          f"WAPE {np.abs(y - p).sum() / y.sum():.4f}")
    print(f"naive  MAE {mean_absolute_error(y, naive):8.2f}  R2 {r2_score(y, naive):.4f}  "
          f"WAPE {np.abs(y - naive).sum() / y.sum():.4f}")


def expiry_metrics(model_file: str, label: str) -> None:
    bundle = joblib.load(MODELS / model_file)
    model = bundle["model"] if isinstance(bundle, dict) else bundle
    df = pd.read_csv(PROC / "expiry_processed.csv")
    target = "expiry_risk_proxy_label"
    df["product_category"] = df["product_category"].fillna("Unknown")

    if "v2" in model_file:
        df["stock_vs_reorder"] = df["stock_quantity"] / (df["reorder_level"].abs() + 1)
        df["reorder_qty_vs_stock"] = df["reorder_quantity"] / (df["stock_quantity"].abs() + 1)
        df["log_price"] = np.log1p(df["Unit_Price"].clip(lower=0))
        df["turnover_x_pct"] = df["inventory_turnover_rate"] * df["percentage_numeric"]
        feats = bundle["features"]
    else:
        feats = ["product_category", "warehouse_location", "inventory_status", "stock_quantity",
                 "reorder_level", "reorder_quantity", "Unit_Price",
                 "sales_volume_source_period_unspecified", "inventory_turnover_rate",
                 "percentage_numeric"]

    X, y = df[feats], df[target]
    _, Xte, _, yte = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    p = model.predict(Xte)
    majority = (yte == yte.value_counts().idxmax()).mean()

    print(f"\n=== EXPIRY (proxy label): {label} ({model_file}) ===")
    print(f"test rows: {len(yte)}")
    print(f"accuracy {accuracy_score(yte, p):.4f}   (majority-class baseline {majority:.4f})")
    print(f"balanced accuracy {balanced_accuracy_score(yte, p):.4f}")
    print(f"macro F1 {f1_score(yte, p, average='macro', zero_division=0):.4f}")
    print(classification_report(yte, p, zero_division=0))


if __name__ == "__main__":
    demand_metrics("demand_forecasting_model.pkl", "original Ridge")
    demand_metrics("demand_forecasting_hgb.pkl", "gradient boosting v1")
    demand_metrics("demand_forecasting_hgb_v2.pkl", "gradient boosting v2 (tuned)")
    expiry_metrics("expiry_risk_model.pkl", "original Random Forest")
    expiry_metrics("expiry_risk_model_v2.pkl", "legitimate-feature Random Forest v2")
