"""Password hashing, validation, and reset-token issuance/verification helpers."""

from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    generate_opaque_token,
    hash_opaque_token,
    hash_password,
    password_needs_rehash,
    verify_password,
)
from app.models.password_reset import PasswordResetToken
from app.repositories import session_repository


def make_password_hash(plain_password: str) -> str:
    return hash_password(plain_password)


def check_password(plain_password: str, stored_hash: str) -> tuple[bool, bool]:
    valid = verify_password(plain_password, stored_hash)
    rehash = valid and password_needs_rehash(stored_hash)
    return valid, rehash


def issue_reset_token(db: Session, *, user_id: int) -> tuple[str, PasswordResetToken]:
    raw_token = generate_opaque_token(32)
    token_hash = hash_opaque_token(raw_token)
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.reset_token_minutes)
    row = session_repository.create_reset_token(
        db,
        user_id=user_id,
        token_hash=token_hash,
        expires_at=expires_at,
    )
    return raw_token, row


def validate_and_consume_reset_token(db: Session, *, raw_token: str) -> PasswordResetToken | None:
    token_hash = hash_opaque_token(raw_token)
    row = session_repository.get_reset_by_hash(db, token_hash)
    if row is None or row.used_at is not None:
        return None
    exp = row.expires_at
    if exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    if exp <= datetime.now(timezone.utc):
        return None
    session_repository.mark_reset_used(db, row)
    return row
