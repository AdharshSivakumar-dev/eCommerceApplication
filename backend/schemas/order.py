from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import Optional, List


class OrderItemCreate(BaseModel):
    product_id: UUID
    quantity: int


class OrderCreate(BaseModel):
    items: List[OrderItemCreate]


class OrderItemResponse(BaseModel):
    id: UUID
    product_id: UUID
    product_name: Optional[str] = None
    product_image: Optional[str] = None
    quantity: int
    unit_price: float

    class Config:
        from_attributes = True


class OrderHistoryResponse(BaseModel):
    id: UUID
    status: str
    changed_at: datetime
    changed_by: Optional[UUID] = None

    class Config:
        from_attributes = True


class OrderResponse(BaseModel):
    id: UUID
    customer_id: UUID
    customer_name: Optional[str] = None
    status: str
    total_amount: float
    idempotency_key: str
    created_at: datetime
    updated_at: datetime
    item_count: Optional[int] = None

    class Config:
        from_attributes = True


class OrderDetailResponse(BaseModel):
    id: UUID
    customer_id: UUID
    customer_name: Optional[str] = None
    status: str
    total_amount: float
    idempotency_key: str
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse] = []
    history: List[OrderHistoryResponse] = []

    class Config:
        from_attributes = True


class StatusUpdate(BaseModel):
    status: str
