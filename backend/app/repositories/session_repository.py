"""Refresh session & password reset token repositories."""

from datetime import datetime, timezone

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.models.password_reset import PasswordResetToken
from app.models.refresh_session import RefreshSession


def create_refresh_session(
    db: Session,
    *,
    user_id: int,
    token_hash: str,
    token_family_id: str,
    remember_me: bool,
    expires_at: datetime,
) -> RefreshSession:
    session = RefreshSession(
        user_id=user_id,
        token_hash=token_hash,
        token_family_id=token_family_id,
        remember_me=remember_me,
        expires_at=expires_at,
    )
    db.add(session)
    db.flush()
    return session


def get_refresh_by_hash(db: Session, token_hash: str) -> RefreshSession | None:
    stmt = select(RefreshSession).where(RefreshSession.token_hash == token_hash)
    return db.execute(stmt).scalar_one_or_none()


def revoke_refresh_session(db: Session, session: RefreshSession) -> None:
    now = datetime.now(timezone.utc)
    session.revoked_at = now
    session.last_used_at = now
    db.add(session)


def revoke_token_family(db: Session, token_family_id: str) -> None:
    now = datetime.now(timezone.utc)
    stmt = (
        update(RefreshSession)
        .where(
            RefreshSession.token_family_id == token_family_id,
            RefreshSession.revoked_at.is_(None),
        )
        .values(revoked_at=now)
    )
    db.execute(stmt)


def revoke_all_user_sessions(db: Session, user_id: int) -> None:
    now = datetime.now(timezone.utc)
    stmt = (
        update(RefreshSession)
        .where(
            RefreshSession.user_id == user_id,
            RefreshSession.revoked_at.is_(None),
        )
        .values(revoked_at=now)
    )
    db.execute(stmt)


def create_reset_token(
    db: Session,
    *,
    user_id: int,
    token_hash: str,
    expires_at: datetime,
) -> PasswordResetToken:
    row = PasswordResetToken(
        user_id=user_id,
        token_hash=token_hash,
        expires_at=expires_at,
    )
    db.add(row)
    db.flush()
    return row


def get_reset_by_hash(db: Session, token_hash: str) -> PasswordResetToken | None:
    stmt = select(PasswordResetToken).where(PasswordResetToken.token_hash == token_hash)
    return db.execute(stmt).scalar_one_or_none()


def mark_reset_used(db: Session, row: PasswordResetToken) -> None:
    row.used_at = datetime.now(timezone.utc)
    db.add(row)
