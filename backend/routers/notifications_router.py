"""
routers/notifications_router.py
Notification and Email Digest endpoints: /api/notifications/*
"""
import os
import re
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timedelta
from auth import get_current_user
from database import query, query_one, execute
from email_service import send_weekly_digest_email

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])
UUID_REGEX = re.compile(r'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$', re.IGNORECASE)


# ── Types ──────────────────────────────────────────────────────

class NotificationResponse(BaseModel):
    id: str
    user_id: str
    type: str
    title: str
    message: str
    read: bool
    created_at: str
    habit_id: Optional[str] = None


class DigestSettingsBody(BaseModel):
    enabled: bool
    frequency: str = Field(..., pattern=r'^(weekly|daily)$')
    day_of_week: Optional[int] = Field(default=None, ge=0, le=6)
    time: Optional[str] = Field(default=None, pattern=r'^\d{2}:\d{2}$')


# ── GET /api/notifications ────────────────────────────────────

@router.get("")
async def get_notifications(current_user: dict = Depends(get_current_user)) -> List[NotificationResponse]:
    """Returns all notifications for the authenticated user."""
    rows = query('''
        SELECT "NotificationID", "UserID", "Type", "Title", "Message", "IsRead", "HabitID", "CreatedAt"
        FROM "Notifications" WHERE "UserID" = %s ORDER BY "CreatedAt" DESC LIMIT 200
    ''', [current_user["sub"]])

    return [
        NotificationResponse(
            id=str(row["NotificationID"]),
            user_id=str(row["UserID"]),
            type=row["Type"],
            title=row["Title"],
            message=row["Message"],
            read=bool(row["IsRead"]),
            created_at=row["CreatedAt"].isoformat() if hasattr(row["CreatedAt"], 'isoformat') else str(row["CreatedAt"]),
            habit_id=str(row["HabitID"]) if row.get("HabitID") else None,
        )
        for row in rows
    ]


# ── GET /api/notifications/unread ──────────────────────────────

@router.get("/unread")
async def get_unread_notifications(current_user: dict = Depends(get_current_user)) -> List[NotificationResponse]:
    """Returns only unread notifications."""
    rows = query('''
        SELECT "NotificationID", "UserID", "Type", "Title", "Message", "IsRead", "HabitID", "CreatedAt"
        FROM "Notifications" WHERE "UserID" = %s AND "IsRead" = FALSE ORDER BY "CreatedAt" DESC
    ''', [current_user["sub"]])

    return [
        NotificationResponse(
            id=str(row["NotificationID"]),
            user_id=str(row["UserID"]),
            type=row["Type"],
            title=row["Title"],
            message=row["Message"],
            read=bool(row["IsRead"]),
            created_at=row["CreatedAt"].isoformat() if hasattr(row["CreatedAt"], 'isoformat') else str(row["CreatedAt"]),
            habit_id=str(row["HabitID"]) if row.get("HabitID") else None,
        )
        for row in rows
    ]


# ── POST /api/notifications/{id}/read ──────────────────────────

@router.post("/{notification_id}/read")
async def mark_as_read(notification_id: str, current_user: dict = Depends(get_current_user)):
    """Marks a specific notification as read."""
    if not UUID_REGEX.match(notification_id):
        raise HTTPException(status_code=400, detail="Invalid notification ID format")
    existing = query_one('''
        SELECT "NotificationID" FROM "Notifications"
        WHERE "NotificationID" = %s AND "UserID" = %s
    ''', [notification_id, current_user["sub"]])

    if not existing:
        raise HTTPException(status_code=404, detail="Notification not found or permission denied")

    execute('UPDATE "Notifications" SET "IsRead" = TRUE WHERE "NotificationID" = %s', [notification_id])
    return {"success": True}


# ── POST /api/notifications/read-all ───────────────────────────

@router.post("/read-all")
async def mark_all_as_read(current_user: dict = Depends(get_current_user)):
    """Marks all notifications as read."""
    execute('UPDATE "Notifications" SET "IsRead" = TRUE WHERE "UserID" = %s AND "IsRead" = FALSE',
            [current_user["sub"]])
    return {"success": True}


# ── DELETE /api/notifications ─────────────────────────────

@router.delete("")
async def delete_all_notifications(current_user: dict = Depends(get_current_user)):
    """Deletes all notifications for the authenticated user."""
    execute('DELETE FROM "Notifications" WHERE "UserID" = %s', [current_user["sub"]])
    return {"success": True}


# ── DELETE /api/notifications/{id} ─────────────────────────────

@router.delete("/{notification_id}")
async def delete_notification(notification_id: str, current_user: dict = Depends(get_current_user)):
    """Deletes a specific notification."""
    if not UUID_REGEX.match(notification_id):
        raise HTTPException(status_code=400, detail="Invalid notification ID format")
    existing = query_one('''
        SELECT "NotificationID" FROM "Notifications"
        WHERE "NotificationID" = %s AND "UserID" = %s
    ''', [notification_id, current_user["sub"]])

    if not existing:
        raise HTTPException(status_code=404, detail="Notification not found or permission denied")

    execute('DELETE FROM "Notifications" WHERE "NotificationID" = %s', [notification_id])
    return {"success": True}


# ── DIGEST SETTINGS ────────────────────────────────────────────

@router.get("/settings")
async def get_digest_settings(current_user: dict = Depends(get_current_user)):
    """Returns digest settings for the authenticated user."""
    result = query_one('''
        SELECT "Enabled", "Frequency", "DayOfWeek", "Time"
        FROM "DigestSettings" WHERE "UserID" = %s
    ''', [current_user["sub"]])

    if not result:
        return {
            "enabled": True,
            "frequency": "weekly",
            "day_of_week": 0,
            "time": "09:00"
        }

    return {
        "enabled": bool(result.get("Enabled", True)),
        "frequency": result.get("Frequency", "weekly"),
        "day_of_week": result.get("DayOfWeek"),
        "time": result.get("Time"),
    }


@router.post("/settings")
async def update_digest_settings(settings: DigestSettingsBody, current_user: dict = Depends(get_current_user)):
    """Updates digest settings for the authenticated user."""
    existing = query_one('SELECT "UserID" FROM "DigestSettings" WHERE "UserID" = %s', [current_user["sub"]])

    if existing:
        execute('''
            UPDATE "DigestSettings" SET "Enabled" = %s, "Frequency" = %s,
                "DayOfWeek" = %s, "Time" = %s, "UpdatedAt" = NOW()
            WHERE "UserID" = %s
        ''', [settings.enabled, settings.frequency, settings.day_of_week, settings.time, current_user["sub"]])
    else:
        execute('''
            INSERT INTO "DigestSettings" ("UserID", "Enabled", "Frequency", "DayOfWeek", "Time")
            VALUES (%s, %s, %s, %s, %s)
        ''', [current_user["sub"], settings.enabled, settings.frequency, settings.day_of_week, settings.time])

    return {"success": True, "settings": settings}


@router.post("/send-test-digest")
async def send_test_digest(current_user: dict = Depends(get_current_user)):
    """Sends a test digest email."""
    try:
        user_row = query_one('''
            SELECT "Name", "Email" FROM "Users" WHERE "UserID" = %s
        ''', [current_user["sub"]])
        if not user_row:
            raise HTTPException(status_code=404, detail="User not found")

        habits = query('''
            SELECT h."Name",
                COALESCE(
                    (SELECT string_agg(TO_CHAR(c."CompletionDate", 'YYYY-MM-DD'), ',')
                     FROM "HabitCompletions" c WHERE c."HabitID" = h."HabitID"), ''
                ) AS "CompletedDates"
            FROM "Habits" h WHERE h."UserID" = %s AND h."IsActive" = TRUE
        ''', [current_user["sub"]])

        seven_days_ago = (datetime.now() - timedelta(days=7)).date()
        completed_this_week = 0
        if habits:
            for habit in habits:
                dates_str = habit.get('CompletedDates', '')
                if dates_str:
                    for d_str in dates_str.split(','):
                        try:
                            d_date = datetime.strptime(d_str.strip(), '%Y-%m-%d').date()
                            if d_date >= seven_days_ago:
                                completed_this_week += 1
                        except ValueError:
                            pass

        total_habits = len(habits) if habits else 0
        total_possible = total_habits * 7 if total_habits > 0 else 1
        completion_rate = int((completed_this_week / total_possible) * 100) if total_possible > 0 else 0

        app_url = os.getenv("FRONTEND_URL", "https://task-habit-tracker-three.vercel.app")
        success = send_weekly_digest_email(
            user_email=user_row["Email"],
            user_name=user_row["Name"],
            stats={
                'total_habits': total_habits,
                'completed_this_week': completed_this_week,
                'total_possible': total_possible,
                'completion_rate': completion_rate,
                'top_habits': [{'name': h.get('Name', 'Habit'), 'streak': 0} for h in (habits[:3] if habits else [])]
            },
            app_base_url=app_url
        )

        if success:
            return {"success": True, "message": "Test digest email sent"}
        else:
            raise HTTPException(status_code=500, detail="Failed to send email")

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Legacy digest routes (backward compatibility) ─────────────

@router.get("/digest/settings")
async def get_digest_settings_legacy(current_user: dict = Depends(get_current_user)):
    """Legacy route for digest settings."""
    row = query_one('SELECT "Enabled", "Frequency", "DayOfWeek", "Time" FROM "DigestSettings" WHERE "UserID" = %s',
                     [current_user["sub"]])
    if not row:
        return {"enabled": True, "frequency": "weekly", "day_of_week": 0, "time": "09:00"}
    return {
        "enabled": bool(row["Enabled"]),
        "frequency": row["Frequency"],
        "day_of_week": row.get("DayOfWeek"),
        "time": row.get("Time"),
    }


@router.put("/digest/settings")
async def update_digest_settings_legacy(body: DigestSettingsBody, current_user: dict = Depends(get_current_user)):
    """Legacy route for updating digest settings."""
    existing = query_one('SELECT "UserID" FROM "DigestSettings" WHERE "UserID" = %s', [current_user["sub"]])
    if existing:
        execute('''
            UPDATE "DigestSettings" SET "Enabled" = %s, "Frequency" = %s,
                "DayOfWeek" = %s, "Time" = %s, "UpdatedAt" = NOW()
            WHERE "UserID" = %s
        ''', [body.enabled, body.frequency, body.day_of_week, body.time, current_user["sub"]])
    else:
        execute('''
            INSERT INTO "DigestSettings" ("UserID", "Enabled", "Frequency", "DayOfWeek", "Time")
            VALUES (%s, %s, %s, %s, %s)
        ''', [current_user["sub"], body.enabled, body.frequency, body.day_of_week, body.time])

    return {"enabled": body.enabled, "frequency": body.frequency, "day_of_week": body.day_of_week, "time": body.time}


@router.post("/digest/test")
async def send_test_digest_legacy(current_user: dict = Depends(get_current_user)):
    """Legacy route for test digest."""
    return await send_test_digest(current_user)


@router.get("/digest/history")
async def get_digest_history(current_user: dict = Depends(get_current_user)):
    """Returns the history of sent digest emails."""
    rows = query('''
        SELECT "DigestID", "Subject", "CompletedCount", "PendingCount", "SentAt"
        FROM "DigestEmails" WHERE "UserID" = %s ORDER BY "SentAt" DESC
    ''', [current_user["sub"]])

    return [
        {
            "id": str(row["DigestID"]),
            "sent_at": row["SentAt"].isoformat() if hasattr(row["SentAt"], 'isoformat') else str(row["SentAt"]),
            "subject": row["Subject"],
            "completed_count": row.get("CompletedCount", 0),
            "pending_count": row.get("PendingCount", 0),
        }
        for row in rows
    ]