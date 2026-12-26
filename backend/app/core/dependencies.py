"""Reusable FastAPI authentication, CSRF/origin validation, and RBAC dependencies."""

from collections.abc import Callable

import jwt
from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import constant_time_equals, is_allowed_origin
from app.database.session import get_db
from app.models.user import User, UserRole
from app.repositories import user_repository
from app.services import token_service


def verify_origin(request: Request) -> None:
    origin = request.headers.get("origin")
    if origin and not is_allowed_origin(origin):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Origin not permitted.",
        )


def verify_csrf_and_origin(request: Request) -> None:
    """Validate Origin and double-submit CSRF cookie/header for cookie-authenticated mutations."""
    verify_origin(request)
    has_auth_cookie = bool(
        request.cookies.get(settings.access_cookie_name)
        or request.cookies.get(settings.refresh_cookie_name)
    )
    if not has_auth_cookie:
        return
    csrf_cookie = request.cookies.get(settings.csrf_cookie_name, "")
    csrf_header = request.headers.get(settings.csrf_header_name, "")
    if not csrf_cookie or not csrf_header or not constant_time_equals(csrf_cookie, csrf_header):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="CSRF verification failed.",
        )


def get_current_user(
    request: Request,
    db: Session = Depends(get_db),
) -> User:
    token = request.cookies.get(settings.access_cookie_name)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )
    try:
        payload = token_service.decode_access_token(token)
        user_id = int(payload["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
        )

    user = user_repository.get_by_id(db, user_id)
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )
    return user


def require_roles(*allowed_roles: UserRole) -> Callable[..., User]:
    allowed_values = {r.value for r in allowed_roles}

    def _checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_values:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions for this resource.",
            )
        return current_user

    return _checker
