"""
auth.py
JWT creation / verification and password hashing utilities.
"""
import os
from datetime import datetime, timedelta, timezone
from typing import Optional
import bcrypt
import jwt as pyjwt
from fastapi import HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

SECRET_KEY = os.getenv("JWT_SECRET")
if not SECRET_KEY:
    if os.getenv("VERCEL"):
        raise RuntimeError("JWT_SECRET environment variable is required in production")
    SECRET_KEY = "this_is_rhythm_dev_secret_key"
elif len(SECRET_KEY) < 32:
    import warnings
    warnings.warn("JWT_SECRET is shorter than 32 characters. Use a longer, random secret for production.", stacklevel=2)
ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", "10080"))  # 7 days
JWT_ISSUER = "habitry-api"
JWT_AUDIENCE = "habitry-app"

# Password hashing with bcrypt directly (avoids passlib/bcrypt>=4.1 __about__ incompatibility)
# Argon2 listed as fallback to verify passwords hashed before migration
_argon2_ctx = None
try:
    import argon2  # noqa: F401
    from passlib.context import CryptContext
    _argon2_ctx = CryptContext(schemes=["argon2"], deprecated="auto")
except ImportError:
    pass  # argon2 not installed on serverless — new hashes use bcrypt

# Bearer token extractor
bearer_scheme = HTTPBearer()


# ── Password utilities ────────────────────────────────────────

def hash_password(plain: str) -> str:
    """Hash a password using bcrypt (max 72 bytes)."""
    plain_bytes = plain.encode("utf-8")
    if len(plain_bytes) > 72:
        raise ValueError("Password must be at most 72 bytes long.")
    return bcrypt.hashpw(plain_bytes, bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    """Verify a password against its bcrypt (or legacy argon2) hash."""
    if not plain or not hashed:
        return False
    try:
        if hashed.startswith(("$2a$", "$2b$", "$2y$")):
            plain_bytes = plain.encode("utf-8")
            if len(plain_bytes) > 72:
                return False
            return bcrypt.checkpw(plain_bytes, hashed.encode("utf-8"))
        if hashed.startswith("$argon2") and _argon2_ctx is not None:
            return _argon2_ctx.verify(plain, hashed)
        return False
    except (ValueError, TypeError):
        return False

def validate_password_strength(password: str) -> str | None:
    """Returns an error message if the password is weak, None if strong."""
    if len(password) < 8:
        return "Password must be at least 8 characters long."
    if len(password.encode("utf-8")) > 72:
        return "Password must be at most 72 bytes long."
    if not any(c.isupper() for c in password):
        return "Password must contain at least one uppercase letter."
    if not any(c.islower() for c in password):
        return "Password must contain at least one lowercase letter."
    if not any(c.isdigit() for c in password):
        return "Password must contain at least one digit."
    return None

# ── JWT utilities ─────────────────────────────────────────────

def create_access_token(user_id: str, email: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=EXPIRE_MINUTES)
    payload = {
        "sub":   user_id,
        "email": email,
        "exp":   expire,
        "iss":   JWT_ISSUER,
        "aud":   JWT_AUDIENCE,
        "iat":   datetime.now(timezone.utc),
    }
    return pyjwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def create_password_reset_token(email: str, user_id: str, password_hash_prefix: str = "") -> str:
    """Create a single-use password reset token valid for 10 minutes."""
    expire = datetime.now(timezone.utc) + timedelta(minutes=10)
    payload = {
        "sub":      user_id,
        "email":    email,
        "type":     "password_reset",
        "pwh":      password_hash_prefix,
        "exp":      expire,
        "iss":      JWT_ISSUER,
        "aud":      JWT_AUDIENCE,
        "iat":      datetime.now(timezone.utc),
    }
    return pyjwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str) -> dict:
    try:
        # Try strict verification first (new tokens with iss/aud)
        payload = pyjwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM], issuer=JWT_ISSUER, audience=JWT_AUDIENCE)
        return payload
    except (pyjwt.InvalidIssuerError, pyjwt.InvalidAudienceError, pyjwt.MissingRequiredClaimError):
        # Fall back to permissive decode for legacy tokens without iss/aud
        try:
            payload = pyjwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM], options={"verify_aud": False})
            return payload
        except pyjwt.PyJWTError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token. Please log in again.",
            )
    except pyjwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token. Please log in again.",
        )


def decode_password_reset_token(token: str) -> dict:
    """Decode and validate a password reset token."""
    try:
        # Try strict verification first
        payload = pyjwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM], issuer=JWT_ISSUER, audience=JWT_AUDIENCE)
    except (pyjwt.InvalidIssuerError, pyjwt.InvalidAudienceError, pyjwt.MissingRequiredClaimError):
        # Fall back for legacy tokens
        try:
            payload = pyjwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM], options={"verify_aud": False})
        except pyjwt.PyJWTError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired reset token.",
            )
    except pyjwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token.",
        )
    if payload.get("type") != "password_reset":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid token type.",
        )
    return payload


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
