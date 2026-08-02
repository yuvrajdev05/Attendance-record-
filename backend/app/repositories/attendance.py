from datetime import date
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.attendance import AttendanceRecord
from app.schemas.attendance import AttendanceCreate, AttendanceUpdate


class AttendanceRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_for_user(
        self,
        user_id: UUID,
        subject_id: UUID | None = None,
        from_date: date | None = None,
        to_date: date | None = None,
    ) -> list[AttendanceRecord]:
        stmt = select(AttendanceRecord).where(
            AttendanceRecord.user_id == user_id
        )
        if subject_id:
            stmt = stmt.where(AttendanceRecord.subject_id == subject_id)
        if from_date:
            stmt = stmt.where(AttendanceRecord.date >= from_date)
        if to_date:
            stmt = stmt.where(AttendanceRecord.date <= to_date)
        stmt = stmt.order_by(AttendanceRecord.date.desc())
        return list(self.db.execute(stmt).scalars().all())

    def get_for_user(self, record_id: UUID, user_id: UUID) -> AttendanceRecord | None:
        stmt = select(AttendanceRecord).where(
            AttendanceRecord.id == record_id,
            AttendanceRecord.user_id == user_id,
        )
        return self.db.execute(stmt).scalar_one_or_none()

    def create(self, user_id: UUID, payload: AttendanceCreate) -> AttendanceRecord:
        record = AttendanceRecord(
            user_id=user_id,
            subject_id=payload.subject_id,
            attended=payload.attended,
            date=payload.date or date.today(),
            note=payload.note,
        )
        self.db.add(record)
        self.db.flush()
        return record

    def update(self, record: AttendanceRecord, payload: AttendanceUpdate) -> AttendanceRecord:
        data = payload.model_dump(exclude_unset=True)
        if "attended" in data:
            record.attended = data["attended"]
        if "date" in data and data["date"] is not None:
            record.date = data["date"]
        if "note" in data:
            record.note = data["note"]
        self.db.flush()
        return record

    def delete(self, record: AttendanceRecord) -> None:
        self.db.delete(record)
        self.db.flush()

