from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import (
    AuthResponse,
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    LoginRequest,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    UserResponse,
)
from app.services.auth import AuthService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=AuthResponse, status_code=201)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    service = AuthService(db)
    user, access, refresh = service.register(payload)
    return AuthResponse(
        access_token=access,
        refresh_token=refresh,
        user=UserResponse.model_validate(user),
    )


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    service = AuthService(db)
    user, access, refresh = service.login(payload)
    return AuthResponse(
        access_token=access,
        refresh_token=refresh,
        user=UserResponse.model_validate(user),
    )


@router.post("/refresh", response_model=AuthResponse)
def refresh(payload: RefreshRequest, db: Session = Depends(get_db)):
    service = AuthService(db)
    result = service.refresh(payload.refresh_token)
    if not result:
        from app.core.exceptions import unauthorized

        raise unauthorized("Invalid or expired refresh token")

    access, refresh = result
    # Fetch user to include in response
    from app.core.security import decode_token
    from app.repositories.user import UserRepository

    payload_data = decode_token(access)
    user = UserRepository(db).get_by_id(payload_data["sub"]) if payload_data else None
    if not user:
        from app.core.exceptions import unauthorized

        raise unauthorized("Invalid or expired refresh token")

    return AuthResponse(
        access_token=access,
        refresh_token=refresh,
        user=UserResponse.model_validate(user),
    )


@router.post("/logout", status_code=204)
def logout(request: Request, db: Session = Depends(get_db)):
    body = request.json()
    token = body.get("refresh_token") if isinstance(body, dict) else None
    if token:
        AuthService(db).logout(token)


@router.post("/forgot-password", response_model=ForgotPasswordResponse)
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """Request a password-reset token.

    In dev mode (no SMTP configured) the token is returned directly so the
    flow is testable end-to-end. When a real email provider is added, this
    endpoint will send an email instead.
    """
    service = AuthService(db)
    token = service.forgot_password(payload)
    # Always return the same message so we don't leak which emails exist.
    if settings.DEBUG and token:
        return ForgotPasswordResponse(
            message="Password reset requested. Check your inbox (dev token shown below).",
            reset_token=token,
            dev_mode=True,
        )
    return ForgotPasswordResponse(
        message="If that email exists, a reset link has been sent."
    )


@router.post("/reset-password", status_code=204)
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    """Set a new password using a valid reset token."""
    from app.core.exceptions import bad_request

    ok = AuthService(db).reset_password(payload)
    if not ok:
        raise bad_request("Invalid or expired reset token")

