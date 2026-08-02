from uuid import UUID

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.exceptions import unauthorized
from app.core.security import decode_token
from app.db.session import get_db
from app.models.user import User
from app.repositories.user import UserRepository

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if not credentials:
        raise unauthorized("Not authenticated")

    payload = decode_token(credentials.credentials)
    if not payload or payload.get("type") != "access":
        raise unauthorized("Invalid or expired token")

    user_id = payload.get("sub")
    if not user_id:
        raise unauthorized("Invalid token payload")

    try:
        uid = UUID(str(user_id))
    except ValueError:
        raise unauthorized("Invalid token payload")

    user = UserRepository(db).get_by_id(uid)
    if not user or not user.is_active:
        raise unauthorized("User not found or inactive")

    return user

