from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.business import Business
from app.models.inventory import Product, InventoryBatch, Purchase
from app.schemas.prediction import PurchaseRecommendationItem


def get_purchase_recommendations(
    db: Session, business: Business
) -> list[PurchaseRecommendationItem]:
    products = db.query(Product).filter(Product.business_id == business.id).all()
    recommendations: list[PurchaseRecommendationItem] = []

    for product in products:
        current_stock = (
            db.query(func.coalesce(func.sum(InventoryBatch.quantity), 0.0))
            .filter(InventoryBatch.product_id == product.id)
            .scalar()
        )
        incoming_qty = (
            db.query(func.coalesce(func.sum(Purchase.quantity_ordered), 0.0))
            .filter(Purchase.product_id == product.id, Purchase.status == "incoming")
            .scalar()
        )

        # 7-day forecasted demand based on average daily consumption
        forecast_7d = round(max(0.0, product.avg_daily_consumption * 7.0), 2)
        required_total = forecast_7d + product.min_stock_level
        available_plus_incoming = float(current_stock) + float(incoming_qty)
        recommended_qty = round(max(0.0, required_total - available_plus_incoming), 2)

        if recommended_qty <= 0:
            urgency = "No Purchase Needed"
            explanation = (
                f"Current stock ({current_stock} {product.unit}) plus incoming orders "
                f"({incoming_qty} {product.unit}) covers 7-day demand ({forecast_7d}) and safety buffer."
            )
        elif float(current_stock) <= product.min_stock_level:
            urgency = "Urgent"
            explanation = (
                f"Current stock ({current_stock} {product.unit}) is at or below minimum stock level "
                f"({product.min_stock_level}). Order {recommended_qty} {product.unit} immediately."
            )
        else:
            urgency = "Normal"
            explanation = (
                f"Ordering {recommended_qty} {product.unit} maintains safety stock "
                f"({product.min_stock_level} {product.unit}) for projected 7-day demand."
            )

        recommendations.append(
            PurchaseRecommendationItem(
                product_id=product.id,
                product_name=product.name,
                category=product.category,
                unit=product.unit,
                current_inventory=float(current_stock),
                forecasted_7day_demand=forecast_7d,
                min_stock_level=product.min_stock_level,
                incoming_purchases=float(incoming_qty),
                recommended_purchase_qty=recommended_qty,
                urgency=urgency,
                explanation=explanation,
            )
        )

    return recommendations
