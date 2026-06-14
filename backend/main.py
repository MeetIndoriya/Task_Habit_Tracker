"""
main.py
FastAPI entry point for the Rhythm Habit Tracker backend.
Run with:  uvicorn main:app --reload --port 8000
"""
import os
import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
import asyncio
import time
from collections import defaultdict

logger = logging.getLogger("habitry")

load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

from database import test_connection
from routers.auth_router  import router as auth_router
from routers.habits_router import router as habits_router
from routers.user_router   import router as user_router
from routers.notifications_router import router as notifications_router

# ── App init ──────────────────────────────────────────────────

IS_PRODUCTION = os.getenv("VERCEL") is not None or os.getenv("ENVIRONMENT") == "production"

app = FastAPI(
    title       = "Habitry Habit Tracker API",
    description = "PostgreSQL-backed REST API for the Habitry habit tracker.",
    version     = "1.0.0",
    docs_url    = None if IS_PRODUCTION else "/api/docs",
    redoc_url   = None if IS_PRODUCTION else "/api/redoc",
)

# ── CORS ──────────────────────────────────────────────────────

origins = os.getenv("CORS_ORIGINS", "https://habitry-app.vercel.app,https://task-habit-tracker-4qvpjwtxl-meetindoriyas-projects.vercel.app,http://localhost:5173,http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins     = [o.strip() for o in origins],
    allow_credentials = True,
    allow_methods     = ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers     = ["Authorization", "Content-Type", "Accept"],
)

# ── Middleware: Rate Limiting ──────────────────────────────────

RATE_LIMIT_STORAGE: dict[str, list[float]] = defaultdict(list)
RATE_LIMIT_MAX = 100
RATE_LIMIT_WINDOW = 60
_LAST_CLEANUP = time.time()
_CLEANUP_INTERVAL = 300  # Purge stale IPs every 5 minutes

@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    global _LAST_CLEANUP
    if request.url.path.startswith("/api"):
        client_ip = request.client.host if request.client else "unknown"
        now = time.time()
        RATE_LIMIT_STORAGE[client_ip] = [t for t in RATE_LIMIT_STORAGE[client_ip] if now - t < RATE_LIMIT_WINDOW]
        if len(RATE_LIMIT_STORAGE[client_ip]) >= RATE_LIMIT_MAX:
            return JSONResponse(
                status_code=429,
                content={"detail": "Too many requests. Please try again later."},
                headers={"Retry-After": str(RATE_LIMIT_WINDOW)},
            )
        RATE_LIMIT_STORAGE[client_ip].append(now)

        # Periodic cleanup to prevent memory leak from stale IPs
        if now - _LAST_CLEANUP > _CLEANUP_INTERVAL:
            stale_ips = [ip for ip, ts in RATE_LIMIT_STORAGE.items() if not ts or now - ts[-1] > RATE_LIMIT_WINDOW]
            for ip in stale_ips:
                del RATE_LIMIT_STORAGE[ip]
            _LAST_CLEANUP = now

    return await call_next(request)

# ── Middleware: Prevent Caching ───────────────────────────────

@app.middleware("http")
async def add_no_cache_headers(request: Request, call_next):
    response = await call_next(request)
    if request.url.path.startswith("/api"):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response

# ── Routers ───────────────────────────────────────────────────

app.include_router(auth_router)
app.include_router(habits_router)
app.include_router(user_router)
app.include_router(notifications_router)

# ── Middleware: Security Headers ──────────────────────────────

@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    response.headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://ui-avatars.com; connect-src 'self'"
    if request.url.scheme == "https":
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload"
    return response

# ── Global error handler ──────────────────────────────────────

@app.exception_handler(Exception)
async def global_handler(request: Request, exc: Exception):
    # Log the full error internally but never expose it to the client
    logger.error(f"Unhandled exception on {request.method} {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please try again later."},
    )

# ── Health check ──────────────────────────────────────────────

@app.get("/api/health")
async def health():
    db_ok = test_connection()
    return {
        "status":   "ok" if db_ok else "degraded",
        "database": "connected" if db_ok else "unreachable",
        "version":  "1.0.0",
    }


# ── Startup ───────────────────────────────────────────────────

@app.on_event("startup")
async def startup():
    print("\n" + "="*50)
    print("  Habitry API starting up...")

    if not os.getenv("JWT_SECRET"):
        print("  [WARNING] JWT_SECRET is not set; using a local development fallback.")

    if test_connection():
        print("  [OK]  Database: Connected to PostgreSQL")
    else:
        print("  [ERROR]  Database: UNREACHABLE -- check DATABASE_URL in .env")
    print(f"  [DOCS]  Docs: http://localhost:{os.getenv('BACKEND_PORT', 8000)}/api/docs")
    print("="*50 + "\n")

    # Start background tasks (only works in non-serverless mode)
    if os.getenv("VERCEL") is None:
        from services.digest_service import send_scheduled_digests
        from services.reminder_service import check_and_create_reminders
        asyncio.create_task(send_scheduled_digests())
        asyncio.create_task(check_and_create_reminders())


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("BACKEND_PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
