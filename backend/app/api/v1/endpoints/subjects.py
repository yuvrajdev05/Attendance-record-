from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.core.exceptions import not_found
from app.db.session import get_db
from app.models.user import User
from app.repositories.subject import SubjectRepository
from app.schemas.subject import SubjectCreate, SubjectResponse, SubjectUpdate

router = APIRouter(prefix="/subjects", tags=["subjects"])


@router.get("", response_model=list[SubjectResponse])
def list_subjects(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    repo = SubjectRepository(db)
    return [SubjectResponse.model_validate(s) for s in repo.list_by_user(current_user.id)]


@router.post("", response_model=SubjectResponse, status_code=status.HTTP_201_CREATED)
def create_subject(
    payload: SubjectCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    repo = SubjectRepository(db)
    subject = repo.create(current_user.id, payload)
    return SubjectResponse.model_validate(subject)


@router.get("/{subject_id}", response_model=SubjectResponse)
def get_subject(
    subject_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    repo = SubjectRepository(db)
    subject = repo.get_for_user(subject_id, current_user.id)
    if not subject:
        raise not_found("Subject not found")
    return SubjectResponse.model_validate(subject)


@router.patch("/{subject_id}", response_model=SubjectResponse)
def update_subject(
    subject_id: UUID,
    payload: SubjectUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    repo = SubjectRepository(db)
    subject = repo.get_for_user(subject_id, current_user.id)
    if not subject:
        raise not_found("Subject not found")
    subject = repo.update(subject, payload)
    return SubjectResponse.model_validate(subject)


@router.delete("/{subject_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subject(
    subject_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    repo = SubjectRepository(db)
    subject = repo.get_for_user(subject_id, current_user.id)
    if not subject:
        raise not_found("Subject not found")
    repo.delete(subject)

