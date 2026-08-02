from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.core.exceptions import not_found
from app.db.session import get_db
from app.models.user import User
from app.repositories.settings import SettingsRepository
from app.schemas.settings import SettingsResponse, SettingsUpdate

router = APIRouter(prefix="/settings", tags=["settings"])


def _get_or_404(db: Session, user_id) -> SettingsResponse:
    repo = SettingsRepository(db)
    settings = repo.get_for_user(user_id)
    if not settings:
        raise not_found("Settings not found")
    return settings


@router.get("", response_model=SettingsResponse)
def get_settings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return SettingsResponse.model_validate(_get_or_404(db, current_user.id))


@router.patch("", response_model=SettingsResponse)
def update_settings(
    payload: SettingsUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    repo = SettingsRepository(db)
    settings = _get_or_404(db, current_user.id)
    return SettingsResponse.model_validate(repo.update(settings, payload))

