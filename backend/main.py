"""
main.py
FastAPI entry point for the Rhythm Habit Tracker backend.
Run with:  uvicorn main:app --reload --port 8000
"""
import os
import logging
import json
import uuid
import psycopg2
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
import asyncio
import time
from collections import defaultdict

# ── Structured Logging Setup ──────────────────────────────────

class JSONFormatter(logging.Formatter):
    """JSON log formatter for structured logging (monitoring-ready)."""
    def format(self, record):
        log_entry = {
            "timestamp": self.formatTime(record),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        if record.exc_info and record.exc_info[0]:
            log_entry["exception"] = self.formatException(record.exc_info)
        # Add extra fields if present
        for key in ("request_id", "method", "path", "status_code", "duration_ms", "client_ip"):
            if hasattr(record, key):
                log_entry[key] = getattr(record, key)
        return json.dumps(log_entry)

# Configure logging
log_level = os.getenv("LOG_LEVEL", "info").upper()
handler = logging.StreamHandler()
handler.setFormatter(JSONFormatter())
logging.basicConfig(level=getattr(logging, log_level, logging.INFO), handlers=[handler])
logger = logging.getLogger("habitry")

load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

# ── Sentry Error Tracking Setup ──────────────────────────────

SENTRY_DSN = os.getenv("SENTRY_DSN", "")
IS_PRODUCTION = os.getenv("VERCEL") is not None or os.getenv("ENVIRONMENT") == "production"

if SENTRY_DSN:
    try:
        import sentry_sdk
        from sentry_sdk.integrations.fastapi import FastApiIntegration
        from sentry_sdk.integrations.starlette import StarletteIntegration

        sentry_sdk.init(
            dsn=SENTRY_DSN,
            environment="production" if IS_PRODUCTION else "development",
            release=os.getenv("SENTRY_RELEASE", "habitry@1.0.0"),
            traces_sample_rate=0.3 if IS_PRODUCTION else 1.0,
            profiles_sample_rate=0.1 if IS_PRODUCTION else 0.5,
            integrations=[
                FastApiIntegration(transaction_style="endpoint"),
                StarletteIntegration(transaction_style="endpoint"),
            ],
            # Scrub sensitive data from error reports
            before_send=lambda event, hint: _scrub_sensitive_data(event),
            send_default_pii=False,
        )
        logger.info("Sentry error tracking initialized")
    except ImportError:
        logger.warning("sentry-sdk not installed. Error tracking disabled. Install with: pip install sentry-sdk[fastapi]")
else:
    logger.info("SENTRY_DSN not set — error tracking disabled")


def _scrub_sensitive_data(event):
    """Remove sensitive environment variables from Sentry error reports."""
    sensitive_keys = {"JWT_SECRET", "DATABASE_URL", "GMAIL_PASSWORD", "GMAIL_ADDRESS", "SENTRY_DSN"}
    if "extra" in event:
        for key in sensitive_keys:
            event["extra"].pop(key, None)
    # Scrub request headers
    if "request" in event and "headers" in event["request"]:
        headers = event["request"]["headers"]
        if isinstance(headers, dict):
            headers.pop("authorization", None)
            headers.pop("cookie", None)
    return event


from database import test_connection
from routers.auth_router  import router as auth_router
from routers.habits_router import router as habits_router
from routers.user_router   import router as user_router
from routers.notifications_router import router as notifications_router

# ── App init ──────────────────────────────────────────────────

# ── Lifespan (startup / shutdown) ─────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("\n" + "="*50)
    print("  Habitry API starting up...")

    if not os.getenv("JWT_SECRET"):
        print("  [WARNING] JWT_SECRET is not set; using a local development fallback.")

    if test_connection():
        print("  [OK]  Database: Connected to PostgreSQL")
    else:
        print("  [ERROR]  Database: UNREACHABLE -- check DATABASE_URL in .env")
    print(f"  [DOCS]  Docs: http://localhost:{os.getenv('BACKEND_PORT', 8000)}/api/docs")
    print(f"  [SENTRY] Error tracking: {'ENABLED' if SENTRY_DSN else 'DISABLED (set SENTRY_DSN to enable)'}")
    print("="*50 + "\n")

    bg_tasks = []
    if os.getenv("VERCEL") is None:
        from services.digest_service import send_scheduled_digests
        from services.reminder_service import check_and_create_reminders
        bg_tasks = [
            asyncio.create_task(send_scheduled_digests()),
            asyncio.create_task(check_and_create_reminders()),
            asyncio.create_task(clean_expired_cache_task()),
        ]
    try:
        yield
    finally:
        for task in bg_tasks:
            task.cancel()
        if bg_tasks:
            await asyncio.gather(*bg_tasks, return_exceptions=True)


app = FastAPI(
    title       = "Habitry Habit Tracker API",
    description = "PostgreSQL-backed REST API for the Habitry habit tracker.",
    version     = "1.0.0",
    docs_url    = None if IS_PRODUCTION else "/api/docs",
    redoc_url   = None if IS_PRODUCTION else "/api/redoc",
    lifespan    = lifespan,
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

# ── Middleware: Performance Profiling (API < 500ms target) ────

@app.middleware("http")
async def performance_profiling_middleware(request: Request, call_next):
    """Track request duration and log slow requests (>500ms).
    Adds Server-Timing header for client-side performance monitoring."""
    request_id = str(uuid.uuid4())[:8]
    request.state.request_id = request_id
    start_time = time.perf_counter()

    response = await call_next(request)

    duration_ms = (time.perf_counter() - start_time) * 1000
    path = request.url.path
    method = request.method

    # Add Server-Timing header (visible in browser DevTools)
    response.headers["Server-Timing"] = f"total;dur={duration_ms:.1f}"
    response.headers["X-Request-ID"] = request_id

    if path.startswith("/api"):
        log_extra = {
            "request_id": request_id,
            "method": method,
            "path": path,
            "status_code": response.status_code,
            "duration_ms": round(duration_ms, 1),
            "client_ip": request.client.host if request.client else "unknown",
        }

        if duration_ms > 500:
            logger.warning(
                f"SLOW REQUEST: {method} {path} took {duration_ms:.0f}ms (target: <500ms)",
                extra=log_extra,
            )
        elif duration_ms > 200:
            logger.info(
                f"{method} {path} → {response.status_code} ({duration_ms:.0f}ms)",
                extra=log_extra,
            )
        else:
            logger.debug(
                f"{method} {path} → {response.status_code} ({duration_ms:.0f}ms)",
                extra=log_extra,
            )

    return response

# ── Middleware: Rate Limiting ──────────────────────────────────

RATE_LIMIT_STORAGE: dict[str, list[float]] = defaultdict(list)
RATE_LIMIT_MAX = 100
RATE_LIMIT_WINDOW = 60
_LAST_CLEANUP = time.time()
_CLEANUP_INTERVAL = 300  # Purge stale IPs every 5 minutes

@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    global _LAST_CLEANUP
    path = request.url.path
    if path.startswith("/api") and request.method != "OPTIONS" and path != "/api/health":
        client_ip = request.client.host if request.client else "unknown"
        now = time.time()
        RATE_LIMIT_STORAGE[client_ip] = [t for t in RATE_LIMIT_STORAGE[client_ip] if now - t < RATE_LIMIT_WINDOW]
        if len(RATE_LIMIT_STORAGE[client_ip]) >= RATE_LIMIT_MAX:
            logger.warning(f"Rate limit exceeded for {client_ip}")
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
    if request.url.path not in ("/api/docs", "/api/redoc", "/openapi.json"):
        response.headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://ui-avatars.com; connect-src 'self'"
    if request.url.scheme == "https":
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload"
    return response

# ── Global error handler ──────────────────────────────────────

@app.exception_handler(Exception)
async def global_handler(request: Request, exc: Exception):
    if isinstance(exc, psycopg2.OperationalError):
        logger.error(f"Database unreachable on {request.method} {request.url.path}: {exc}")
        return JSONResponse(
            status_code=503,
            content={"detail": "Database is currently unreachable. Please check DATABASE_URL in backend/.env."},
        )

    # Log the full error internally but never expose it to the client
    logger.error(f"Unhandled exception on {request.method} {request.url.path}: {exc}", exc_info=True)

    # Report to Sentry if available
    if SENTRY_DSN:
        try:
            import sentry_sdk
            sentry_sdk.capture_exception(exc)
        except Exception:
            pass

    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please try again later."},
    )

# ── Health check (enhanced with performance metrics) ──────────

@app.get("/api/health")
async def health():
    start = time.perf_counter()
    db_ok = test_connection()
    db_latency_ms = round((time.perf_counter() - start) * 1000, 1)

    return {
        "status":       "ok" if db_ok else "degraded",
        "database":     "connected" if db_ok else "unreachable",
        "db_latency_ms": db_latency_ms,
        "version":      "1.0.0",
        "environment":  "production" if IS_PRODUCTION else "development",
        "sentry":       "enabled" if SENTRY_DSN else "disabled",
    }


# ── Startup ───────────────────────────────────────────────────

async def clean_expired_cache_task():
    """Periodically purges expired cache entries to prevent memory leaks."""
    while True:
        try:
            from cache_service import cache_clear_expired
            cleared = cache_clear_expired()
            if cleared > 0:
                logger.info(f"Cleaned {cleared} expired cache entries in background")
        except Exception as e:
            logger.error(f"Error cleaning expired cache: {e}")
        await asyncio.sleep(600)  # Every 10 minutes


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("BACKEND_PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)

