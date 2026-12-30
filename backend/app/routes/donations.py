from typing import Optional
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.business import Business
from app.models.organization import Organization
from app.models.donation import DonationStatus
from app.schemas.donation import (
    DonationCreateRequest,
    DonationResponse,
    DonationRequestCreate,
    DonationRequestResponse,
    RejectRequestBody,
    CollectionConfirmBody,
)
from app.security.dependencies import (
    get_current_user,
    get_current_donor_business,
    get_current_receiver_org,
)
from app.services.donation_service import (
    create_donation_listing,
    list_donations,
    get_donation_by_id,
    request_donation,
    approve_request,
    reject_request,
    confirm_collection,
    list_requests,
)

router = APIRouter(tags=["Donations & Collections"])


@router.get("/api/donations", response_model=list[DonationResponse])
def get_donations(
    city: Optional[str] = None,
    category: Optional[str] = None,
    status_filter: Optional[DonationStatus] = None,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_donations(db, city=city, category=category, status_filter=status_filter)


@router.post("/api/donations", response_model=DonationResponse, status_code=status.HTTP_201_CREATED)
def publish_donation(
    payload: DonationCreateRequest,
    business: Business = Depends(get_current_donor_business),
    db: Session = Depends(get_db),
):
    return create_donation_listing(db, business, payload)


@router.get("/api/donations/{donation_id}", response_model=DonationResponse)
def get_donation(
    donation_id: int,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_donation_by_id(db, donation_id)


@router.post(
    "/api/donations/{donation_id}/request",
    response_model=DonationRequestResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_donation_request(
    donation_id: int,
    payload: DonationRequestCreate,
    org: Organization = Depends(get_current_receiver_org),
    db: Session = Depends(get_db),
):
    return request_donation(db, org, donation_id, payload)


@router.get("/api/requests", response_model=list[DonationRequestResponse])
def get_requests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Donor: requests on their donations. Receiver: their organization's requests."""
    return list_requests(db, current_user)


@router.put("/api/requests/{request_id}/approve", response_model=DonationRequestResponse)
def approve_donation_request(
    request_id: int,
    business: Business = Depends(get_current_donor_business),
    db: Session = Depends(get_db),
):
    return approve_request(db, business, request_id)


@router.put("/api/requests/{request_id}/reject", response_model=DonationRequestResponse)
def reject_donation_request(
    request_id: int,
    payload: RejectRequestBody,
    business: Business = Depends(get_current_donor_business),
    db: Session = Depends(get_db),
):
    return reject_request(db, business, request_id, payload.rejection_reason)


@router.put("/api/collections/{collection_id}/confirm", response_model=DonationRequestResponse)
def confirm_donation_collection(
    collection_id: int,
    payload: CollectionConfirmBody,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return confirm_collection(db, current_user, collection_id, payload)
