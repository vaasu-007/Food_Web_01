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

router = APIRouter(prefix="/api/predictions", tags=["AI Predictions"])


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
