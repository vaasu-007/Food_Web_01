from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.business import Business
from app.schemas.inventory import (
    InventoryCreateRequest,
    InventoryUpdateRequest,
    InventoryBatchResponse,
)
from app.security.dependencies import get_current_donor_business
from app.services.inventory_service import (
    list_business_inventory,
    create_inventory_item,
    get_inventory_batch,
    update_inventory_batch,
    delete_inventory_batch,
)

router = APIRouter(prefix="/api/inventory", tags=["Inventory"])


@router.get("", response_model=list[InventoryBatchResponse])
def get_inventory(
    business: Business = Depends(get_current_donor_business),
    db: Session = Depends(get_db),
):
    return list_business_inventory(db, business)


@router.post("", response_model=InventoryBatchResponse, status_code=status.HTTP_201_CREATED)
def add_inventory(
    payload: InventoryCreateRequest,
    business: Business = Depends(get_current_donor_business),
    db: Session = Depends(get_db),
):
    return create_inventory_item(db, business, payload)


@router.get("/{batch_id}", response_model=InventoryBatchResponse)
def get_single_inventory(
    batch_id: int,
    business: Business = Depends(get_current_donor_business),
    db: Session = Depends(get_db),
):
    return get_inventory_batch(db, business, batch_id)


@router.put("/{batch_id}", response_model=InventoryBatchResponse)
def update_inventory(
    batch_id: int,
    payload: InventoryUpdateRequest,
    business: Business = Depends(get_current_donor_business),
    db: Session = Depends(get_db),
):
    return update_inventory_batch(db, business, batch_id, payload)


@router.delete("/{batch_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_inventory(
    batch_id: int,
    business: Business = Depends(get_current_donor_business),
    db: Session = Depends(get_db),
):
    delete_inventory_batch(db, business, batch_id)
