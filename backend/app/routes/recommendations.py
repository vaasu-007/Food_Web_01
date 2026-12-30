from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.business import Business
from app.schemas.prediction import PurchaseRecommendationItem
from app.security.dependencies import get_current_donor_business
from app.services.recommendation_service import get_purchase_recommendations

router = APIRouter(prefix="/api/recommendations", tags=["Purchase Recommendations"])


@router.get("/purchase", response_model=list[PurchaseRecommendationItem])
def purchase_recommendations(
    business: Business = Depends(get_current_donor_business),
    db: Session = Depends(get_db),
):
    return get_purchase_recommendations(db, business)
