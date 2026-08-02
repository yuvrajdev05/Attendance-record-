from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class SubjectBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    code: str = Field(..., min_length=1, max_length=30)
    instructor: str | None = Field(default=None, max_length=120)
    color: str = Field(default="#6366f1", max_length=20)


class SubjectCreate(SubjectBase):
    pass


class SubjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    code: str | None = Field(default=None, min_length=1, max_length=30)
    instructor: str | None = Field(default=None, max_length=120)
    color: str | None = Field(default=None, max_length=20)


class SubjectResponse(SubjectBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    model_config = {"from_attributes": True}

