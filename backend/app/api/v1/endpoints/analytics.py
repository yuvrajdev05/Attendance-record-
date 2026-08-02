from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.core.exceptions import not_found
from app.db.session import get_db
from app.models.user import User
from app.schemas.analytics import AnalyticsSummary, SubjectAnalytics
from app.services.analytics import AnalyticsService

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary", response_model=AnalyticsSummary)
def get_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return AnalyticsService(db).summary(current_user.id)


@router.get("/subjects/{subject_id}", response_model=SubjectAnalytics)
def get_subject_analytics(
    subject_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    result = AnalyticsService(db).subject_analytics(current_user.id, subject_id)
    if not result:
        raise not_found("Subject not found")
    return result

