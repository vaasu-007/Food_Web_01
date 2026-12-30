from datetime import datetime, timezone
from typing import Optional
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.business import Business
from app.models.organization import Organization
from app.models.user import User, UserRole
from app.models.donation import (
    Donation,
    DonationRequest,
    Collection,
    DonationStatus,
    RequestStatus,
)
from app.schemas.donation import (
    DonationCreateRequest,
    DonationResponse,
    DonationRequestCreate,
    DonationRequestResponse,
    CollectionConfirmBody,
)
from app.services.notification_service import create_notification


def _to_donation_response(d: Donation) -> DonationResponse:
    return DonationResponse(
        id=d.id,
        business_id=d.business_id,
        donor_user_id=d.business.user_id if d.business else 0,
        donor_name=d.business.business_name if d.business else "Unknown Donor",
        food_name=d.food_name,
        category=d.category,
        description=d.description,
        quantity=d.quantity,
        unit=d.unit,
        preparation_date=d.preparation_date,
        use_by_deadline=d.use_by_deadline,
        storage_condition=d.storage_condition,
        food_temperature=d.food_temperature,
        pickup_location=d.pickup_location,
        city=d.city,
        collection_window=d.collection_window,
        safety_hygiene_verified=d.safety_hygiene_verified,
        safety_temp_verified=d.safety_temp_verified,
        safety_notes=d.safety_notes,
        status=d.status,
        created_at=d.created_at,
    )


def _to_request_response(r: DonationRequest) -> DonationRequestResponse:
    return DonationRequestResponse(
        id=r.id,
        donation_id=r.donation_id,
        organization_id=r.organization_id,
        organization_name=r.organization.organization_name if r.organization else "NGO",
        receiver_user_id=r.organization.user_id if r.organization else 0,
        donor_user_id=r.donation.business.user_id if r.donation and r.donation.business else 0,
        donor_name=r.donation.business.business_name if r.donation and r.donation.business else "",
        food_name=r.donation.food_name if r.donation else "",
        category=r.donation.category if r.donation else "",
        unit=r.donation.unit if r.donation else "",
        pickup_location=r.donation.pickup_location if r.donation else "",
        collection_id=r.collection.id if r.collection else None,
        requested_quantity=r.requested_quantity,
        beneficiaries_count=r.beneficiaries_count,
        preferred_pickup_time=r.preferred_pickup_time,
        contact_details=r.contact_details,
        notes=r.notes,
        rejection_reason=r.rejection_reason,
        status=r.status,
        created_at=r.created_at,
        updated_at=r.updated_at,
    )


def create_donation_listing(
    db: Session, business: Business, payload: DonationCreateRequest
) -> DonationResponse:
    # Independent food safety verification gate
    if not (payload.safety_hygiene_verified and payload.safety_temp_verified):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Both hygiene and safe-temperature checks must be independently verified before publishing.",
        )

    if payload.use_by_deadline <= payload.preparation_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Use-by deadline must be after preparation date.",
        )

    donation = Donation(
        business_id=business.id,
        food_name=payload.food_name,
        category=payload.category,
        description=payload.description,
        quantity=payload.quantity,
        unit=payload.unit,
        preparation_date=payload.preparation_date,
        use_by_deadline=payload.use_by_deadline,
        storage_condition=payload.storage_condition,
        food_temperature=payload.food_temperature,
        pickup_location=payload.pickup_location,
        city=payload.city,
        collection_window=payload.collection_window,
        safety_hygiene_verified=payload.safety_hygiene_verified,
        safety_temp_verified=payload.safety_temp_verified,
        safety_notes=payload.safety_notes,
        status=DonationStatus.AVAILABLE,
    )
    db.add(donation)
    db.commit()
    db.refresh(donation)
    return _to_donation_response(donation)


def list_donations(
    db: Session,
    city: Optional[str] = None,
    category: Optional[str] = None,
    status_filter: Optional[DonationStatus] = None,
) -> list[DonationResponse]:
    query = db.query(Donation)
    if city:
        query = query.filter(Donation.city.ilike(f"%{city}%"))
    if category:
        query = query.filter(Donation.category.ilike(f"%{category}%"))
    if status_filter:
        query = query.filter(Donation.status == status_filter)

    rows = query.order_by(Donation.created_at.desc()).all()
    return [_to_donation_response(d) for d in rows]


def get_donation_by_id(db: Session, donation_id: int) -> DonationResponse:
    donation = db.query(Donation).filter(Donation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Donation not found.")
    return _to_donation_response(donation)


def request_donation(
    db: Session,
    org: Organization,
    donation_id: int,
    payload: DonationRequestCreate,
) -> DonationRequestResponse:
    donation = db.query(Donation).filter(Donation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Donation not found.")

    if donation.status != DonationStatus.AVAILABLE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Donation is currently {donation.status.value} and cannot be requested.",
        )
    if payload.requested_quantity > donation.quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Requested quantity exceeds available quantity ({donation.quantity} {donation.unit}).",
        )

    req = DonationRequest(
        donation_id=donation.id,
        organization_id=org.id,
        requested_quantity=payload.requested_quantity,
        beneficiaries_count=payload.beneficiaries_count,
        preferred_pickup_time=payload.preferred_pickup_time,
        contact_details=payload.contact_details,
        notes=payload.notes,
        status=RequestStatus.PENDING,
    )
    donation.status = DonationStatus.REQUESTED
    db.add(req)
    db.flush()

    create_notification(
        db=db,
        user_id=donation.business.user_id,
        title="New Donation Request Received",
        message=f"{org.organization_name} requested {payload.requested_quantity} {donation.unit} of {donation.food_name}.",
        notification_type="request",
    )

    db.commit()
    db.refresh(req)
    return _to_request_response(req)


def approve_request(db: Session, business: Business, request_id: int) -> DonationRequestResponse:
    req = db.query(DonationRequest).filter(DonationRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found.")

    # Ownership check: only the owning donor business can approve
    if req.donation.business_id != business.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to approve this donation request.",
        )
    if req.status != RequestStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending requests can be approved.",
        )

    req.status = RequestStatus.APPROVED
    req.donation.status = DonationStatus.APPROVED

    collection = Collection(
        request_id=req.id,
        pickup_scheduled_at=datetime.now(timezone.utc),
    )
    db.add(collection)

    create_notification(
        db=db,
        user_id=req.organization.user_id,
        title="Donation Request Approved",
        message=f"{business.business_name} approved your request for {req.donation.food_name}.",
        notification_type="approval",
    )

    db.commit()
    db.refresh(req)
    return _to_request_response(req)


def reject_request(
    db: Session, business: Business, request_id: int, rejection_reason: str
) -> DonationRequestResponse:
    req = db.query(DonationRequest).filter(DonationRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found.")

    if req.donation.business_id != business.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to reject this donation request.",
        )
    if req.status != RequestStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending requests can be rejected.",
        )

    req.status = RequestStatus.REJECTED
    req.rejection_reason = rejection_reason
    req.donation.status = DonationStatus.AVAILABLE

    create_notification(
        db=db,
        user_id=req.organization.user_id,
        title="Donation Request Rejected",
        message=f"Request for {req.donation.food_name} was rejected: {rejection_reason}",
        notification_type="rejection",
    )

    db.commit()
    db.refresh(req)
    return _to_request_response(req)


def confirm_collection(
    db: Session, user: User, collection_id: int, payload: CollectionConfirmBody
) -> DonationRequestResponse:
    collection = db.query(Collection).filter(Collection.id == collection_id).first()
    if not collection:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Collection not found.")

    req = collection.request
    is_owner_donor = user.business and req.donation.business_id == user.business.id
    is_owner_receiver = user.organization and req.organization_id == user.organization.id

    if not (is_owner_donor or is_owner_receiver):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to confirm this collection.",
        )

    if req.status != RequestStatus.APPROVED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Collection can only be confirmed for approved requests.",
        )

    collection.collected_at = datetime.now(timezone.utc)
    collection.collected_quantity = payload.collected_quantity
    collection.confirmed_by_user_id = user.id
    collection.notes = payload.notes

    req.status = RequestStatus.COLLECTED
    req.donation.status = DonationStatus.COLLECTED

    create_notification(
        db=db,
        user_id=req.donation.business.user_id,
        title="Donation Collection Confirmed",
        message=f"{payload.collected_quantity} {req.donation.unit} of {req.donation.food_name} collected.",
        notification_type="collection",
    )

    db.commit()
    db.refresh(req)
    return _to_request_response(req)


def list_requests(db: Session, user: User) -> list[DonationRequestResponse]:
    """Requests visible to the signed-in user: a donor sees requests on their donations,
    a receiver sees their own organization's requests."""
    query = db.query(DonationRequest)
    if user.role == UserRole.DONOR and user.business:
        query = query.join(Donation).filter(Donation.business_id == user.business.id)
    elif user.role == UserRole.RECEIVER and user.organization:
        query = query.filter(DonationRequest.organization_id == user.organization.id)
    else:
        return []
    rows = query.order_by(DonationRequest.created_at.desc()).all()
    return [_to_request_response(r) for r in rows]
