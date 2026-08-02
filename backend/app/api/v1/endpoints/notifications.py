from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.core.exceptions import not_found
from app.db.session import get_db
from app.models.user import User
from app.repositories.notification import NotificationRepository
from app.schemas.notification import NotificationResponse

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("", response_model=list[NotificationResponse])
def list_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    repo = NotificationRepository(db)
    return [
        NotificationResponse.model_validate(n)
        for n in repo.list_for_user(current_user.id)
    ]


@router.patch("/{notification_id}/read", response_model=NotificationResponse)
def mark_read(
    notification_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    repo = NotificationRepository(db)
    n = repo.get_for_user(notification_id, current_user.id)
    if not n:
        raise not_found("Notification not found")
    return NotificationResponse.model_validate(repo.mark_read(n))


@router.patch("/read-all", response_model=int)
def mark_all_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    repo = NotificationRepository(db)
    return repo.mark_all_read(current_user.id)

