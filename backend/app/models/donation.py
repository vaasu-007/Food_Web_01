import enum
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime,
    ForeignKey,
    Boolean,
    Text,
    Enum,
    func,
)
from sqlalchemy.orm import relationship
from app.database import Base


class DonationStatus(str, enum.Enum):
    AVAILABLE = "Available"
    REQUESTED = "Requested"
    APPROVED = "Approved"
    REJECTED = "Rejected"
    COLLECTED = "Collected"
    EXPIRED = "Expired"
    CANCELLED = "Cancelled"


class RequestStatus(str, enum.Enum):
    PENDING = "Pending"
    APPROVED = "Approved"
    REJECTED = "Rejected"
    COLLECTED = "Collected"
    CANCELLED = "Cancelled"


class Donation(Base):
    __tablename__ = "donations"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    food_name = Column(String(160), nullable=False, index=True)
    category = Column(String(80), nullable=False, index=True)
    description = Column(Text, nullable=True)
    quantity = Column(Float, nullable=False)
    unit = Column(String(30), nullable=False)
    preparation_date = Column(DateTime(timezone=True), nullable=False)
    use_by_deadline = Column(DateTime(timezone=True), nullable=False, index=True)
    storage_condition = Column(String(60), nullable=False)
    food_temperature = Column(String(40), nullable=False)
    pickup_location = Column(String(255), nullable=False)
    city = Column(String(100), nullable=False, index=True)
    collection_window = Column(String(120), nullable=False)
    # Independent safety check (never inferred from ML risk score)
    safety_hygiene_verified = Column(Boolean, default=False, nullable=False)
    safety_temp_verified = Column(Boolean, default=False, nullable=False)
    safety_notes = Column(Text, nullable=True)
    status = Column(Enum(DonationStatus), default=DonationStatus.AVAILABLE, nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    business = relationship("Business", back_populates="donations")
    requests = relationship("DonationRequest", back_populates="donation", cascade="all, delete-orphan")


class DonationRequest(Base):
    __tablename__ = "donation_requests"

    id = Column(Integer, primary_key=True, index=True)
    donation_id = Column(Integer, ForeignKey("donations.id", ondelete="CASCADE"), nullable=False, index=True)
    organization_id = Column(
        Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True
    )
    requested_quantity = Column(Float, nullable=False)
    beneficiaries_count = Column(Integer, nullable=False)
    preferred_pickup_time = Column(String(100), nullable=False)
    contact_details = Column(String(160), nullable=False)
    notes = Column(Text, nullable=True)
    rejection_reason = Column(Text, nullable=True)
    status = Column(Enum(RequestStatus), default=RequestStatus.PENDING, nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    donation = relationship("Donation", back_populates="requests")
    organization = relationship("Organization", back_populates="donation_requests")
    collection = relationship(
        "Collection", back_populates="request", uselist=False, cascade="all, delete-orphan"
    )


class Collection(Base):
    __tablename__ = "collections"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(
        Integer, ForeignKey("donation_requests.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    pickup_scheduled_at = Column(DateTime(timezone=True), nullable=True)
    collected_at = Column(DateTime(timezone=True), nullable=True)
    collected_quantity = Column(Float, nullable=True)
    confirmed_by_user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    request = relationship("DonationRequest", back_populates="collection")
