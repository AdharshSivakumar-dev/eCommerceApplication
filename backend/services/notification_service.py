"""Notification creation service."""
from datetime import datetime
from sqlalchemy.orm import Session
from models.notification import Notification


def create_notification(
    db: Session,
    user_id,
    title: str,
    message: str,
    notification_type: str = "order_update"
) -> Notification:
    """Create a notification record in the database."""
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=notification_type,
        is_read=False,
        created_at=datetime.utcnow(),
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification
