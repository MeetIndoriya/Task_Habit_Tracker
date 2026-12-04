"""
routers/auth_router.py
Handles /api/auth/register, /api/auth/login, and password reset endpoints.
"""
import os
import asyncio
from uuid import uuid4
from datetime import datetime, timedelta
from urllib.parse import quote_plus
from fastapi import APIRouter, HTTPException, status, Depends
from pydantic import BaseModel, EmailStr, Field
from database import query, query_one, execute, execute_returning
from auth import hash_password, verify_password, create_access_token, create_password_reset_token, decode_password_reset_token, get_current_user, validate_password_strength
from email_service import send_password_reset_email
from cache_service import cache_invalidate
import re
import html

router = APIRouter(prefix="/api/auth", tags=["Auth"])


# ── Request / Response models ─────────────────────────────────

class RegisterRequest(BaseModel):
    name:     str       = Field(..., min_length=1, max_length=100)
    email:    EmailStr
    password: str       = Field(..., min_length=8, max_length=128)

class LoginRequest(BaseModel):
    email:    EmailStr
    password: str       = Field(..., min_length=1)

class RequestPasswordResetRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token:    str       = Field(..., min_length=1)
    password: str       = Field(..., min_length=8, max_length=128)

class AuthResponse(BaseModel):
    token:      str
    user_id:    str
    name:       str
    email:      str
    avatar:     str | None
    notifications:  bool
    week_starts_on: int
    is_first_login: bool = False


# ── Helper: seed default habits ───────────────────────────────

def _seed_default_habits(user_id: str):
    """Insert 5 starter habits for a newly registered user."""
    defaults = [
        ('Morning Meditation', 'Start the day with 10 minutes of mindfulness meditation', 'Brain', '#7c3aed', 'Mind', 'daily', '[0,1,2,3,4,5,6]', True, '07:00'),
        ('Daily Exercise', 'At least 30 minutes of physical activity', 'Dumbbell', '#ef4444', 'Health', 'weekly', '[1,2,3,4,5]', True, '06:30'),
        ('Read 30 Minutes', 'Read something inspiring or educational every day', 'BookOpen', '#3b82f6', 'Mind', 'daily', '[0,1,2,3,4,5,6]', False, '21:00'),
        ('Drink 8 Glasses of Water', 'Stay hydrated throughout the day', 'Droplets', '#06b6d4', 'Health', 'daily', '[0,1,2,3,4,5,6]', True, '08:00'),
        ('Evening Journal', "Reflect and write about the day's highlights", 'Pencil', '#10b981', 'Mind', 'daily', '[0,1,2,3,4,5,6]', True, '21:30'),
    ]
    for name, desc, icon, color, cat, stype, sdays, rem_en, rem_time in defaults:
        execute('''
            INSERT INTO "Habits" ("UserID", "Name", "Description", "Icon", "Color",
                "Category", "ScheduleType", "ScheduleDays", "ReminderEnabled", "ReminderTime", "IsDefault")
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, TRUE)
        ''', [user_id, name, desc, icon, color, cat, stype, sdays, rem_en, rem_time])


# ── Register ──────────────────────────────────────────────────

@router.post("/register", response_model=AuthResponse, status_code=201)
async def register(body: RegisterRequest):
    """Register a new user."""
    email_lower = body.email.lower()

    # Validate password strength
    pw_error = validate_password_strength(body.password)
    if pw_error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=pw_error,
        )

    # Sanitize user name to prevent XSS via stored name
    sanitized_name = html.escape(body.name.strip())
    if not sanitized_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Name cannot be empty.",
        )

    # Check for duplicate email
    existing = query_one('SELECT "UserID" FROM "Users" WHERE LOWER("Email") = LOWER(%s)', [email_lower])
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists. Please sign in.",
        )

    pw_hash = hash_password(body.password)
    avatar = (
        f"https://ui-avatars.com/api/?name={quote_plus(body.name.strip())}"
        "&background=7c3aed&color=fff&size=128"
    )
    new_user_id = str(uuid4())

    execute('''
        INSERT INTO "Users" ("UserID", "Name", "Email", "PasswordHash", "Avatar")
        VALUES (%s, %s, %s, %s, %s)
    ''', [new_user_id, sanitized_name, email_lower, pw_hash, avatar])

    # Seed default habits
    _seed_default_habits(new_user_id)

    # Fetch created user
    user = query_one('''
        SELECT "UserID", "Name", "Email", "Avatar", "Notifications", "WeekStartsOn"
        FROM "Users" WHERE "UserID" = %s
    ''', [new_user_id])

    if not user:
        raise HTTPException(status_code=500, detail="Could not retrieve user after registration")

    token = create_access_token(str(user["UserID"]), email_lower)

    return AuthResponse(
        token           = token,
        user_id         = str(user["UserID"]),
        name            = user["Name"],
        email           = user["Email"],
        avatar          = user["Avatar"],
        notifications   = bool(user["Notifications"]),
        week_starts_on  = int(user["WeekStartsOn"]),
        is_first_login  = True,
    )


# Global dict for tracking failed logins (resets on server restart)
FAILED_LOGINS = {}

# ── Login ─────────────────────────────────────────────────────

@router.post("/login", response_model=AuthResponse)
async def login(body: LoginRequest):
    """Login with email + password."""
    email = body.email.lower()

    # Check lockout
    if email in FAILED_LOGINS:
        lockout_info = FAILED_LOGINS[email]
        if lockout_info["count"] >= 5:
            if datetime.now() < lockout_info["lockout_until"]:
                wait_min = int((lockout_info["lockout_until"] - datetime.now()).total_seconds() / 60) + 1
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Too many failed attempts. Please try again in {wait_min} minutes."
                )
            else:
                FAILED_LOGINS[email] = {"count": 0, "lockout_until": None}

    row = query_one('''
        SELECT "UserID", "Name", "Email", "PasswordHash", "Avatar", "Notifications", "WeekStartsOn"
        FROM "Users"
        WHERE LOWER("Email") = LOWER(%s) AND "IsActive" = TRUE
    ''', [email])

    if not row:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No account found with this email. Please sign up first.",
        )

    # Verify password
    if not verify_password(body.password, row["PasswordHash"]):
        if email not in FAILED_LOGINS:
            FAILED_LOGINS[email] = {"count": 0, "lockout_until": None}
        FAILED_LOGINS[email]["count"] += 1

        if FAILED_LOGINS[email]["count"] >= 5:
            FAILED_LOGINS[email]["lockout_until"] = datetime.now() + timedelta(minutes=15)
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Too many failed attempts. Your account is locked for 15 minutes."
            )

        remaining = 5 - FAILED_LOGINS[email]["count"]
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Incorrect password. {remaining} attempts remaining before lockout."
        )

    # Success - reset count
    if email in FAILED_LOGINS:
        FAILED_LOGINS[email] = {"count": 0, "lockout_until": None}

    token = create_access_token(str(row["UserID"]), email)

    return AuthResponse(
        token           = token,
        user_id         = str(row["UserID"]),
        name            = row["Name"],
        email           = row["Email"],
        avatar          = row.get("Avatar"),
        notifications   = bool(row["Notifications"]),
        week_starts_on  = int(row["WeekStartsOn"]),
        is_first_login  = False,
    )


# ── Request Password Reset ─────────────────────────────────────

@router.post("/request-password-reset")
async def request_password_reset(body: RequestPasswordResetRequest):
    """Request a password reset token via email."""
    email_lower = body.email.lower()

    row = query_one('''
        SELECT "UserID", "Name", "Email", "PasswordHash"
        FROM "Users"
        WHERE LOWER("Email") = LOWER(%s) AND "IsActive" = TRUE
    ''', [email_lower])

    if row:
        pw_prefix = (row.get("PasswordHash") or "")[:12]
        reset_token = create_password_reset_token(email_lower, str(row["UserID"]), pw_prefix)

        try:
            email_sent = send_password_reset_email(
                user_email=body.email,
                user_name=row["Name"],
                reset_token=reset_token,
                app_base_url=os.getenv("FRONTEND_URL", "https://task-habit-tracker-three.vercel.app")
            )
            if not email_sent:
                print(f"Warning: Failed to send password reset email to {body.email}")
        except Exception as e:
            print(f"Error sending password reset email: {str(e)}")

    return {
        "success": True,
        "message": "If an account with this email exists, a password reset link has been sent. Check your inbox (and spam folder).",
    }


# ── Reset Password ──────────────────────────────────────────────

@router.post("/reset-password")
async def reset_password(body: ResetPasswordRequest):
    """Reset user password with a valid reset token."""
    try:
        payload = decode_password_reset_token(body.token)
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset link. Please request a new one."
        )

    user_id = payload.get("sub")
    email = payload.get("email")

    if not user_id or not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid token. Please request a new password reset."
        )

    pw_error = validate_password_strength(body.password)
    if pw_error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=pw_error
        )

    # Check user exists and reset token hasn't already been consumed
    existing = query_one(
        'SELECT "UserID", "PasswordHash" FROM "Users" WHERE "UserID" = %s AND "IsActive" = TRUE',
        [user_id]
    )
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User account not found."
        )
    token_pwh = payload.get("pwh")
    if token_pwh is not None and token_pwh != (existing.get("PasswordHash") or "")[:12]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This reset link has already been used. Please request a new one."
        )

    pw_hash = hash_password(body.password)
    execute(
        'UPDATE "Users" SET "PasswordHash" = %s, "UpdatedAt" = NOW() WHERE "UserID" = %s',
        [pw_hash, user_id]
    )
    
    # Invalidate cache after password change
    cache_invalidate("user")
    
    return {
        "success": True,
        "message": "Password reset successful! Redirecting to login...",
        "redirect": "/login"  # Add explicit redirect
    }

@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    """Returns the currently authenticated user's profile."""
    row = query_one('''
        SELECT "UserID", "Name", "Email", "Avatar", "Notifications", "WeekStartsOn"
        FROM "Users" WHERE "UserID" = %s AND "IsActive" = TRUE
    ''', [current_user["sub"]])

    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "id":            str(row["UserID"]),
        "name":          row["Name"],
        "email":         row["Email"],
        "avatar":        row["Avatar"],
        "notifications": bool(row["Notifications"]),
        "weekStartsOn":  int(row["WeekStartsOn"]),
    }
