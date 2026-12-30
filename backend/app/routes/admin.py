from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User, UserRole, VerificationStatus
from app.schemas.auth import UserProfileResponse, AdminVerifyUserRequest
from app.security.dependencies import require_roles
from app.services.auth_service import build_user_profile

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/users", response_model=list[UserProfileResponse])
def list_all_users(
    _: User = Depends(require_roles(UserRole.ADMIN)),
    db: Session = Depends(get_db),
):
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [build_user_profile(u) for u in users]


@router.put("/users/{user_id}/verify", response_model=UserProfileResponse)
def verify_or_update_user(
    user_id: int,
    payload: AdminVerifyUserRequest,
    _: User = Depends(require_roles(UserRole.ADMIN)),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    user.verification_status = payload.verification_status
    is_verified = payload.verification_status == VerificationStatus.VERIFIED
    if user.business:
        user.business.is_verified = is_verified
    if user.organization:
        user.organization.is_verified = is_verified

    db.commit()
    db.refresh(user)
    return build_user_profile(user)
