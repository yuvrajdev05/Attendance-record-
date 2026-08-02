from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import (
    AuthResponse,
    LoginRequest,
    RefreshRequest,
    RegisterRequest,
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

