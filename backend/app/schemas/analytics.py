from datetime import date as date_type
from uuid import UUID

from pydantic import BaseModel

from app.schemas.subject import SubjectResponse


class SubjectStat(BaseModel):
    subject_id: UUID
    subject_name: str
    subject_code: str
    color: str
    total_classes: int
    attended: int
    missed: int
    percentage: float
    status: str  # safe | warning | critical


class AnalyticsSummary(BaseModel):
    total_subjects: int
    total_classes: int
    attended_classes: int
    missed_classes: int
    overall_percentage: float
    at_risk_subjects: int
    subject_stats: list[SubjectStat]


class DailyTrend(BaseModel):
    date: date_type
    attended: int
    missed: int


class SubjectAnalytics(BaseModel):
    subject: SubjectResponse
    stats: SubjectStat
    trend: list[DailyTrend]

