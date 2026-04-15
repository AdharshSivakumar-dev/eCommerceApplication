"""Orders router — create, list, detail, status update."""
import uuid
from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Header, status
from sqlalchemy.orm import Session, joinedload
from database import get_db
from models.order import Order, OrderItem
from models.order_history import OrderHistory
from models.product import Product
from models.user import User
from schemas.order import (
    OrderCreate, OrderResponse, OrderDetailResponse,
    OrderItemResponse, OrderHistoryResponse, StatusUpdate,
)
from services.order_service import validate_transition, get_transition_error_message
from services.notification_service import create_notification
from dependencies import get_current_user, require_admin
from routers.websocket import manager

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post("", response_model=OrderDetailResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreate,
    idempotency_key: str = Header(..., alias="Idempotency-Key"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new order with idempotency key check."""
    # Check for existing order with same idempotency key
    existing = db.query(Order).filter(Order.idempotency_key == idempotency_key).first()
    if existing:
        return _build_order_detail(existing, db)

    if not payload.items or len(payload.items) == 0:
        raise HTTPException(status_code=422, detail="Order must contain at least one item")

    # Calculate total and validate stock
    total_amount = 0
    order_items = []
    for item in payload.items:
        product = db.query(Product).filter(
            Product.id == item.product_id,
            Product.is_active == True,
        ).first()
        if not product:
            raise HTTPException(
                status_code=404,
                detail=f"Product {item.product_id} not found or inactive",
            )
        if product.stock < item.quantity:
            raise HTTPException(
                status_code=422,
                detail=f"Insufficient stock for {product.name}. Available: {product.stock}",
            )
        total_amount += float(product.price) * item.quantity
        order_items.append((product, item.quantity))

    # Create order
    order = Order(
        customer_id=current_user.id,
        status="created",
        total_amount=round(total_amount, 2),
        idempotency_key=idempotency_key,
    )
    db.add(order)
    db.flush()

    # Create order items and deduct stock
    for product, quantity in order_items:
        oi = OrderItem(
            order_id=order.id,
            product_id=product.id,
            quantity=quantity,
            unit_price=float(product.price),
        )
        db.add(oi)
        product.stock -= quantity

    # Create initial history entry
    history = OrderHistory(
        order_id=order.id,
        status="created",
        changed_by=current_user.id,
    )
    db.add(history)
    db.commit()
    db.refresh(order)

    # Create notification
    create_notification(
        db, current_user.id,
        "Order Placed",
        f"Your order #{str(order.id)[:8]} has been placed successfully.",
        "order_created",
    )

    return _build_order_detail(order, db)


@router.get("", response_model=List[OrderResponse])
def list_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List orders — customers see their own, admins see all."""
    query = db.query(Order)
    if current_user.role != "admin":
        query = query.filter(Order.customer_id == current_user.id)
    orders = query.order_by(Order.created_at.desc()).all()

    result = []
    for order in orders:
        items = db.query(OrderItem).filter(OrderItem.order_id == order.id).all()
        customer = db.query(User).filter(User.id == order.customer_id).first()
        resp = OrderResponse(
            id=order.id,
            customer_id=order.customer_id,
            customer_name=customer.name if customer else None,
            status=order.status,
            total_amount=float(order.total_amount),
            idempotency_key=order.idempotency_key,
            created_at=order.created_at,
            updated_at=order.updated_at,
            item_count=len(items),
        )
        result.append(resp)
    return result


@router.get("/{order_id}", response_model=OrderDetailResponse)
def get_order(
    order_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get order detail with items and history."""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if current_user.role != "admin" and order.customer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    return _build_order_detail(order, db)


@router.get("/{order_id}/history", response_model=OrderDetailResponse)
def get_order_history_explicit(
    order_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Alias for get_order to resolve legacy frontend paths."""
    return get_order(order_id, current_user, db)


@router.get("/{order_id}/with-history", response_model=OrderDetailResponse)
def get_order_with_history_explicit(
    order_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Alias for get_order to resolve legacy frontend paths."""
    return get_order(order_id, current_user, db)


@router.patch("/{order_id}/status", response_model=OrderDetailResponse)
async def update_order_status(
    order_id: str,
    payload: StatusUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Update order status (admin only). Validates state machine transitions."""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if not validate_transition(order.status, payload.status):
        raise HTTPException(
            status_code=422,
            detail=get_transition_error_message(order.status, payload.status),
        )

    old_status = order.status
    order.status = payload.status
    order.updated_at = datetime.utcnow()

    # Log to order history
    history = OrderHistory(
        order_id=order.id,
        status=payload.status,
        changed_by=admin.id,
    )
    db.add(history)
    db.commit()
    db.refresh(order)

    # Create notification for customer
    create_notification(
        db, order.customer_id,
        f"Order {payload.status.capitalize()}",
        f"Your order #{str(order.id)[:8]} has been {payload.status}.",
        f"order_{payload.status}",
    )

    # Broadcast via WebSocket
    ws_data = {
        "type": "status_update",
        "order_id": str(order.id),
        "old_status": old_status,
        "new_status": payload.status,
        "updated_at": order.updated_at.isoformat(),
    }
    await manager.broadcast_to_order(str(order.id), ws_data)
    await manager.broadcast_to_admin(ws_data)

    # Trigger Celery background task for auto-progression
    if payload.status == "confirmed":
        try:
            from tasks.order_tasks import auto_progress_order
            auto_progress_order.delay(str(order.id))
        except Exception:
            pass  # Redis not available, skip background task

    return _build_order_detail(order, db)


def _build_order_detail(order: Order, db: Session) -> OrderDetailResponse:
    """Build a complete order detail response with items and history."""
    items = db.query(OrderItem).filter(OrderItem.order_id == order.id).all()
    history = (
        db.query(OrderHistory)
        .filter(OrderHistory.order_id == order.id)
        .order_by(OrderHistory.changed_at.asc())
        .all()
    )
    customer = db.query(User).filter(User.id == order.customer_id).first()

    item_responses = []
    for item in items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        item_responses.append(OrderItemResponse(
            id=item.id,
            product_id=item.product_id,
            product_name=product.name if product else "Unknown",
            product_image=product.image_url if product else None,
            quantity=item.quantity,
            unit_price=float(item.unit_price),
        ))

    history_responses = [
        OrderHistoryResponse(
            id=h.id,
            status=h.status,
            changed_at=h.changed_at,
            changed_by=h.changed_by,
        )
        for h in history
    ]

    return OrderDetailResponse(
        id=order.id,
        customer_id=order.customer_id,
        customer_name=customer.name if customer else None,
        status=order.status,
        total_amount=float(order.total_amount),
        idempotency_key=order.idempotency_key,
        created_at=order.created_at,
        updated_at=order.updated_at,
        items=item_responses,
        history=history_responses,
    )
