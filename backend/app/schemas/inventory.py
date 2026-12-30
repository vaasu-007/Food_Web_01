from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, Field


class InventoryCreateRequest(BaseModel):
    product_code: str = Field(..., min_length=2, max_length=60)
    name: str = Field(..., min_length=2, max_length=150)
    category: str = Field(..., min_length=2, max_length=80)
    unit: str = Field(..., min_length=1, max_length=30)
    min_stock_level: float = Field(10.0, ge=0)
    avg_daily_consumption: float = Field(0.0, ge=0)
    batch_number: str = Field(..., min_length=2, max_length=80)
    quantity: float = Field(..., ge=0)
    purchase_date: date
    manufacturing_date: Optional[date] = None
    expiry_date: date
    storage_type: Optional[str] = Field(None, max_length=60)
    storage_temperature: Optional[str] = Field(None, max_length=40)
    supplier: Optional[str] = Field(None, max_length=120)


class InventoryUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=150)
    category: Optional[str] = Field(None, min_length=2, max_length=80)
    unit: Optional[str] = Field(None, min_length=1, max_length=30)
    min_stock_level: Optional[float] = Field(None, ge=0)
    avg_daily_consumption: Optional[float] = Field(None, ge=0)
    quantity: Optional[float] = Field(None, ge=0)
    expiry_date: Optional[date] = None
    storage_type: Optional[str] = Field(None, max_length=60)
    storage_temperature: Optional[str] = Field(None, max_length=40)
    supplier: Optional[str] = Field(None, max_length=120)


class InventoryBatchResponse(BaseModel):
    batch_id: int
    product_id: int
    product_code: str
    name: str
    category: str
    unit: str
    min_stock_level: float
    avg_daily_consumption: float
    batch_number: str
    quantity: float
    purchase_date: date
    manufacturing_date: Optional[date]
    expiry_date: date
    storage_type: Optional[str]
    storage_temperature: Optional[str]
    supplier: Optional[str]
    created_at: datetime
    updated_at: datetime


class WastageRecordRequest(BaseModel):
    product_id: int
    quantity_wasted: float = Field(..., gt=0)
    reason: Optional[str] = None
    recorded_date: date
