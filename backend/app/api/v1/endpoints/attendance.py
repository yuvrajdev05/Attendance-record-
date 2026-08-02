from datetime import date
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.core.exceptions import not_found
from app.db.session import get_db
from app.models.user import User
from app.repositories.attendance import AttendanceRepository
from app.repositories.subject import SubjectRepository
from app.schemas.attendance import (
    AttendanceCreate,
    AttendanceResponse,
    AttendanceUpdate,
)

router = APIRouter(prefix="/attendance", tags=["attendance"])


@router.get("", response_model=list[AttendanceResponse])
def list_attendance(
    subject_id: UUID | None = Query(default=None),
    from_date: date | None = Query(default=None, alias="from"),
    to_date: date | None = Query(default=None, alias="to"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    repo = AttendanceRepository(db)
    records = repo.list_for_user(current_user.id, subject_id, from_date, to_date)
    return [AttendanceResponse.model_validate(r) for r in records]


@router.post("", response_model=AttendanceResponse, status_code=status.HTTP_201_CREATED)
def create_attendance(
    payload: AttendanceCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    subjects = SubjectRepository(db)
    if not subjects.get_for_user(payload.subject_id, current_user.id):
        raise not_found("Subject not found")

    repo = AttendanceRepository(db)
    record = repo.create(current_user.id, payload)
    return AttendanceResponse.model_validate(record)


@router.patch("/{record_id}", response_model=AttendanceResponse)
def update_attendance(
    record_id: UUID,
    payload: AttendanceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    repo = AttendanceRepository(db)
    record = repo.get_for_user(record_id, current_user.id)
    if not record:
        raise not_found("Attendance record not found")
    record = repo.update(record, payload)
    return AttendanceResponse.model_validate(record)


@router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_attendance(
    record_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    repo = AttendanceRepository(db)
    record = repo.get_for_user(record_id, current_user.id)
    if not record:
        raise not_found("Attendance record not found")
    repo.delete(record)

