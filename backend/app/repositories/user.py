from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import RefreshToken, User, UserSettings
from app.schemas.auth import RegisterRequest


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_email(self, email: str) -> User | None:
        stmt = select(User).where(User.email == email.lower())
        return self.db.execute(stmt).scalar_one_or_none()

    def get_by_id(self, user_id: UUID) -> User | None:
        return self.db.get(User, user_id)

    def create(self, payload: RegisterRequest, hashed_password: str) -> User:
        user = User(
            full_name=payload.full_name.strip(),
            email=payload.email.lower(),
            hashed_password=hashed_password,
        )
        user.settings = UserSettings()
        self.db.add(user)
        self.db.flush()
        return user

    def update(self, user: User, full_name: str | None = None) -> User:
        if full_name is not None:
            user.full_name = full_name.strip()
        self.db.flush()
        return user


class RefreshTokenRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, user_id: UUID, token: str, expires_at) -> RefreshToken:
        rt = RefreshToken(user_id=user_id, token=token, expires_at=expires_at)
        self.db.add(rt)
        self.db.flush()
        return rt

    def get_valid(self, token: str) -> RefreshToken | None:
        from datetime import datetime, timezone

        stmt = select(RefreshToken).where(
            RefreshToken.token == token,
            RefreshToken.revoked.is_(False),
            RefreshToken.expires_at > datetime.now(timezone.utc),
        )
        return self.db.execute(stmt).scalar_one_or_none()

    def revoke(self, token: str) -> None:
        rt = self.db.execute(
            select(RefreshToken).where(RefreshToken.token == token)
        ).scalar_one_or_none()
        if rt:
            rt.revoked = True
            self.db.flush()

    def revoke_all_for_user(self, user_id: UUID) -> None:
        rts = self.db.execute(
            select(RefreshToken).where(RefreshToken.user_id == user_id)
        ).scalars().all()
        for rt in rts:
            rt.revoked = True
        self.db.flush()

