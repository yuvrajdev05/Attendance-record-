from uuid import UUID

from sqlalchemy.orm import Session

from app.models.user import UserSettings
from app.schemas.settings import SettingsUpdate


class SettingsRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_for_user(self, user_id: UUID) -> UserSettings | None:
        return (
            self.db.query(UserSettings)
            .filter(UserSettings.user_id == user_id)
            .first()
        )

    def update(self, settings: UserSettings, payload: SettingsUpdate) -> UserSettings:
        data = payload.model_dump(exclude_unset=True)
        if "dark_mode" in data:
            settings.dark_mode = data["dark_mode"]
        if "threshold_pct" in data:
            settings.threshold_pct = data["threshold_pct"]
        if "notification_prefs" in data and data["notification_prefs"] is not None:
            settings.notification_prefs = data["notification_prefs"]
        self.db.flush()
        return settings

