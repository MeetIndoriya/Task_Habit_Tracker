"""
auth.py
JWT creation / verification and password hashing utilities.
"""
import os
from datetime import datetime, timedelta, timezone
from typing import Optional
import jwt as pyjwt
from passlib.context import CryptContext
from fastapi import HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

SECRET_KEY = os.getenv("JWT_SECRET")
if not SECRET_KEY:
    if os.getenv("VERCEL"):
        raise RuntimeError("JWT_SECRET environment variable is required in production")
    SECRET_KEY = "this_is_rhythm_dev_secret_key"
ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", "10080"))  # 7 days

# Password hashing with bcrypt (pre-built wheels, serverless-friendly)
# Argon2 listed as fallback to verify passwords hashed before migration
_schemes = ["bcrypt"]
_deprecated = ["auto"]
try:
    import argon2  # noqa: F401
    _schemes.append("argon2")
except ImportError:
    pass  # argon2 not installed on serverless — new hashes use bcrypt

pwd_ctx = CryptContext(
    schemes=_schemes,
    deprecated=_deprecated,
)

# Bearer token extractor
bearer_scheme = HTTPBearer()


# ── Password utilities ────────────────────────────────────────

def hash_password(plain: str) -> str:
    """Hash a password using bcrypt."""
    return pwd_ctx.hash(plain)

def verify_password(plain: str, hashed: str) -> bool:
    """Verify a password against its bcrypt hash."""
    return pwd_ctx.verify(plain, hashed)

# ── JWT utilities ─────────────────────────────────────────────

def create_access_token(user_id: str, email: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=EXPIRE_MINUTES)
    payload = {
        "sub":   user_id,
        "email": email,
        "exp":   expire,
    }
    return pyjwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def create_password_reset_token(email: str, user_id: str) -> str:
    """Create a password reset token valid for 5 minutes."""
    expire = datetime.now(timezone.utc) + timedelta(minutes=5)
    payload = {
        "sub":      user_id,
        "email":    email,
        "type":     "password_reset",
        "exp":      expire,
    }
    return pyjwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str) -> dict:
    try:
        payload = pyjwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except pyjwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token. Please log in again.",
        )


def decode_password_reset_token(token: str) -> dict:
    """Decode and validate a password reset token."""
    try:
        payload = pyjwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("type") != "password_reset":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid token type.",
            )
        return payload
    except pyjwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token.",
        )


# ── FastAPI dependency ────────────────────────────────────────

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> dict:
    """
    FastAPI dependency — extracts and validates the JWT from the
    Authorization: Bearer <token> header.
    Returns the token payload dict: {"sub": user_id, "email": email}
    """
    return decode_token(credentials.credentials)
