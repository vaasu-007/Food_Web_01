from fastapi import APIRouter, Depends
from app.models.user import User, UserRole
from app.schemas.prediction import (
    ExpiryPredictionRequest,
    ExpiryPredictionResponse,
    DemandPredictionRequest,
    DemandPredictionResponse,
)
from app.security.dependencies import require_roles
from app.services.prediction_service import predict_expiry_risk, predict_7day_demand
from app.services.demo_service import list_demo_series, demo_forecast, demo_summary
from app.services.expiry_model import predict_demo_items

router = APIRouter(prefix="/api/predictions", tags=["AI Predictions"])


@router.get("/demo/demand")
def demo_demand_series():
    """Sample series for the demo page. Public: uses bundled sample data only."""
    return list_demo_series()


@router.get("/demo/demand/summary")
def demo_demand_summary():
    """Daily totals across the sample products (actual vs forecast) for the overview chart."""
    return demo_summary()


@router.get("/demo/expiry")
def demo_expiry_predictions():
    """Proxy-risk model predictions for sample inventory items (labelled as demo)."""
    return predict_demo_items()


@router.get("/demo/demand/{series_id}")
def demo_demand_forecast(series_id: str):
    """Forecast from the trained model for one sample series, compared with the actual sales."""
    return demo_forecast(series_id)


@router.post("/expiry", response_model=ExpiryPredictionResponse)
def expiry_risk_prediction(
    payload: ExpiryPredictionRequest,
    _: User = Depends(require_roles(UserRole.DONOR, UserRole.ADMIN)),
):
    return predict_expiry_risk(payload)


@router.post("/demand", response_model=DemandPredictionResponse)
def demand_forecast(
    payload: DemandPredictionRequest,
    _: User = Depends(require_roles(UserRole.DONOR, UserRole.ADMIN)),
):
    return predict_7day_demand(payload)
