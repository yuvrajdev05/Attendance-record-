from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.subject import Subject
from app.schemas.subject import SubjectCreate, SubjectUpdate


class SubjectRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_by_user(self, user_id: UUID) -> list[Subject]:
        stmt = select(Subject).where(Subject.user_id == user_id).order_by(Subject.name)
        return list(self.db.execute(stmt).scalars().all())

    def get_by_id(self, subject_id: UUID) -> Subject | None:
        return self.db.get(Subject, subject_id)

    def get_for_user(self, subject_id: UUID, user_id: UUID) -> Subject | None:
        stmt = select(Subject).where(
            Subject.id == subject_id, Subject.user_id == user_id
        )
        return self.db.execute(stmt).scalar_one_or_none()

    def create(self, user_id: UUID, payload: SubjectCreate) -> Subject:
        subject = Subject(
            user_id=user_id,
            name=payload.name.strip(),
            code=payload.code.strip().upper(),
            instructor=payload.instructor.strip() if payload.instructor else None,
            color=payload.color,
        )
        self.db.add(subject)
        self.db.flush()
        return subject

    def update(self, subject: Subject, payload: SubjectUpdate) -> Subject:
        data = payload.model_dump(exclude_unset=True)
        if "name" in data and data["name"] is not None:
            subject.name = data["name"].strip()
        if "code" in data and data["code"] is not None:
            subject.code = data["code"].strip().upper()
        if "instructor" in data:
            subject.instructor = data["instructor"].strip() if data["instructor"] else None
        if "color" in data and data["color"] is not None:
            subject.color = data["color"]
        self.db.flush()
        return subject

    def delete(self, subject: Subject) -> None:
        self.db.delete(subject)
        self.db.flush()

