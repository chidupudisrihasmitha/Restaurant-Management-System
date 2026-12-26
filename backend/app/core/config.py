"""Application configuration loaded from environment variables."""

import secrets
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
DEFAULT_DB_PATH = BACKEND_DIR / "data" / "dineverse.db"


class Settings(BaseSettings):
    """Central settings for the FastAPI backend."""

    app_name: str = "DineVerse API"
    app_env: str = "development"
    host: str = "127.0.0.1"
    port: int = 8000
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Database
    database_url: str = f"sqlite:///{DEFAULT_DB_PATH.as_posix()}"

    # JWT & Session settings
    jwt_secret_key: str = ""
    jwt_algorithm: str = "HS256"
    jwt_issuer: str = "dineverse-api"
    jwt_audience: str = "dineverse-web"
    access_token_minutes: int = 15
    refresh_session_hours: int = 12
    refresh_remember_days: int = 14
    reset_token_minutes: int = 30

    # Cookie settings
    access_cookie_name: str = "dv_access"
    refresh_cookie_name: str = "dv_refresh"
    csrf_cookie_name: str = "dv_csrf"
    csrf_header_name: str = "X-CSRF-Token"
    cookie_secure: bool = False
    cookie_samesite: str = "lax"

    # Rate limiting (per IP+email and per IP)
    login_rate_limit_max: int = 8
    login_rate_limit_window_seconds: int = 300

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def is_production(self) -> bool:
        return self.app_env.lower() == "production"

    def ensure_jwt_secret(self) -> str:
        if not self.jwt_secret_key:
            if self.is_production:
                raise RuntimeError("JWT_SECRET_KEY must be set in production environment.")
            # Development fallback: ephemeral random key per process (never hardcoded!).
            self.jwt_secret_key = secrets.token_urlsafe(48)
        return self.jwt_secret_key


settings = Settings()
settings.ensure_jwt_secret()
