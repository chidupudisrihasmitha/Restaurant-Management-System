"""User persistence repository."""

from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.auth_audit import AuthAuditEvent
from app.models.user import User, UserRole


def get_by_id(db: Session, user_id: int) -> User | None:
    return db.get(User, user_id)


def get_by_email(db: Session, normalized_email: str) -> User | None:
    stmt = select(User).where(User.email == normalized_email)
    return db.execute(stmt).scalar_one_or_none()


def create_customer(
    db: Session,
    *,
    full_name: str,
    normalized_email: str,
    mobile: str | None,
    password_hash: str,
) -> User:
    user = User(
        full_name=full_name,
        email=normalized_email,
        mobile=mobile,
        password_hash=password_hash,
        role=UserRole.CUSTOMER.value,
        is_active=True,
        email_verified=False,
    )
    db.add(user)
    db.flush()
    return user


def touch_last_login(db: Session, user: User) -> None:
    user.last_login = datetime.now(timezone.utc)
    db.add(user)


def record_audit_event(
    db: Session,
    *,
    user_id: int | None,
    event_type: str,
    outcome: str,
) -> None:
    event = AuthAuditEvent(user_id=user_id, event_type=event_type, outcome=outcome)
    db.add(event)
