from datetime import datetime, timedelta, timezone

from app.core.config import settings
from app.core.exceptions import conflict, unauthorized
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.models.user import User
from app.repositories.user import RefreshTokenRepository, UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest
from sqlalchemy.orm import Session


class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.users = UserRepository(db)
        self.refresh_tokens = RefreshTokenRepository(db)

    def register(self, payload: RegisterRequest) -> tuple[User, str, str]:
        existing = self.users.get_by_email(payload.email)
        if existing:
            raise conflict("An account with this email already exists")

        user = self.users.create(payload, hash_password(payload.password))
        access = create_access_token(user.id)
        refresh = self._issue_refresh_token(user.id)
        return user, access, refresh

    def login(self, payload: LoginRequest) -> tuple[User, str, str]:
        user = self.users.get_by_email(payload.email)
        if not user or not verify_password(payload.password, user.hashed_password):
            raise unauthorized("Incorrect email or password")
        if not user.is_active:
            raise unauthorized("Account is disabled")

        access = create_access_token(user.id)
        refresh = self._issue_refresh_token(user.id)
        return user, access, refresh

    def refresh(self, token: str) -> tuple[str, str] | None:
        rt = self.refresh_tokens.get_valid(token)
        if not rt:
            return None

        payload = decode_token(token)
        if not payload or payload.get("type") != "refresh":
            return None

        user_id = payload.get("sub")
        if not user_id:
            return None

        # rotate
        self.refresh_tokens.revoke(token)
        access = create_access_token(user_id)
        refresh = self._issue_refresh_token(user_id)
        return access, refresh

    def logout(self, token: str) -> None:
        self.refresh_tokens.revoke(token)

    def _issue_refresh_token(self, user_id) -> str:
        token = create_refresh_token(user_id)
        expires_at = datetime.now(timezone.utc) + timedelta(
            days=settings.REFRESH_TOKEN_EXPIRE_DAYS
        )
        self.refresh_tokens.create(user_id, token, expires_at)
        return token

