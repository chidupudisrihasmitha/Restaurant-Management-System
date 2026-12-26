"""SQLAlchemy 2.x database engine & declarative base with SQLite pragmas."""

from pathlib import Path

from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase

from app.core.config import settings


def _ensure_sqlite_parent_dir(url: str) -> None:
    if url.startswith("sqlite:///") and ":memory:" not in url:
        raw_path = url.replace("sqlite:///", "", 1)
        Path(raw_path).resolve().parent.mkdir(parents=True, exist_ok=True)


class Base(DeclarativeBase):
    """Shared SQLAlchemy ORM declarative base."""


def build_engine(database_url: str | None = None):
    url = database_url or settings.database_url
    _ensure_sqlite_parent_dir(url)
    is_sqlite = url.startswith("sqlite")
    connect_args = {"check_same_thread": False} if is_sqlite else {}
    eng = create_engine(url, connect_args=connect_args, pool_pre_ping=True, future=True)

    if is_sqlite:
        @event.listens_for(eng, "connect")
        def _set_sqlite_pragmas(dbapi_connection, _connection_record):
            cursor = dbapi_connection.cursor()
            cursor.execute("PRAGMA foreign_keys=ON;")
            cursor.execute("PRAGMA busy_timeout=5000;")
            if ":memory:" not in url:
                cursor.execute("PRAGMA journal_mode=WAL;")
            cursor.close()

    return eng


engine = build_engine()
