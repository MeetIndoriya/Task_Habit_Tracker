"""
routers/user_router.py
User profile endpoints: /api/user/*
"""
import os
import re
import asyncio
import html
from urllib.parse import urlparse
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
from auth import get_current_user
from database import query, query_one, execute
from email_service import send_weekly_digest_email
from cache_service import cache_invalidate

DATA_IMAGE_REGEX = re.compile(r'^data:image/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$')

router = APIRouter(prefix="/api/user", tags=["User"])


# ── GET /api/user/profile ─────────────────────────────────────

@router.get("/profile")
async def get_profile(current_user: dict = Depends(get_current_user)):
    """Returns the full profile of the authenticated user."""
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


# ── PUT /api/user/profile ─────────────────────────────────────

class UpdateProfileBody(BaseModel):
    name:           Optional[str]  = Field(default=None, max_length=100)
    avatar:         Optional[str]  = Field(default=None, max_length=750000)
    notifications:  Optional[bool] = None
    week_starts_on: Optional[int]  = Field(default=None, ge=0, le=1)

@router.put("/profile")
async def update_profile(
    body: UpdateProfileBody,
    current_user: dict = Depends(get_current_user),
):
    """Updates the authenticated user's profile."""
    sets = []
    params = []
    if body.name is not None:
        sanitized_name = html.escape(body.name.strip())
        if not sanitized_name or len(sanitized_name) < 1:
            raise HTTPException(status_code=400, detail="Name cannot be empty.")
        sets.append('"Name" = %s'); params.append(sanitized_name)
    if body.avatar is not None:
        # Allow http/https URLs, safe raster base64 data URIs, or empty string to clear
        if body.avatar:
            if body.avatar.startswith("data:"):
                if not DATA_IMAGE_REGEX.match(body.avatar):
                    raise HTTPException(status_code=400, detail="Unsupported avatar image format.")
            else:
                parsed = urlparse(body.avatar)
                if parsed.scheme not in ('http', 'https') or not parsed.netloc:
                    raise HTTPException(status_code=400, detail="Invalid avatar URL.")
        sets.append('"Avatar" = %s'); params.append(body.avatar)
    if body.notifications is not None:
        sets.append('"Notifications" = %s'); params.append(body.notifications)
    if body.week_starts_on is not None:
        sets.append('"WeekStartsOn" = %s'); params.append(body.week_starts_on)

    if sets:
        sets.append('"UpdatedAt" = NOW()')
        params.append(current_user["sub"])
        execute(f'''
            UPDATE "Users" SET {", ".join(sets)}
            WHERE "UserID" = %s AND "IsActive" = TRUE
        ''', params)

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


# ── GET /api/user/stats ───────────────────────────────────────

@router.get("/stats")
async def get_stats(current_user: dict = Depends(get_current_user)):
    """Returns dashboard statistics for the authenticated user."""
    row = query_one('''
        SELECT
            (SELECT COUNT(*) FROM "Habits" WHERE "UserID" = %s AND "IsActive" = TRUE) AS "TotalHabits",
            (SELECT COUNT(*) FROM "HabitCompletions" WHERE "UserID" = %s AND "CompletionDate" = CURRENT_DATE) AS "CompletedToday",
            (SELECT COUNT(*) FROM "HabitCompletions" WHERE "UserID" = %s) AS "TotalCompletions",
            (SELECT MAX("CompletionDate") FROM "HabitCompletions" WHERE "UserID" = %s) AS "LastCompletionDate"
    ''', [current_user["sub"]] * 4)

    if not row:
        return {
            "total_habits": 0,
            "completed_today": 0,
            "total_completions": 0,
            "last_completion": None,
        }
    return {
        "total_habits":      row.get("TotalHabits", 0),
        "completed_today":   row.get("CompletedToday", 0),
        "total_completions": row.get("TotalCompletions", 0),
        "last_completion":   str(row["LastCompletionDate"]) if row.get("LastCompletionDate") else None,
    }


# ── DELETE /api/user/account ──────────────────────────────────

@router.delete("/account")
async def delete_account(current_user: dict = Depends(get_current_user)):
    """Soft-deletes the user account and all associated habits."""
    execute('''
        UPDATE "Habits" SET "IsActive" = FALSE, "UpdatedAt" = NOW()
        WHERE "UserID" = %s
    ''', [current_user["sub"]])

    execute('''
        UPDATE "Users" SET "IsActive" = FALSE, "UpdatedAt" = NOW()
        WHERE "UserID" = %s
    ''', [current_user["sub"]])

    cache_invalidate(current_user["sub"])
    return {"success": True, "message": "Account deleted"}

# ── POST /api/user/demo-email ──────────────────────────────────

@router.post("/demo-email")
async def send_demo_email(current_user: dict = Depends(get_current_user)):
    """Sends a test weekly digest email to the user."""
    user_row = query_one('''
        SELECT "Name", "Email" FROM "Users" WHERE "UserID" = %s
    ''', [current_user["sub"]])
    if not user_row:
        raise HTTPException(status_code=404, detail="User not found")

    user_name = user_row["Name"]
    user_email = user_row["Email"]

    habits = query('''
        SELECT "Name" FROM "Habits" WHERE "UserID" = %s AND "IsActive" = TRUE
    ''', [current_user["sub"]])

    stats_row = query_one('''
        SELECT
            (SELECT COUNT(*) FROM "HabitCompletions" WHERE "UserID" = %s AND "CompletionDate" = CURRENT_DATE) AS "CompletedToday"
    ''', [current_user["sub"]])

    stats = {
        'total_habits': len(habits) if habits else 0,
        'completed_this_week': stats_row.get('CompletedToday', 0) if stats_row else 0,
        'total_possible': (len(habits) if habits else 0) * 7,
        'completion_rate': 0,
        'top_habits': [{'name': h.get('Name', 'Habit'), 'streak': 0} for h in (habits[:3] if habits else [])]
    }
    if stats['total_possible'] > 0:
        stats['completion_rate'] = int((stats['completed_this_week'] / stats['total_possible']) * 100)

    try:
        app_url = os.getenv("FRONTEND_URL", "https://task-habit-tracker-three.vercel.app")
        success = send_weekly_digest_email(
            user_email=user_email,
            user_name=user_name,
            stats=stats,
            app_base_url=app_url
        )
        if success:
            return {"success": True, "message": f"Test digest email sent to {user_email}"}
        else:
            raise HTTPException(status_code=500, detail="Failed to send email")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Email sending failed: {str(e)}")
