from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.business import Business
from app.models.inventory import Product, InventoryBatch
from app.schemas.inventory import (
    InventoryCreateRequest,
    InventoryUpdateRequest,
    InventoryBatchResponse,
)


def _to_response(product: Product, batch: InventoryBatch) -> InventoryBatchResponse:
    return InventoryBatchResponse(
        batch_id=batch.id,
        product_id=product.id,
        product_code=product.product_code,
        name=product.name,
        category=product.category,
        unit=product.unit,
        min_stock_level=product.min_stock_level,
        avg_daily_consumption=product.avg_daily_consumption,
        batch_number=batch.batch_number,
        quantity=batch.quantity,
        purchase_date=batch.purchase_date,
        manufacturing_date=batch.manufacturing_date,
        expiry_date=batch.expiry_date,
        storage_type=batch.storage_type,
        storage_temperature=batch.storage_temperature,
        supplier=batch.supplier,
        created_at=batch.created_at,
        updated_at=batch.updated_at,
    )


def list_business_inventory(db: Session, business: Business) -> list[InventoryBatchResponse]:
    rows = (
        db.query(Product, InventoryBatch)
        .join(InventoryBatch, InventoryBatch.product_id == Product.id)
        .filter(Product.business_id == business.id)
        .order_by(InventoryBatch.expiry_date.asc())
        .all()
    )
    return [_to_response(p, b) for p, b in rows]


def create_inventory_item(
    db: Session, business: Business, payload: InventoryCreateRequest
) -> InventoryBatchResponse:
    if payload.expiry_date < payload.purchase_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Expiry date cannot be earlier than purchase date.",
        )

    product = (
        db.query(Product)
        .filter(Product.business_id == business.id, Product.product_code == payload.product_code)
        .first()
    )
    if not product:
        product = Product(
            business_id=business.id,
            product_code=payload.product_code,
            name=payload.name,
            category=payload.category,
            unit=payload.unit,
            min_stock_level=payload.min_stock_level,
            avg_daily_consumption=payload.avg_daily_consumption,
        )
        db.add(product)
        db.flush()

    batch = InventoryBatch(
        product_id=product.id,
        batch_number=payload.batch_number,
        quantity=payload.quantity,
        purchase_date=payload.purchase_date,
        manufacturing_date=payload.manufacturing_date,
        expiry_date=payload.expiry_date,
        storage_type=payload.storage_type,
        storage_temperature=payload.storage_temperature,
        supplier=payload.supplier,
    )
    db.add(batch)
    db.commit()
    db.refresh(product)
    db.refresh(batch)
    return _to_response(product, batch)


def get_inventory_batch(
    db: Session, business: Business, batch_id: int
) -> InventoryBatchResponse:
    row = (
        db.query(Product, InventoryBatch)
        .join(InventoryBatch, InventoryBatch.product_id == Product.id)
        .filter(InventoryBatch.id == batch_id, Product.business_id == business.id)
        .first()
    )
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory batch not found.",
        )
    return _to_response(row[0], row[1])


def update_inventory_batch(
    db: Session, business: Business, batch_id: int, payload: InventoryUpdateRequest
) -> InventoryBatchResponse:
    row = (
        db.query(Product, InventoryBatch)
        .join(InventoryBatch, InventoryBatch.product_id == Product.id)
        .filter(InventoryBatch.id == batch_id, Product.business_id == business.id)
        .first()
    )
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory batch not found.",
        )
    product, batch = row

    if payload.name is not None:
        product.name = payload.name
    if payload.category is not None:
        product.category = payload.category
    if payload.unit is not None:
        product.unit = payload.unit
    if payload.min_stock_level is not None:
        product.min_stock_level = payload.min_stock_level
    if payload.avg_daily_consumption is not None:
        product.avg_daily_consumption = payload.avg_daily_consumption

    if payload.quantity is not None:
        batch.quantity = payload.quantity
    if payload.expiry_date is not None:
        batch.expiry_date = payload.expiry_date
    if payload.storage_type is not None:
        batch.storage_type = payload.storage_type
    if payload.storage_temperature is not None:
        batch.storage_temperature = payload.storage_temperature
    if payload.supplier is not None:
        batch.supplier = payload.supplier

    db.commit()
    db.refresh(product)
    db.refresh(batch)
    return _to_response(product, batch)


def delete_inventory_batch(db: Session, business: Business, batch_id: int) -> None:
    row = (
        db.query(Product, InventoryBatch)
        .join(InventoryBatch, InventoryBatch.product_id == Product.id)
        .filter(InventoryBatch.id == batch_id, Product.business_id == business.id)
        .first()
    )
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory batch not found.",
        )
    db.delete(row[1])
    db.commit()
