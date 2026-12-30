from datetime import date
from typing import List, Optional
from pydantic import BaseModel, Field


class ExpiryPredictionRequest(BaseModel):
    product_name: str
    category: str
    quantity: float = Field(..., gt=0)
    purchase_date: date
    expiry_date: date
    storage_type: Optional[str] = "Refrigerated"
    storage_temperature: Optional[str] = "4°C"
    avg_daily_consumption: float = Field(0.0, ge=0)


class ExpiryPredictionResponse(BaseModel):
    model_status: str  # "ml_model_loaded" | "development_mock" | "model_unavailable"
    is_mock_prediction: bool
    disclaimer: str
    expiry_risk_category: str  # Low | Medium | High
    risk_score: float
    estimated_remaining_shelf_life_days: int
    recommended_action: str


class DemandPredictionRequest(BaseModel):
    product_id: int
    product_name: Optional[str] = None
    start_date: date
    historical_sales: List[float] = Field(default_factory=list)
    available_inventory: float = Field(..., ge=0)


class DailyForecastItem(BaseModel):
    forecast_date: date
    day_of_week: str
    predicted_demand: float


class DemandPredictionResponse(BaseModel):
    model_status: str
    is_mock_prediction: bool
    disclaimer: str
    product_id: int
    total_7day_forecasted_demand: float
    available_inventory: float
    shortage_warning: bool
    shortage_quantity: float
    daily_forecast: List[DailyForecastItem]


class PurchaseRecommendationItem(BaseModel):
    product_id: int
    product_name: str
    category: str
    unit: str
    current_inventory: float
    forecasted_7day_demand: float
    min_stock_level: float
    incoming_purchases: float
    recommended_purchase_qty: float
    urgency: str
    explanation: str
