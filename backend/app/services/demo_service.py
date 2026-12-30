"""Demo demand forecasts built from the bundled sample history.

The sample (backend/demo_data/demand_demo.json) comes from the training data. Each series has
60 days of history before a forecast date and the actual sales for the next 7 days, so the
model's forecast can be compared with what really happened. No user data is involved.
"""
import json
from datetime import date
from functools import lru_cache
from pathlib import Path

from fastapi import HTTPException, status

from app.services.demand_model import MODEL_VERSION, forecast_daily

DEMO_FILE = Path(__file__).resolve().parents[2] / "demo_data" / "demand_demo.json"
DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]


@lru_cache(maxsize=1)
def _load_demo() -> dict:
    with DEMO_FILE.open(encoding="utf-8") as fh:
        return json.load(fh)


def list_demo_series() -> list[dict]:
    return [
        {"id": s["id"], "name": s["name"], "start_date": s["start_date"]}
        for s in _load_demo()["series"]
    ]


def demo_forecast(series_id: str) -> dict:
    series = next((s for s in _load_demo()["series"] if s["id"] == series_id), None)
    if series is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Unknown demo series.")

    start = date.fromisoformat(series["start_date"])
    predicted = forecast_daily(series["history"], start)
    if predicted is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Demand model file is not installed in backend/ml_models/.",
        )

    actual = series["actual_next_7_days"]
    daily = []
    for k, (p, a) in enumerate(zip(predicted, actual)):
        day = date.fromordinal(start.toordinal() + k)
        daily.append({
            "day": f"Day {k + 1}",
            "date": str(day),
            "day_of_week": DAY_NAMES[day.weekday()],
            "predicted": round(p, 2),
            "actual": round(a, 2),
        })

    total_pred = round(sum(predicted), 2)
    total_act = round(sum(actual), 2)
    abs_err = sum(abs(p - a) for p, a in zip(predicted, actual))
    wape = round(abs_err / total_act, 4) if total_act > 0 else None

    return {
        "series_id": series["id"],
        "name": series["name"],
        "start_date": series["start_date"],
        "model_status": "ml_model_loaded",
        "model_version": MODEL_VERSION,
        "is_mock_prediction": False,
        "disclaimer": (
            "Demo: forecast from the trained model using 60 days of sample history. "
            "The 'actual' values are real sales from the held-out test period, shown for comparison."
        ),
        "total_7day_predicted": total_pred,
        "total_7day_actual": total_act,
        "wape_7day": wape,
        "daily": daily,
    }


def demo_summary() -> dict:
    """Daily totals across all sample series: actual sales vs model forecast."""
    series_list = _load_demo()["series"]
    totals_pred = [0.0] * 7
    totals_actual = [0.0] * 7
    start = None
    for series in series_list:
        forecast = demo_forecast(series["id"])
        start = forecast["start_date"]
        for k, item in enumerate(forecast["daily"]):
            totals_pred[k] += item["predicted"]
            totals_actual[k] += item["actual"]
    if start is None:
        return {"start_date": None, "daily": []}
    base = date.fromisoformat(start)
    daily = []
    for k in range(7):
        day = date.fromordinal(base.toordinal() + k)
        daily.append({
            "day": f"{DAY_NAMES[day.weekday()][:3]} {day.isoformat()[5:]}",
            "date": day.isoformat(),
            "historical": round(totals_actual[k], 2),
            "predicted": round(totals_pred[k], 2),
        })
    return {
        "model_version": MODEL_VERSION,
        "series_count": len(series_list),
        "disclaimer": "Demo: sum of the five sample products. 'Historical' is actual sales in the sample period.",
        "daily": daily,
    }
