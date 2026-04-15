"""Background order tasks — auto-progression simulation."""
import time
from datetime import datetime
from tasks.celery_app import celery_app
from database import SessionLocal
from models.order import Order
from models.order_history import OrderHistory
from models.notification import Notification


@celery_app.task(name="tasks.auto_progress_order")
def auto_progress_order(order_id: str):
    """
    Auto-progress an order from confirmed → processing after 5 seconds,
    then emit a shipping notification after 10 more seconds.
    """
    # Wait 5 seconds then advance to processing
    time.sleep(5)

    db = SessionLocal()
    try:
        order = db.query(Order).filter(Order.id == order_id).first()
        if not order or order.status != "confirmed":
            return

        # Advance to processing
        order.status = "processing"
        order.updated_at = datetime.utcnow()
        history = OrderHistory(
            order_id=order.id,
            status="processing",
            changed_at=datetime.utcnow(),
        )
        db.add(history)

        notification = Notification(
            user_id=order.customer_id,
            title="Order Processing",
            message=f"Your order #{str(order.id)[:8]} is now being processed.",
            type="order_processing",
        )
        db.add(notification)
        db.commit()
    finally:
        db.close()

    # Wait 10 more seconds then send shipping update notification
    time.sleep(10)

    db = SessionLocal()
    try:
        order = db.query(Order).filter(Order.id == order_id).first()
        if not order or order.status != "processing":
            return

        notification = Notification(
            user_id=order.customer_id,
            title="Shipping Update",
            message=f"Your order #{str(order.id)[:8]} is being prepared for shipping.",
            type="shipping_update",
        )
        db.add(notification)
        db.commit()
    finally:
        db.close()
