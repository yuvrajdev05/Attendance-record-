from uuid import UUID

from pydantic import BaseModel, Field


class SettingsResponse(BaseModel):
    id: UUID
    user_id: UUID
    dark_mode: bool
    threshold_pct: int
    notification_prefs: dict[str, bool]

    model_config = {"from_attributes": True}


class SettingsUpdate(BaseModel):
    dark_mode: bool | None = None
    threshold_pct: int | None = Field(default=None, ge=50, le=100)
    notification_prefs: dict[str, bool] | None = None

