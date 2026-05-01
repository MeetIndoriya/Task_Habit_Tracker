"""
Vercel Serverless Function - Proxy backend requests to FastAPI
This file serves as the entry point for Vercel's serverless backend.
"""
import sys
import os
from pathlib import Path

# Add backend directory to Python path
backend_path = Path(__file__).parent.parent / 'backend'
sys.path.insert(0, str(backend_path))

# Load environment variables
from dotenv import load_dotenv
load_dotenv(Path(__file__).parent.parent / 'backend' / '.env')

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
    title="Rhythm Habit Tracker API",
    description="Serverless REST API for the Rhythm habit tracker",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# Configure CORS
origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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
    }

# Global error handler
@app.exception_handler(Exception)
async def global_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {str(exc)}"},
    )

# Vercel serverless handler
handler = app
