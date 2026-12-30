from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field
from app.models.donation import DonationStatus, RequestStatus


class DonationCreateRequest(BaseModel):
    food_name: str = Field(..., min_length=2, max_length=160)
    category: str = Field(..., min_length=2, max_length=80)
    description: Optional[str] = None
    quantity: float = Field(..., gt=0)
    unit: str = Field(..., min_length=1, max_length=30)
    preparation_date: datetime
    use_by_deadline: datetime
    storage_condition: str = Field(..., min_length=2, max_length=60)
    food_temperature: str = Field(..., min_length=1, max_length=40)
    pickup_location: str = Field(..., min_length=4, max_length=255)
    city: str = Field(..., min_length=2, max_length=100)
    collection_window: str = Field(..., min_length=3, max_length=120)
    # Independent food safety verification flags (never inferred from ML)
    safety_hygiene_verified: bool
    safety_temp_verified: bool
    safety_notes: Optional[str] = None


class DonationResponse(BaseModel):
    id: int
    business_id: int
    donor_user_id: int
    donor_name: str
    food_name: str
    category: str
    description: Optional[str]
    quantity: float
    unit: str
    preparation_date: datetime
    use_by_deadline: datetime
    storage_condition: str
    food_temperature: str
    pickup_location: str
    city: str
    collection_window: str
    safety_hygiene_verified: bool
    safety_temp_verified: bool
    safety_notes: Optional[str]
    status: DonationStatus
    created_at: datetime


class DonationRequestCreate(BaseModel):
    requested_quantity: float = Field(..., gt=0)
    beneficiaries_count: int = Field(..., ge=1)
    preferred_pickup_time: str = Field(..., min_length=3, max_length=100)
    contact_details: str = Field(..., min_length=4, max_length=160)
    notes: Optional[str] = None


class RejectRequestBody(BaseModel):
    rejection_reason: str = Field(..., min_length=3, max_length=500)


class CollectionConfirmBody(BaseModel):
    collected_quantity: float = Field(..., gt=0)
    notes: Optional[str] = None


class DonationRequestResponse(BaseModel):
    id: int
    donation_id: int
    organization_id: int
    organization_name: str
    receiver_user_id: int
    donor_user_id: int
    donor_name: str
    food_name: str
    category: str
    unit: str
    pickup_location: str
    collection_id: Optional[int] = None
    requested_quantity: float
    beneficiaries_count: int
    preferred_pickup_time: str
    contact_details: str
    notes: Optional[str]
    rejection_reason: Optional[str]
    status: RequestStatus
    created_at: datetime
    updated_at: datetime
