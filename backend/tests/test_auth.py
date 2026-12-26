"""Comprehensive Phase 2.3 authentication & security test suite."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.config import settings
from app.core.security import login_rate_limiter
from app.database.connection import Base
from app.database.session import get_db
from app.main import app
from app.models import AuthAuditEvent, PasswordResetToken, RefreshSession, User
from app.services import password_service


@pytest.fixture()
def test_db():
    eng = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
        future=True,
    )
    Base.metadata.create_all(bind=eng)
    TestingSession = sessionmaker(bind=eng, autoflush=False, autocommit=False, future=True)

    def _override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = _override_get_db
    login_rate_limiter.reset_all()
    try:
        yield TestingSession
    finally:
        app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=eng)


@pytest.fixture()
def client(test_db):
    return TestClient(app)


def _register(client: TestClient, email: str = "Aarav@Example.com", **overrides):
    body = {
        "full_name": "Aarav Sharma",
        "email": email,
        "mobile": "+91 9876543210",
        "password": "StrongPassword@2026",
        "confirm_password": "StrongPassword@2026",
        **overrides,
    }
    return client.post("/api/auth/register", json=body)


def test_register_normalizes_email_and_enforces_customer_role(client, test_db):
    res = _register(client, role="admin")
    assert res.status_code == 201
    data = res.json()["user"]
    assert data["email"] == "aarav@example.com"
    assert data["role"] == "customer"
    assert "password_hash" not in data

    # Verify Argon2id hash stored in DB (never raw password)
    with test_db() as db:
        u = db.execute(select(User).where(User.email == "aarav@example.com")).scalar_one()
        assert u.password_hash.startswith("$argon2id$")
        assert u.password_hash != "StrongPassword@2026"

    # Duplicate email conflict
    dup = _register(client, email="aarav@example.com")
    assert dup.status_code == 409


def test_register_password_mismatch(client):
    res = _register(client, confirm_password="DifferentPassword@1")
    assert res.status_code == 422


def test_login_cookies_profile_csrf_and_logout(client, test_db):
    assert _register(client).status_code == 201

    bad = client.post("/api/auth/login", json={"email": "aarav@example.com", "password": "wrong"})
    assert bad.status_code == 401
    assert bad.json()["detail"] == "Invalid email or password."

    unknown = client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "wrong"})
    assert unknown.status_code == 401
    assert unknown.json()["detail"] == "Invalid email or password."

    ok = client.post(
        "/api/auth/login",
        json={"email": "aarav@example.com", "password": "StrongPassword@2026", "remember_me": True},
    )
    assert ok.status_code == 200
    assert settings.access_cookie_name in ok.cookies
    assert settings.refresh_cookie_name in ok.cookies
    assert settings.csrf_cookie_name in ok.cookies
    assert ok.json()["user"]["last_login"] is not None
    # Verify HttpOnly on auth cookies in Set-Cookie headers
    set_cookies = ok.headers.get_list("set-cookie")
    access_hdr = next(h for h in set_cookies if h.startswith(f"{settings.access_cookie_name}="))
    refresh_hdr = next(h for h in set_cookies if h.startswith(f"{settings.refresh_cookie_name}="))
    assert "httponly" in access_hdr.lower()
    assert "httponly" in refresh_hdr.lower()
    assert "max-age=" in refresh_hdr.lower()

    csrf = ok.cookies[settings.csrf_cookie_name]

    # /api/auth/me & /api/users/me
    me = client.get("/api/auth/me")
    assert me.status_code == 200
    assert me.json()["email"] == "aarav@example.com"

    # PATCH without CSRF must fail (403)
    no_csrf = client.patch("/api/users/me", json={"full_name": "Hacked"})
    assert no_csrf.status_code == 403

    # PATCH with CSRF succeeds and ignores role tampering
    upd = client.patch(
        "/api/users/me",
        json={"full_name": "Aarav K. Sharma", "role": "admin"},
        headers={settings.csrf_header_name: csrf},
    )
    assert upd.status_code == 200
    assert upd.json()["full_name"] == "Aarav K. Sharma"
    assert upd.json()["role"] == "customer"

    # Logout revokes session
    out = client.post("/api/auth/logout", headers={settings.csrf_header_name: csrf})
    assert out.status_code == 200
    assert client.get("/api/auth/me").status_code == 401


def test_remember_me_unchecked_uses_session_cookie(client):
    assert _register(client).status_code == 201
    ok = client.post(
        "/api/auth/login",
        json={"email": "aarav@example.com", "password": "StrongPassword@2026", "remember_me": False},
    )
    assert ok.status_code == 200
    refresh_hdr = next(h for h in ok.headers.get_list("set-cookie") if h.startswith(f"{settings.refresh_cookie_name}="))
    assert "max-age=" not in refresh_hdr.lower()


def test_refresh_rotation_and_reuse_detection(client, test_db):
    assert _register(client).status_code == 201
    login_res = client.post(
        "/api/auth/login",
        json={"email": "aarav@example.com", "password": "StrongPassword@2026", "remember_me": True},
    )
    old_refresh = login_res.cookies[settings.refresh_cookie_name]
    csrf1 = login_res.cookies[settings.csrf_cookie_name]

    # Rotate once -> succeeds
    r1 = client.post("/api/auth/refresh", headers={settings.csrf_header_name: csrf1})
    assert r1.status_code == 200
    new_refresh = r1.cookies[settings.refresh_cookie_name]
    csrf2 = r1.cookies[settings.csrf_cookie_name]
    assert new_refresh != old_refresh

    # Replay the OLD revoked refresh token -> reuse detected -> 401 & whole family revoked!
    client.cookies.set(settings.refresh_cookie_name, old_refresh, path="/api/auth")
    reuse = client.post("/api/auth/refresh", headers={settings.csrf_header_name: csrf2})
    assert reuse.status_code == 401

    with test_db() as db:
        sessions = db.execute(select(RefreshSession)).scalars().all()
        assert len(sessions) == 2
        assert all(s.revoked_at is not None for s in sessions)


def test_forgot_and_reset_password_single_use(client, test_db):
    assert _register(client).status_code == 201
    # Forgot returns generic message (never leaks whether email exists)
    fg = client.post("/api/auth/forgot-password", json={"email": "aarav@example.com"})
    assert fg.status_code == 200

    # Issue a token directly via password_service for test verification
    with test_db() as db:
        u = db.execute(select(User).where(User.email == "aarav@example.com")).scalar_one()
        raw_tok, _row = password_service.issue_reset_token(db, user_id=u.id)
        db.commit()

    # Reset succeeds
    rst = client.post(
        "/api/auth/reset-password",
        json={"token": raw_tok, "new_password": "BrandNewPassword@9", "confirm_password": "BrandNewPassword@9"},
    )
    assert rst.status_code == 200

    # Reusing the same token must fail
    rst_again = client.post(
        "/api/auth/reset-password",
        json={"token": raw_tok, "new_password": "AnotherPassword@9", "confirm_password": "AnotherPassword@9"},
    )
    assert rst_again.status_code == 400

    # New password logs in; old password rejected
    assert client.post("/api/auth/login", json={"email": "aarav@example.com", "password": "StrongPassword@2026"}).status_code == 401
    assert client.post("/api/auth/login", json={"email": "aarav@example.com", "password": "BrandNewPassword@9"}).status_code == 200


def test_login_rate_limiting(client):
    assert _register(client).status_code == 201
    for _ in range(settings.login_rate_limit_max):
        r = client.post("/api/auth/login", json={"email": "aarav@example.com", "password": "bad"})
        assert r.status_code == 401
    blocked = client.post("/api/auth/login", json={"email": "aarav@example.com", "password": "bad"})
    assert blocked.status_code == 429


def test_audit_events_recorded(client, test_db):
    assert _register(client).status_code == 201
    with test_db() as db:
        events = db.execute(select(AuthAuditEvent)).scalars().all()
        assert any(e.event_type == "register" and e.outcome == "success" for e in events)
