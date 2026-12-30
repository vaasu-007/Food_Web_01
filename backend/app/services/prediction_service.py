import os
from datetime import date, timedelta
from typing import Optional

import joblib
from fastapi import HTTPException, status

from app.config import settings
from app.services.demand_model import MIN_HISTORY, MODEL_VERSION, forecast_daily
from app.schemas.prediction import (
    ExpiryPredictionRequest,
    ExpiryPredictionResponse,
    DemandPredictionRequest,
    DemandPredictionResponse,
    DailyForecastItem,
)

DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]


def _load_model_if_exists(path: str):
    if path and os.path.exists(path):
        return joblib.load(path)
    return None


def predict_expiry_risk(payload: ExpiryPredictionRequest) -> ExpiryPredictionResponse:
    model = _load_model_if_exists(settings.EXPIRY_MODEL_PATH)
    days_remaining = max(0, (payload.expiry_date - date.today()).days)

    if model is not None:
        # When the ML developer supplies expiry_model.joblib, map features here.
        # Kept modular so model input schema can be adapted in one place.
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Trained expiry model file detected; feature mapping must match model schema.",
        )

    if not settings.ALLOW_DEV_MOCK_PREDICTIONS:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Expiry prediction ML model is not yet installed in ml_models/.",
        )

    # Clearly marked development mock (NOT a real ML model or food safety certification)
    if days_remaining <= 1:
        risk_category = "High"
        risk_score = 0.88
        action = "Prioritize immediate menu usage or publish eligible surplus donation."
    elif days_remaining <= 5:
        risk_category = "Medium"
        risk_score = 0.54
        action = "Monitor batch closely and schedule promotional or donation allocation."
    else:
        risk_category = "Low"
        risk_score = 0.18
        action = "Continue standard storage and FIFO rotation."

    return ExpiryPredictionResponse(
        model_status="development_mock",
        is_mock_prediction=True,
        disclaimer=(
            "Development mock estimate only — ML model not yet loaded. "
            "Never treat expiry risk predictions as food safety certification."
        ),
        expiry_risk_category=risk_category,
        risk_score=risk_score,
        estimated_remaining_shelf_life_days=days_remaining,
        recommended_action=action,
    )


def _real_demand_forecast(payload: DemandPredictionRequest) -> Optional[list[float]]:
    """Forecast from the trained history-only model.

    Returns None if the model file is missing or there are fewer than MIN_HISTORY days of
    history (historical_sales must be oldest first and end the day before start_date).
    """
    if len(payload.historical_sales) < MIN_HISTORY:
        return None
    return forecast_daily(payload.historical_sales, payload.start_date)


def predict_7day_demand(payload: DemandPredictionRequest) -> DemandPredictionResponse:
    daily_values = _real_demand_forecast(payload)

    if daily_values is not None:
        daily = [
            DailyForecastItem(
                forecast_date=payload.start_date + timedelta(days=offset),
                day_of_week=DAY_NAMES[(payload.start_date + timedelta(days=offset)).weekday()],
                predicted_demand=value,
            )
            for offset, value in enumerate(daily_values)
        ]
        total_demand = round(sum(daily_values), 2)
        shortage_qty = round(max(0.0, total_demand - payload.available_inventory), 2)
        return DemandPredictionResponse(
            model_status="ml_model_loaded",
            is_mock_prediction=False,
            disclaimer=(
                f"Forecast from a trained model ({MODEL_VERSION}) using only this product's sales "
                "history. On held-out data its one-day error is about 15% of sales (WAPE 0.15) and "
                "its 7-day error about 17%. Forecasts beyond the first days are less reliable. "
                "Use as a planning aid, not a guarantee."
            ),
            product_id=payload.product_id,
            total_7day_forecasted_demand=total_demand,
            available_inventory=payload.available_inventory,
            shortage_warning=shortage_qty > 0,
            shortage_quantity=shortage_qty,
            daily_forecast=daily,
        )

    if not settings.ALLOW_DEV_MOCK_PREDICTIONS:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Demand forecasting ML model is not yet installed in ml_models/.",
        )

    avg_hist = (
        sum(payload.historical_sales) / len(payload.historical_sales)
        if payload.historical_sales
        else 12.0
    )

    daily: list[DailyForecastItem] = []
    for offset in range(7):
        f_date = payload.start_date + timedelta(days=offset)
        day_name = DAY_NAMES[f_date.weekday()]
        # Slight weekend factor for development mock realism
        multiplier = 1.15 if f_date.weekday() >= 4 else 1.0
        predicted = round(avg_hist * multiplier, 2)
        daily.append(
            DailyForecastItem(
                forecast_date=f_date,
                day_of_week=day_name,
                predicted_demand=predicted,
            )
        )

    total_demand = round(sum(d.predicted_demand for d in daily), 2)
    shortage_qty = round(max(0.0, total_demand - payload.available_inventory), 2)

    return DemandPredictionResponse(
        model_status="development_mock",
        is_mock_prediction=True,
        disclaimer="Development mock forecast only — ML model not yet loaded.",
        product_id=payload.product_id,
        total_7day_forecasted_demand=total_demand,
        available_inventory=payload.available_inventory,
        shortage_warning=shortage_qty > 0,
        shortage_quantity=shortage_qty,
        daily_forecast=daily,
    )
