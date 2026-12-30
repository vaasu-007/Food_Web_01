from datetime import datetime
from typing import Optional, Literal
from pydantic import BaseModel, EmailStr, Field
from app.models.user import UserRole, VerificationStatus


class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone: Optional[str] = Field(None, max_length=30)
    password: str = Field(..., min_length=8, max_length=128)
    # Admin self-registration is intentionally disallowed
    role: Literal["donor", "receiver"]
    organization_name: str = Field(..., min_length=2, max_length=180)
    organization_type: str = Field(..., min_length=2, max_length=80)
    address: str = Field(..., min_length=4, max_length=255)
    city: str = Field(..., min_length=2, max_length=100)
    registration_or_license_number: Optional[str] = Field(None, max_length=120)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: UserRole
    user_id: int
    full_name: str


class UserProfileResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    phone: Optional[str]
    role: UserRole
    verification_status: VerificationStatus
    is_active: bool
    created_at: datetime
    organization_name: Optional[str] = None
    organization_type: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None

    class Config:
        from_attributes = True


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=120)
    phone: Optional[str] = Field(None, max_length=30)
    organization_name: Optional[str] = Field(None, min_length=2, max_length=180)
    address: Optional[str] = Field(None, min_length=4, max_length=255)
    city: Optional[str] = Field(None, min_length=2, max_length=100)


class AdminVerifyUserRequest(BaseModel):
    verification_status: VerificationStatus
