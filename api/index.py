"""
Vercel Serverless Function - Entry point for FastAPI backend.
On Vercel, environment variables come from the dashboard (not .env files).
"""
import sys
import os
from pathlib import Path

# Add backend directory to Python path
backend_path = Path(__file__).parent.parent / 'backend'
sys.path.insert(0, str(backend_path))

# Load .env file ONLY if it exists (local dev). On Vercel, env vars come
# from the project dashboard, so the file won't exist — and that's fine.
from dotenv import load_dotenv
env_path = backend_path / '.env'
if env_path.exists():
    load_dotenv(env_path)

import psycopg2
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# Import routers from backend
from routers.auth_router import router as auth_router
from routers.habits_router import router as habits_router
from routers.user_router import router as user_router
from routers.notifications_router import router as notifications_router
from database import test_connection

# Initialize FastAPI app
app = FastAPI(
    title="Habitry Habit Tracker API",
    description="Serverless REST API for the Habitry habit tracker",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# Configure CORS
origins = os.getenv(
    "CORS_ORIGINS",
    "https://habitry-app.vercel.app,https://task-habit-tracker-two.vercel.app,https://task-habit-tracker-three.vercel.app,http://localhost:5173,http://localhost:3000"
).split(",")
vercel_url = os.getenv("VERCEL_URL")
if vercel_url:
    origins.append(f"https://{vercel_url}")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

# Security headers
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    if request.url.scheme == "https":
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload"
    return response

# Include routers
app.include_router(auth_router, tags=["auth"])
app.include_router(habits_router, tags=["habits"])
app.include_router(user_router, tags=["user"])
app.include_router(notifications_router, tags=["notifications"])

# Health check endpoint
@app.get("/api/health")
async def health():
    db_ok = test_connection()
    return {
        "status": "ok" if db_ok else "degraded",
        "database": "connected" if db_ok else "unreachable",
        "database_url": "configured" if os.getenv("DATABASE_URL") else "missing",
        "jwt_secret": "configured" if (os.getenv("JWT_SECRET") or not os.getenv("VERCEL")) else "missing",
        "version": "1.0.0",
    }

# Root API endpoint (prevents 403 on /api/)
@app.get("/api")
@app.get("/api/")
async def api_root():
    return {"message": "Habitry Habit Tracker API", "docs": "/api/docs"}

# Global error handler
import logging
logger = logging.getLogger("habitry")

@app.exception_handler(Exception)
async def global_handler(request: Request, exc: Exception):
    if isinstance(exc, psycopg2.OperationalError):
        logger.error(f"Database unreachable on {request.method} {request.url.path}: {exc}")
        return JSONResponse(
            status_code=503,
            content={"detail": "Database is currently unreachable. Please check DATABASE_URL in Vercel environment variables."},
        )
    if isinstance(exc, RuntimeError) and "DATABASE_URL" in str(exc):
        logger.error(f"Missing DATABASE_URL on {request.method} {request.url.path}")
        return JSONResponse(
            status_code=503,
            content={"detail": "Server configuration error: DATABASE_URL environment variable is missing."},
        )
    logger.error(f"Unhandled exception on {request.method} {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please try again later."},
    )

# Vercel serverless handler — Mangum wraps ASGI for AWS Lambda / Vercel
# Vercel's Python runtime expects the app object directly
handler = app
