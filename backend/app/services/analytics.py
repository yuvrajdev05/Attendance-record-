from collections import defaultdict
from datetime import date
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.attendance import AttendanceRecord
from app.models.subject import Subject
from app.models.user import UserSettings
from app.repositories.subject import SubjectRepository
from app.schemas.analytics import (
    AnalyticsSummary,
    DailyTrend,
    SubjectAnalytics,
    SubjectStat,
)
from app.services.attendance import compute_percentage, compute_subject_stat, get_risk_status


class AnalyticsService:
    def __init__(self, db: Session):
        self.db = db
        self.subjects_repo = SubjectRepository(db)

    def _get_threshold(self, user_id: UUID) -> int:
        stmt = select(UserSettings).where(UserSettings.user_id == user_id)
        settings = self.db.execute(stmt).scalar_one_or_none()
        return settings.threshold_pct if settings else 75

    def summary(self, user_id: UUID) -> AnalyticsSummary:
        subjects = self.subjects_repo.list_by_user(user_id)
        subject_ids = [s.id for s in subjects]

        stats: list[SubjectStat] = []
        total_attended = 0
        total_classes = 0
        at_risk = 0
        threshold = self._get_threshold(user_id)

        for subject in subjects:
            stmt = select(AttendanceRecord).where(
                AttendanceRecord.subject_id == subject.id
            )
            records = list(self.db.execute(stmt).scalars().all())
            attended = sum(1 for r in records if r.attended)
            total = len(records)
            stat = compute_subject_stat(
                subject.id,
                subject.name,
                subject.code,
                subject.color,
                total,
                attended,
                threshold,
            )
            stats.append(stat)
            total_attended += attended
            total_classes += total
            if stat.status != "safe":
                at_risk += 1

        return AnalyticsSummary(
            total_subjects=len(subjects),
            total_classes=total_classes,
            attended_classes=total_attended,
            missed_classes=total_classes - total_attended,
            overall_percentage=compute_percentage(total_attended, total_classes),
            at_risk_subjects=at_risk,
            subject_stats=stats,
        )

    def subject_analytics(self, user_id: UUID, subject_id: UUID) -> SubjectAnalytics | None:
        subject = self.subjects_repo.get_for_user(subject_id, user_id)
        if not subject:
            return None

        threshold = self._get_threshold(user_id)
        stmt = (
            select(AttendanceRecord)
            .where(AttendanceRecord.subject_id == subject.id)
            .order_by(AttendanceRecord.date.asc())
        )
        records = list(self.db.execute(stmt).scalars().all())
        attended = sum(1 for r in records if r.attended)
        total = len(records)

        stat = compute_subject_stat(
            subject.id,
            subject.name,
            subject.code,
            subject.color,
            total,
            attended,
            threshold,
        )

        # daily trend
        daily: dict[date, dict[str, int]] = defaultdict(
            lambda: {"attended": 0, "missed": 0}
        )
        for r in records:
            daily[r.date]["attended" if r.attended else "missed"] += 1

        trend = [
            DailyTrend(date=d, attended=v["attended"], missed=v["missed"])
            for d, v in sorted(daily.items())
        ]

        return SubjectAnalytics(subject=subject, stats=stat, trend=trend)

