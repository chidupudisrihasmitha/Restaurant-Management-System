"""Authentication business logic: register, login, refresh rotation, logout, recovery."""

import logging
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    generate_opaque_token,
    hash_opaque_token,
    login_rate_limiter,
    normalize_email,
)
from app.models.user import User
from app.repositories import session_repository, user_repository
from app.schemas.auth import LoginRequest, RegisterRequest, ResetPasswordRequest
from app.services import password_service, token_service

logger = logging.getLogger(__name__)


def _refresh_expiry(remember_me: bool) -> datetime:
    now = datetime.now(timezone.utc)
    if remember_me:
        return now + timedelta(days=settings.refresh_remember_days)
    return now + timedelta(hours=settings.refresh_session_hours)


def register_customer(db: Session, payload: RegisterRequest) -> User:
    email_norm = normalize_email(payload.email)
    existing = user_repository.get_by_email(db, email_norm)
    if existing is not None:
        user_repository.record_audit_event(
            db, user_id=existing.id, event_type="register", outcome="duplicate_email"
        )
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        )

    pw_hash = password_service.make_password_hash(payload.password)
    try:
        user = user_repository.create_customer(
            db,
            full_name=payload.full_name,
            normalized_email=email_norm,
            mobile=payload.mobile,
            password_hash=pw_hash,
        )
        user_repository.record_audit_event(
            db, user_id=user.id, event_type="register", outcome="success"
        )
        db.commit()
        db.refresh(user)
        return user
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        )


def authenticate_user(
    db: Session,
    payload: LoginRequest,
    *,
    client_ip: str,
) -> tuple[User, str, str]:
    email_norm = normalize_email(payload.email)
    ip_key = f"ip:{client_ip}"
    pair_key = f"login:{client_ip}:{email_norm}"

    if login_rate_limiter.is_limited(ip_key) or login_rate_limiter.is_limited(pair_key):
        user_repository.record_audit_event(
            db, user_id=None, event_type="login", outcome="rate_limited"
        )
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many failed login attempts. Please wait a few minutes and try again.",
        )

    user = user_repository.get_by_email(db, email_norm)
    if user is None or not user.is_active:
        login_rate_limiter.record_failure(ip_key)
        login_rate_limiter.record_failure(pair_key)
        user_repository.record_audit_event(
            db, user_id=user.id if user else None, event_type="login", outcome="invalid_credentials"
        )
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    ok, needs_rehash = password_service.check_password(payload.password, user.password_hash)
    if not ok:
        login_rate_limiter.record_failure(ip_key)
        login_rate_limiter.record_failure(pair_key)
        user_repository.record_audit_event(
            db, user_id=user.id, event_type="login", outcome="invalid_credentials"
        )
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    login_rate_limiter.clear(pair_key)
    if needs_rehash:
        user.password_hash = password_service.make_password_hash(payload.password)

    user_repository.touch_last_login(db, user)

    raw_refresh = generate_opaque_token(32)
    family_id = generate_opaque_token(16)
    session_repository.create_refresh_session(
        db,
        user_id=user.id,
        token_hash=hash_opaque_token(raw_refresh),
        token_family_id=family_id,
        remember_me=payload.remember_me,
        expires_at=_refresh_expiry(payload.remember_me),
    )
    user_repository.record_audit_event(db, user_id=user.id, event_type="login", outcome="success")
    db.commit()
    db.refresh(user)

    access_token = token_service.create_access_token(user)
    return user, access_token, raw_refresh


def rotate_refresh_session(
    db: Session,
    *,
    raw_refresh_token: str | None,
) -> tuple[User, str, str, bool]:
    if not raw_refresh_token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh session missing.")

    token_hash = hash_opaque_token(raw_refresh_token)
    row = session_repository.get_refresh_by_hash(db, token_hash)
    if row is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh session.")

    # Reuse detection: revoked token presented -> revoke entire family immediately!
    if row.revoked_at is not None:
        session_repository.revoke_token_family(db, row.token_family_id)
        user_repository.record_audit_event(
            db, user_id=row.user_id, event_type="refresh", outcome="token_reuse_detected"
        )
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session invalidated due to security check. Please sign in again.",
        )

    exp = row.expires_at
    if exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    if exp <= datetime.now(timezone.utc):
        session_repository.revoke_refresh_session(db, row)
        db.commit()
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh session expired.")

    user = user_repository.get_by_id(db, row.user_id)
    if user is None or not user.is_active:
        session_repository.revoke_token_family(db, row.token_family_id)
        db.commit()
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Account unavailable.")

    # Rotate: revoke current row, create fresh row in the same token_family_id
    session_repository.revoke_refresh_session(db, row)
    new_raw_refresh = generate_opaque_token(32)
    session_repository.create_refresh_session(
        db,
        user_id=user.id,
        token_hash=hash_opaque_token(new_raw_refresh),
        token_family_id=row.token_family_id,
        remember_me=row.remember_me,
        expires_at=_refresh_expiry(row.remember_me),
    )
    user_repository.record_audit_event(db, user_id=user.id, event_type="refresh", outcome="success")
    db.commit()

    new_access = token_service.create_access_token(user)
    return user, new_access, new_raw_refresh, row.remember_me


def logout_session(db: Session, *, raw_refresh_token: str | None) -> None:
    if not raw_refresh_token:
        return
    row = session_repository.get_refresh_by_hash(db, hash_opaque_token(raw_refresh_token))
    if row is not None and row.revoked_at is None:
        session_repository.revoke_refresh_session(db, row)
        user_repository.record_audit_event(db, user_id=row.user_id, event_type="logout", outcome="success")
        db.commit()


def request_password_reset(db: Session, *, email: str) -> None:
    email_norm = normalize_email(email)
    user = user_repository.get_by_email(db, email_norm)
    if user is not None and user.is_active:
        password_service.issue_reset_token(db, user_id=user.id)
        user_repository.record_audit_event(
            db, user_id=user.id, event_type="forgot_password", outcome="token_issued"
        )
        db.commit()
        logger.info("Password reset token generated for user_id=%s (email delivery not configured).", user.id)
    else:
        user_repository.record_audit_event(
            db, user_id=None, event_type="forgot_password", outcome="ignored"
        )
        db.commit()


def complete_password_reset(db: Session, payload: ResetPasswordRequest) -> None:
    row = password_service.validate_and_consume_reset_token(db, raw_token=payload.token)
    if row is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired password reset token.",
        )

    user = user_repository.get_by_id(db, row.user_id)
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account is unavailable for password reset.",
        )

    user.password_hash = password_service.make_password_hash(payload.new_password)
    db.add(user)
    session_repository.revoke_all_user_sessions(db, user.id)
    user_repository.record_audit_event(db, user_id=user.id, event_type="reset_password", outcome="success")
    db.commit()
