from datetime import date as date_type
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class AttendanceCreate(BaseModel):
    subject_id: UUID
    attended: bool
    date: date_type | None = None
    note: str | None = Field(default=None, max_length=500)


class AttendanceUpdate(BaseModel):
    attended: bool | None = None
    date: date_type | None = None
    note: str | None = Field(default=None, max_length=500)


class AttendanceResponse(BaseModel):
    id: UUID
    user_id: UUID
    subject_id: UUID
    attended: bool
    date: date_type
    note: str | None
    created_at: datetime

    model_config = {"from_attributes": True}

