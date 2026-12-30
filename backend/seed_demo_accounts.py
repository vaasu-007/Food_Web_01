"""Create the demo accounts that the login page pre-fills. Safe to run more than once.

Run from the backend folder:
    python seed_demo_accounts.py

Accounts (password for all: demo-password):
    donor@foodweb.demo   - donor (GreenHarvest Bistro & Market)
    ngo@foodweb.demo     - receiver (NourishHope Community Kitchen)
    admin@foodweb.demo   - admin
"""
from app.database import SessionLocal
from app.models.business import Business
from app.models.organization import Organization
from app.models.user import User, UserRole, VerificationStatus
from app.schemas.auth import RegisterRequest
from app.security.password import hash_password
from app.services.auth_service import register_user

DEMO_PASSWORD = "demo-password"

DEMO_ACCOUNTS = [
    RegisterRequest(
        full_name="Maya Rao",
        email="donor@foodweb.demo",
        phone="+91 98000 00001",
        password=DEMO_PASSWORD,
        role="donor",
        organization_name="GreenHarvest Bistro & Market",
        organization_type="Restaurant & Organic Market",
        address="12 MG Road",
        city="Bengaluru",
        registration_or_license_number="FSSAI-DEMO-001",
    ),
    RegisterRequest(
        full_name="Arjun Mehta",
        email="ngo@foodweb.demo",
        phone="+91 98000 00002",
        password=DEMO_PASSWORD,
        role="receiver",
        organization_name="NourishHope Community Kitchen",
        organization_type="Community Kitchen",
        address="45 Residency Road",
        city="Bengaluru",
        registration_or_license_number="NGO-DEMO-002",
    ),
]


def seed() -> None:
    db = SessionLocal()
    try:
        for payload in DEMO_ACCOUNTS:
            existing = db.query(User).filter(User.email == payload.email.lower()).first()
            if existing:
                print(f"exists: {payload.email}")
                continue
            user = register_user(db, payload)
            user.verification_status = VerificationStatus.VERIFIED
            if user.business:
                user.business.is_verified = True
            if user.organization:
                user.organization.is_verified = True
            db.commit()
            print(f"created: {payload.email}")

        admin_email = "admin@foodweb.demo"
        if db.query(User).filter(User.email == admin_email).first() is None:
            db.add(
                User(
                    full_name="Platform Admin",
                    email=admin_email,
                    password_hash=hash_password(DEMO_PASSWORD),
                    role=UserRole.ADMIN,
                    verification_status=VerificationStatus.VERIFIED,
                    is_active=True,
                )
            )
            db.commit()
            print(f"created: {admin_email}")
        else:
            print(f"exists: {admin_email}")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
