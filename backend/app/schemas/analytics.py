from typing import List
from pydantic import BaseModel


class WastageByProductItem(BaseModel):
    product_name: str
    category: str
    total_wasted: float


class DashboardAnalyticsResponse(BaseModel):
    role: str
    total_products: int
    total_inventory_quantity: float
    total_donations: int
    total_collected_donations: int
    total_food_wasted: float
    total_food_donated: float
    total_food_saved: float


class WastageAnalyticsResponse(BaseModel):
    total_food_wasted: float
    waste_by_product: List[WastageByProductItem]
    waste_trends: List[dict]


class DonationAnalyticsResponse(BaseModel):
    total_donations: int
    available_count: int
    requested_count: int
    approved_count: int
    collected_count: int
    total_quantity_donated: float
    history: List[dict]
