"""Admin analytics router — order summary, revenue, top products."""
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, cast, Date
from database import get_db
from models.order import Order, OrderItem
from models.product import Product
from models.user import User
from dependencies import require_admin

router = APIRouter(prefix="/admin", tags=["Admin Analytics"])


@router.get("/orders/summary")
def orders_summary(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    """Get total orders and breakdown by status."""
    total = db.query(func.count(Order.id)).scalar()

    statuses = ["created", "confirmed", "processing", "shipped", "delivered", "cancelled"]
    by_status = {}
    for s in statuses:
        count = db.query(func.count(Order.id)).filter(Order.status == s).scalar()
        by_status[s] = count

    return {"total": total, "by_status": by_status}


@router.get("/revenue")
def revenue(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    """Get total revenue and daily revenue for the last 30 days."""
    total_revenue = (
        db.query(func.sum(Order.total_amount))
        .filter(Order.status != "cancelled")
        .scalar()
    )
    total_revenue = float(total_revenue) if total_revenue else 0

    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    daily_rows = (
        db.query(
            cast(Order.created_at, Date).label("date"),
            func.sum(Order.total_amount).label("amount"),
        )
        .filter(Order.created_at >= thirty_days_ago, Order.status != "cancelled")
        .group_by(cast(Order.created_at, Date))
        .order_by(cast(Order.created_at, Date))
        .all()
    )

    daily = [{"date": str(row.date), "amount": float(row.amount)} for row in daily_rows]

    return {"total_revenue": total_revenue, "daily": daily}


@router.get("/top-products")
def top_products(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    """Get top 5 products by quantity sold."""
    rows = (
        db.query(
            Product.id,
            Product.name,
            Product.image_url,
            func.sum(OrderItem.quantity).label("total_sold"),
        )
        .join(OrderItem, OrderItem.product_id == Product.id)
        .group_by(Product.id, Product.name, Product.image_url)
        .order_by(func.sum(OrderItem.quantity).desc())
        .limit(5)
        .all()
    )

    return [
        {
            "id": str(row.id),
            "name": row.name,
            "image_url": row.image_url,
            "total_sold": int(row.total_sold),
        }
        for row in rows
    ]
