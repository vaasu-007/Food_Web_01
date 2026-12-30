from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.user import User, UserRole
from app.models.inventory import Product, InventoryBatch, Wastage
from app.models.donation import Donation, DonationStatus
from app.schemas.analytics import (
    DashboardAnalyticsResponse,
    WastageAnalyticsResponse,
    WastageByProductItem,
    DonationAnalyticsResponse,
)


def get_dashboard_analytics(db: Session, user: User) -> DashboardAnalyticsResponse:
    product_q = db.query(Product)
    batch_q = db.query(InventoryBatch).join(Product)
    donation_q = db.query(Donation)
    wastage_q = db.query(Wastage).join(Product)

    if user.role == UserRole.DONOR and user.business:
        bid = user.business.id
        product_q = product_q.filter(Product.business_id == bid)
        batch_q = batch_q.filter(Product.business_id == bid)
        donation_q = donation_q.filter(Donation.business_id == bid)
        wastage_q = wastage_q.filter(Product.business_id == bid)

    total_products = product_q.count()
    total_inventory_qty = float(
        batch_q.with_entities(func.coalesce(func.sum(InventoryBatch.quantity), 0.0)).scalar()
    )
    total_donations = donation_q.count()
    collected_q = donation_q.filter(Donation.status == DonationStatus.COLLECTED)
    total_collected = collected_q.count()

    total_food_wasted = float(
        wastage_q.with_entities(func.coalesce(func.sum(Wastage.quantity_wasted), 0.0)).scalar()
    )
    total_food_donated = float(
        donation_q.with_entities(func.coalesce(func.sum(Donation.quantity), 0.0)).scalar()
    )
    total_food_saved = float(
        collected_q.with_entities(func.coalesce(func.sum(Donation.quantity), 0.0)).scalar()
    )

    return DashboardAnalyticsResponse(
        role=user.role.value,
        total_products=total_products,
        total_inventory_quantity=round(total_inventory_qty, 2),
        total_donations=total_donations,
        total_collected_donations=total_collected,
        total_food_wasted=round(total_food_wasted, 2),
        total_food_donated=round(total_food_donated, 2),
        total_food_saved=round(total_food_saved, 2),
    )


def get_wastage_analytics(db: Session, user: User) -> WastageAnalyticsResponse:
    query = (
        db.query(
            Product.name,
            Product.category,
            func.coalesce(func.sum(Wastage.quantity_wasted), 0.0).label("total_wasted"),
        )
        .join(Wastage, Wastage.product_id == Product.id)
        .group_by(Product.id, Product.name, Product.category)
    )
    if user.role == UserRole.DONOR and user.business:
        query = query.filter(Product.business_id == user.business.id)

    rows = query.all()
    by_product = [
        WastageByProductItem(
            product_name=r.name,
            category=r.category,
            total_wasted=round(float(r.total_wasted), 2),
        )
        for r in rows
    ]

    trend_q = db.query(
        Wastage.recorded_date,
        func.coalesce(func.sum(Wastage.quantity_wasted), 0.0).label("total"),
    ).join(Product)
    if user.role == UserRole.DONOR and user.business:
        trend_q = trend_q.filter(Product.business_id == user.business.id)

    trend_rows = trend_q.group_by(Wastage.recorded_date).order_by(Wastage.recorded_date.asc()).all()
    trends = [
        {"date": str(r.recorded_date), "quantity_wasted": round(float(r.total), 2)}
        for r in trend_rows
    ]

    return WastageAnalyticsResponse(
        total_food_wasted=round(sum(i.total_wasted for i in by_product), 2),
        waste_by_product=by_product,
        waste_trends=trends,
    )


def get_donation_analytics(db: Session, user: User) -> DonationAnalyticsResponse:
    query = db.query(Donation)
    if user.role == UserRole.DONOR and user.business:
        query = query.filter(Donation.business_id == user.business.id)

    donations = query.order_by(Donation.created_at.desc()).all()

    return DonationAnalyticsResponse(
        total_donations=len(donations),
        available_count=sum(1 for d in donations if d.status == DonationStatus.AVAILABLE),
        requested_count=sum(1 for d in donations if d.status == DonationStatus.REQUESTED),
        approved_count=sum(1 for d in donations if d.status == DonationStatus.APPROVED),
        collected_count=sum(1 for d in donations if d.status == DonationStatus.COLLECTED),
        total_quantity_donated=round(sum(d.quantity for d in donations), 2),
        history=[
            {
                "id": d.id,
                "food_name": d.food_name,
                "quantity": d.quantity,
                "unit": d.unit,
                "status": d.status.value,
                "city": d.city,
                "created_at": d.created_at.isoformat() if d.created_at else None,
            }
            for d in donations
        ],
    )
