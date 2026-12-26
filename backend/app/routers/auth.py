"""Authentication API router."""

from fastapi import APIRouter, Depends, Request, Response, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.dependencies import get_current_user, verify_csrf_and_origin, verify_origin
from app.database.session import get_db
from app.models.user import User
from app.schemas.auth import (
    AuthResponse,
    ForgotPasswordRequest,
    LoginRequest,
    MessageResponse,
    RegisterRequest,
    ResetPasswordRequest,
)
from app.schemas.user import UserPublic
from app.services import auth_service, token_service

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(
    payload: RegisterRequest,
    db: Session = Depends(get_db),
    _origin: None = Depends(verify_origin),
) -> AuthResponse:
    user = auth_service.register_customer(db, payload)
    return AuthResponse(
        message="Account created successfully. Please sign in with your email.",
        user=UserPublic.model_validate(user),
    )


@router.post("/login", response_model=AuthResponse)
def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    _origin: None = Depends(verify_origin),
) -> AuthResponse:
    user, access_token, raw_refresh = auth_service.authenticate_user(
        db, payload, client_ip=_client_ip(request)
    )
    token_service.set_auth_cookies(
        response,
        access_token=access_token,
        refresh_token=raw_refresh,
        remember_me=payload.remember_me,
    )
    return AuthResponse(
        message="Signed in successfully.",
        user=UserPublic.model_validate(user),
    )


@router.post("/refresh", response_model=AuthResponse)
def refresh(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    _csrf: None = Depends(verify_csrf_and_origin),
) -> AuthResponse:
    raw_refresh = request.cookies.get(settings.refresh_cookie_name)
    user, new_access, new_refresh, remember_me = auth_service.rotate_refresh_session(
        db, raw_refresh_token=raw_refresh
    )
    token_service.set_auth_cookies(
        response,
        access_token=new_access,
        refresh_token=new_refresh,
        remember_me=remember_me,
    )
    return AuthResponse(
        message="Session refreshed.",
        user=UserPublic.model_validate(user),
    )


@router.post("/logout", response_model=MessageResponse)
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    _csrf: None = Depends(verify_csrf_and_origin),
) -> MessageResponse:
    raw_refresh = request.cookies.get(settings.refresh_cookie_name)
    auth_service.logout_session(db, raw_refresh_token=raw_refresh)
    token_service.clear_auth_cookies(response)
    return MessageResponse(message="Signed out successfully.")


@router.get("/me", response_model=UserPublic)
def auth_me(current_user: User = Depends(get_current_user)) -> UserPublic:
    return UserPublic.model_validate(current_user)


@router.post("/forgot-password", response_model=MessageResponse)
def forgot_password(
    payload: ForgotPasswordRequest,
    db: Session = Depends(get_db),
    _origin: None = Depends(verify_origin),
) -> MessageResponse:
    auth_service.request_password_reset(db, email=payload.email)
    return MessageResponse(
        message=(
            "If an active account exists for this email, a reset request has been recorded. "
            "Automated email delivery is not yet configured in local development."
        )
    )


@router.post("/reset-password", response_model=MessageResponse)
def reset_password(
    payload: ResetPasswordRequest,
    db: Session = Depends(get_db),
    _origin: None = Depends(verify_origin),
) -> MessageResponse:
    auth_service.complete_password_reset(db, payload)
    return MessageResponse(message="Password updated successfully. Please sign in again.")
