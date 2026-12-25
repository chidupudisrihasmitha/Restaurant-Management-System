"""Minimal Phase 0 FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="Phase 0 foundation API for the Restaurant Management System.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", tags=["system"])
async def health_check() -> dict[str, str]:
    """Basic health check endpoint for Phase 0 verification."""
    return {
        "status": "ok",
        "service": settings.app_name,
        "phase": "0",
    }
