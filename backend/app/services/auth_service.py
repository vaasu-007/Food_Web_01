from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.user import User, UserRole, VerificationStatus
from app.models.business import Business
from app.models.organization import Organization
from app.schemas.auth import RegisterRequest, LoginRequest, ProfileUpdateRequest, UserProfileResponse
from app.security.password import hash_password, verify_password
from app.security.jwt import create_access_token


def register_user(db: Session, payload: RegisterRequest) -> User:
    existing = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    role_enum = UserRole.DONOR if payload.role == "donor" else UserRole.RECEIVER

    try:
        user = User(
            full_name=payload.full_name,
            email=payload.email.lower(),
            phone=payload.phone,
            password_hash=hash_password(payload.password),
            role=role_enum,
            verification_status=VerificationStatus.PENDING,
            is_active=True,
        )
        db.add(user)
        db.flush()

        if role_enum == UserRole.DONOR:
            business = Business(
                user_id=user.id,
                business_name=payload.organization_name,
                business_type=payload.organization_type,
                address=payload.address,
                city=payload.city,
                license_number=payload.registration_or_license_number,
                is_verified=False,
            )
            db.add(business)
        else:
            org = Organization(
                user_id=user.id,
                organization_name=payload.organization_name,
                organization_type=payload.organization_type,
                address=payload.address,
                city=payload.city,
                registration_id=payload.registration_or_license_number,
                is_verified=False,
            )
            db.add(org)

        db.commit()
        db.refresh(user)
        return user
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to register user account.",
        ) from exc


def authenticate_user(db: Session, payload: LoginRequest) -> dict:
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.is_active or user.verification_status == VerificationStatus.SUSPENDED:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive or suspended.",
        )

    token = create_access_token({"sub": str(user.id), "role": user.role.value})
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": user.role,
        "user_id": user.id,
        "full_name": user.full_name,
    }


def build_user_profile(user: User) -> UserProfileResponse:
    org_name = None
    org_type = None
    address = None
    city = None

    if user.business:
        org_name = user.business.business_name
        org_type = user.business.business_type
        address = user.business.address
        city = user.business.city
    elif user.organization:
        org_name = user.organization.organization_name
        org_type = user.organization.organization_type
        address = user.organization.address
        city = user.organization.city

    return UserProfileResponse(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        phone=user.phone,
        role=user.role,
        verification_status=user.verification_status,
        is_active=user.is_active,
        created_at=user.created_at,
        organization_name=org_name,
        organization_type=org_type,
        address=address,
        city=city,
    )


def update_user_profile(db: Session, user: User, payload: ProfileUpdateRequest) -> User:
    if payload.full_name is not None:
        user.full_name = payload.full_name
    if payload.phone is not None:
        user.phone = payload.phone

    profile_entity = user.business or user.organization
    if profile_entity:
        if payload.organization_name is not None:
            if user.business:
                user.business.business_name = payload.organization_name
            else:
                user.organization.organization_name = payload.organization_name
        if payload.address is not None:
            profile_entity.address = payload.address
        if payload.city is not None:
            profile_entity.city = payload.city

    db.commit()
    db.refresh(user)
    return user
