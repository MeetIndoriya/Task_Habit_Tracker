"""
main.py
FastAPI entry point for the Rhythm Habit Tracker backend.
Run with:  uvicorn main:app --reload --port 8000
"""
import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
import asyncio
import time
from collections import defaultdict

load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

from database import test_connection
from routers.auth_router  import router as auth_router
from routers.habits_router import router as habits_router
from routers.user_router   import router as user_router
from routers.notifications_router import router as notifications_router

# ── App init ──────────────────────────────────────────────────

app = FastAPI(
    title       = "Rhythm Habit Tracker API",
    description = "PostgreSQL-backed REST API for the Rhythm habit tracker.",
    version     = "1.0.0",
    docs_url    = "/api/docs",
    redoc_url   = "/api/redoc",
)

# ── CORS ──────────────────────────────────────────────────────

origins = os.getenv("CORS_ORIGINS", "https://task-habit-tracker-4qvpjwtxl-meetindoriyas-projects.vercel.app,http://localhost:5173,http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins     = [o.strip() for o in origins],
    allow_credentials = True,
    allow_methods     = ["*"],
    allow_headers     = ["*"],
)

# ── Middleware: Rate Limiting ──────────────────────────────────

RATE_LIMIT_STORAGE = defaultdict(list)
RATE_LIMIT_MAX = 100
RATE_LIMIT_WINDOW = 60

@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    if request.url.path.startswith("/api"):
        client_ip = request.client.host
        now = time.time()
        RATE_LIMIT_STORAGE[client_ip] = [t for t in RATE_LIMIT_STORAGE[client_ip] if now - t < RATE_LIMIT_WINDOW]
        if len(RATE_LIMIT_STORAGE[client_ip]) >= RATE_LIMIT_MAX:
            return JSONResponse(
                status_code=429,
                content={"detail": "Too many requests. Please try again later."}
            )
        RATE_LIMIT_STORAGE[client_ip].append(now)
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
    if request.url.scheme == "https":
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response

# ── Global error handler ──────────────────────────────────────

@app.exception_handler(Exception)
async def global_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {str(exc)}"},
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
    print("  Rhythm API starting up...")

    from auth import SECRET_KEY
    if SECRET_KEY == "change-me-in-production":
        print("  [WARNING] JWT_SECRET is using the default value! CHANGE THIS FOR PRODUCTION.")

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
