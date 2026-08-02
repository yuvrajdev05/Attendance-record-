from datetime import datetime, timedelta, timezone
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import conflict, unauthorized
from app.core.security import (
    create_access_token,
    create_refresh_token,
    create_reset_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.models.user import User
from app.repositories.user import RefreshTokenRepository, UserRepository
from app.schemas.auth import (
    ForgotPasswordRequest,
    LoginRequest,
    RegisterRequest,
    ResetPasswordRequest,
)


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

    def forgot_password(self, payload: ForgotPasswordRequest) -> Optional[str]:
        """Generate a short-lived password-reset token for an email.

        Returns None if the email does not exist (indistinguishable from a
        valid email for security). In dev mode (no SMTP), the token is
        returned directly so the flow can be tested end-to-end.
        """
        user = self.users.get_by_email(payload.email)
        if not user:
            return None
        # Invalidate existing refresh tokens so any live sessions are signed out.
        self.refresh_tokens.revoke_all_for_user(user.id)
        self.db.commit()
        return create_reset_token(
            user.id,
            expires_delta=timedelta(minutes=settings.RESET_TOKEN_EXPIRE_MINUTES),
        )

    def reset_password(self, payload: ResetPasswordRequest) -> bool:
        """Validate a reset token and set a new password.

        Returns True on success, False if the token is invalid/expired.
        """
        data = decode_token(payload.token)
        if not data or data.get("type") != "reset":
            return False
        raw_user_id = data.get("sub")
        if not raw_user_id:
            return False
        try:
            user_id = UUID(str(raw_user_id))
        except ValueError:
            return False
        user = self.users.get_by_id(user_id)
        if not user or not user.is_active:
            return False
        user.hashed_password = hash_password(payload.new_password)
        self.db.flush()
        self.db.commit()
        return True

    def _issue_refresh_token(self, user_id) -> str:
        token = create_refresh_token(user_id)
        expires_at = datetime.now(timezone.utc) + timedelta(
            days=settings.REFRESH_TOKEN_EXPIRE_DAYS
        )
        self.refresh_tokens.create(user_id, token, expires_at)
        return token

