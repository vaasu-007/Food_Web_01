from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.analytics import (
    DashboardAnalyticsResponse,
    WastageAnalyticsResponse,
    DonationAnalyticsResponse,
)
from app.security.dependencies import get_current_user
from app.services.analytics_service import (
    get_dashboard_analytics,
    get_wastage_analytics,
    get_donation_analytics,
)

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/dashboard", response_model=DashboardAnalyticsResponse)
def dashboard_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_dashboard_analytics(db, current_user)


@router.get("/wastage", response_model=WastageAnalyticsResponse)
def wastage_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_wastage_analytics(db, current_user)


@router.get("/donations", response_model=DonationAnalyticsResponse)
def donation_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_donation_analytics(db, current_user)
