from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.notification import Notification


class NotificationRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_for_user(self, user_id: UUID) -> list[Notification]:
        stmt = (
            select(Notification)
            .where(Notification.user_id == user_id)
            .order_by(Notification.created_at.desc())
        )
        return list(self.db.execute(stmt).scalars().all())

    def create(
        self,
        user_id: UUID,
        title: str,
        message: str,
        type: str = "info",
    ) -> Notification:
        n = Notification(
            user_id=user_id, title=title, message=message, type=type
        )
        self.db.add(n)
        self.db.flush()
        return n

    def get_for_user(self, notification_id: UUID, user_id: UUID) -> Notification | None:
        stmt = select(Notification).where(
            Notification.id == notification_id,
            Notification.user_id == user_id,
        )
        return self.db.execute(stmt).scalar_one_or_none()

    def mark_read(self, notification: Notification) -> Notification:
        notification.is_read = True
        self.db.flush()
        return notification

    def mark_all_read(self, user_id: UUID) -> int:
        notifications = self.list_for_user(user_id)
        for n in notifications:
            n.is_read = True
        self.db.flush()
        return len(notifications)

