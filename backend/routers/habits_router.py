"""
routers/habits_router.py
CRUD endpoints for habits: /api/habits/*
"""
import json
import re
from datetime import datetime, timedelta
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from typing import Optional
from auth import get_current_user
from database import query, query_one, execute, query_with_cache
from cache_service import cache_invalidate
from schedule_utils import parse_schedule_days, is_date_scheduled

# UUID format regex for path parameter validation
UUID_REGEX = re.compile(r'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$', re.IGNORECASE)
DATE_REGEX = re.compile(r'^\d{4}-\d{2}-\d{2}$')
COLOR_HEX_REGEX = re.compile(r'^#[0-9a-fA-F]{6}$')

router = APIRouter(prefix="/api/habits", tags=["Habits"])


# ── Helper: get habits query ─────────────────────────────────

HABITS_SELECT_SQL = '''
    SELECT
        h."HabitID", h."Name", h."Description", h."Icon", h."Color",
        h."Category", h."ScheduleType", h."ScheduleDays",
        h."ReminderEnabled", h."ReminderTime", h."IsDefault", h."CreatedAt",
        COALESCE(string_agg(TO_CHAR(c."CompletionDate", 'YYYY-MM-DD'), ',' ORDER BY c."CompletionDate"), '') AS "CompletedDates"
    FROM "Habits" h
    LEFT JOIN "HabitCompletions" c ON h."HabitID" = c."HabitID" AND c."CompletionDate" >= CURRENT_DATE - 365
    WHERE h."UserID" = %s AND h."IsActive" = TRUE
    GROUP BY h."HabitID"
    ORDER BY h."CreatedAt" DESC
'''


def _parse_habit(row: dict) -> dict:
    """Convert a DB habit row to the format the frontend expects."""
    schedule_days = parse_schedule_days(row.get("ScheduleDays")) if row.get("ScheduleDays") else None

    completed_dates = []
    if row.get("CompletedDates"):
        completed_dates = [d.strip() for d in row["CompletedDates"].split(",") if d.strip()]

    schedule = {"type": row["ScheduleType"]}
    if schedule_days:
        schedule["days"] = schedule_days

    return {
        "id":             str(row["HabitID"]),
        "name":           row["Name"],
        "description":    row.get("Description") or "",
        "icon":           row["Icon"],
        "color":          row["Color"].strip(),
        "category":       row["Category"],
        "schedule":       schedule,
        "reminder":       {
            "enabled": bool(row["ReminderEnabled"]),
            "time":    row["ReminderTime"].strip() if row["ReminderTime"] else "08:00",
        },
        "streak":         0,
        "longestStreak":  0,
        "completedDates": completed_dates,
        "createdAt":      str(row["CreatedAt"])[:10],
        "isDefault":      bool(row.get("IsDefault", False)),
    }


# ── GET /api/habits  ──────────────────────────────────────────

@router.get("")
async def get_habits(current_user: dict = Depends(get_current_user)):
    """Returns all active habits for the authenticated user."""
    rows = query_with_cache(HABITS_SELECT_SQL, [current_user["sub"]], cache_ttl=300)
    return [_parse_habit(r) for r in rows]


# ── POST /api/habits  ─────────────────────────────────────────

class CreateHabitBody(BaseModel):
    name:             str   = Field(..., min_length=1, max_length=200)
    description:      str   = Field(default="", max_length=1000)
    icon:             str   = Field(default="Star", max_length=50)
    color:            str   = Field(default="#7c3aed", max_length=7)
    category:         str   = Field(default="Mind", max_length=50)
    schedule_type:    str   = Field(default="daily", pattern=r'^(daily|weekly|custom)$')
    schedule_days:    Optional[list[int]] = None
    reminder_enabled: bool  = False
    reminder_time:    str   = Field(default="08:00", pattern=r'^\d{2}:\d{2}$')

    @field_validator('color')
    @classmethod
    def validate_color(cls, v: str) -> str:
        if not COLOR_HEX_REGEX.match(v):
            raise ValueError('Color must be a valid hex color code (e.g. #7c3aed)')
        return v

@router.post("", status_code=201)
async def create_habit(
    body: CreateHabitBody,
    current_user: dict = Depends(get_current_user),
):
    """Creates a new habit for the authenticated user."""
    # Always save schedule_days: all 7 days for daily, or selected days for weekly
    if body.schedule_type == 'daily':
        schedule_days_json = json.dumps([0, 1, 2, 3, 4, 5, 6])
    else:
        schedule_days_json = json.dumps(body.schedule_days or [])
    
    # Only set reminder_time if reminder is enabled
    reminder_time = body.reminder_time[:5] if body.reminder_enabled else None
    new_habit_id = str(uuid4())

    execute('''
        INSERT INTO "Habits" ("HabitID", "UserID", "Name", "Description", "Icon", "Color",
            "Category", "ScheduleType", "ScheduleDays", "ReminderEnabled", "ReminderTime")
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
    ''', [
        new_habit_id, current_user["sub"], body.name, body.description,
        body.icon, body.color[:7], body.category, body.schedule_type,
        schedule_days_json, body.reminder_enabled, reminder_time,
    ])

    # Fetch the created habit
    habit_row = query_one('''
        SELECT h."HabitID", h."Name", h."Description", h."Icon", h."Color",
            h."Category", h."ScheduleType", h."ScheduleDays",
            h."ReminderEnabled", h."ReminderTime", h."IsDefault", h."CreatedAt",
            '' AS "CompletedDates"
        FROM "Habits" h WHERE h."HabitID" = %s
    ''', [new_habit_id])

    if not habit_row:
        raise HTTPException(status_code=500, detail="Habit created but could not retrieve it")

    cache_invalidate(current_user["sub"])
    return _parse_habit(habit_row)


# ── PUT /api/habits/{habit_id} ────────────────────────────────

class UpdateHabitBody(BaseModel):
    name:             Optional[str]       = Field(default=None, min_length=1, max_length=200)
    description:      Optional[str]       = Field(default=None, max_length=1000)
    icon:             Optional[str]       = Field(default=None, max_length=50)
    color:            Optional[str]       = Field(default=None, max_length=7)
    category:         Optional[str]       = Field(default=None, max_length=50)
    schedule_type:    Optional[str]       = Field(default=None, pattern=r'^(daily|weekly|custom)$')
    schedule_days:    Optional[list[int]] = None
    reminder_enabled: Optional[bool]      = None
    reminder_time:    Optional[str]       = Field(default=None, pattern=r'^\d{2}:\d{2}$')

    @field_validator('color')
    @classmethod
    def validate_color(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and not COLOR_HEX_REGEX.match(v):
            raise ValueError('Color must be a valid hex color code (e.g. #7c3aed)')
        return v

@router.put("/{habit_id}")
async def update_habit(
    habit_id: str,
    body: UpdateHabitBody,
    current_user: dict = Depends(get_current_user),
):
    """Updates an existing habit. Only the owner can update."""
    if not UUID_REGEX.match(habit_id):
        raise HTTPException(status_code=400, detail="Invalid habit ID format")

    # Check ownership
    existing = query_one('''
        SELECT "HabitID", "ReminderEnabled" FROM "Habits"
        WHERE "HabitID" = %s AND "UserID" = %s AND "IsActive" = TRUE
    ''', [habit_id, current_user["sub"]])

    if not existing:
        raise HTTPException(status_code=404, detail="Habit not found or access denied")

    # Build dynamic UPDATE
    sets = []
    params = []
    if body.name is not None:
        sets.append('"Name" = %s'); params.append(body.name)
    if body.description is not None:
        sets.append('"Description" = %s'); params.append(body.description)
    if body.icon is not None:
        sets.append('"Icon" = %s'); params.append(body.icon)
    if body.color is not None:
        sets.append('"Color" = %s'); params.append(body.color[:7])
    if body.category is not None:
        sets.append('"Category" = %s'); params.append(body.category)
    if body.schedule_type is not None:
        sets.append('"ScheduleType" = %s'); params.append(body.schedule_type)
        sets.append('"ScheduleDays" = %s')
        # Always save schedule_days: all 7 days for daily, or selected days for weekly
        if body.schedule_type == 'daily':
            schedule_days_json = json.dumps([0, 1, 2, 3, 4, 5, 6])
        else:
            schedule_days_json = json.dumps(body.schedule_days or [])
        params.append(schedule_days_json)
    elif body.schedule_days is not None:
        sets.append('"ScheduleDays" = %s')
        params.append(json.dumps(body.schedule_days))

    effective_reminder_enabled = (
        body.reminder_enabled
        if body.reminder_enabled is not None
        else bool(existing.get("ReminderEnabled"))
    )
    if body.reminder_enabled is not None:
        sets.append('"ReminderEnabled" = %s'); params.append(body.reminder_enabled)
        if not body.reminder_enabled:
            sets.append('"ReminderTime" = %s'); params.append(None)

    if body.reminder_time is not None and effective_reminder_enabled:
        sets.append('"ReminderTime" = %s')
        params.append(body.reminder_time[:5])

    if sets:
        sets.append('"UpdatedAt" = NOW()')
        params.extend([habit_id, current_user["sub"]])
        execute(f'''
            UPDATE "Habits" SET {", ".join(sets)}
            WHERE "HabitID" = %s AND "UserID" = %s
        ''', params)
        cache_invalidate(current_user["sub"])

    # Fetch updated habit
    habit_row = query_one(f'''
        SELECT h."HabitID", h."Name", h."Description", h."Icon", h."Color",
            h."Category", h."ScheduleType", h."ScheduleDays",
            h."ReminderEnabled", h."ReminderTime", h."IsDefault", h."CreatedAt",
            COALESCE(
                (SELECT string_agg(TO_CHAR(c."CompletionDate", 'YYYY-MM-DD'), ',' ORDER BY c."CompletionDate")
                 FROM "HabitCompletions" c WHERE c."HabitID" = h."HabitID"), ''
            ) AS "CompletedDates"
        FROM "Habits" h WHERE h."HabitID" = %s
    ''', [habit_id])

    if habit_row:
        return _parse_habit(habit_row)
    return {"success": True}


# ── DELETE /api/habits/{habit_id} ────────────────────────────

@router.delete("/{habit_id}")
async def delete_habit(
    habit_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Soft-deletes a habit (marks IsActive=FALSE)."""
    if not UUID_REGEX.match(habit_id):
        raise HTTPException(status_code=400, detail="Invalid habit ID format")

    existing = query_one('''
        SELECT "HabitID" FROM "Habits"
        WHERE "HabitID" = %s AND "UserID" = %s AND "IsActive" = TRUE
    ''', [habit_id, current_user["sub"]])

    if not existing:
        raise HTTPException(status_code=404, detail="Habit not found or access denied")

    execute('''
        UPDATE "Habits" SET "IsActive" = FALSE, "UpdatedAt" = NOW()
        WHERE "HabitID" = %s AND "UserID" = %s
    ''', [habit_id, current_user["sub"]])

    cache_invalidate(current_user["sub"])
    return {"success": True}


# ── POST /api/habits/{habit_id}/toggle ───────────────────────

class ToggleBody(BaseModel):
    date: str = Field(..., pattern=r'^\d{4}-\d{2}-\d{2}$')  # YYYY-MM-DD

@router.post("/{habit_id}/toggle")
async def toggle_completion(
    habit_id: str,
    body: ToggleBody,
    current_user: dict = Depends(get_current_user),
):
    """Toggles a habit completion for a given date."""
    # Validate habit_id is a UUID and date is a valid calendar date
    if not UUID_REGEX.match(habit_id):
        raise HTTPException(status_code=400, detail="Invalid habit ID format")
    try:
        current_date = datetime.strptime(body.date, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid calendar date")
    # Verify ownership
    existing = query_one('''
        SELECT "HabitID" FROM "Habits"
        WHERE "HabitID" = %s AND "UserID" = %s AND "IsActive" = TRUE
    ''', [habit_id, current_user["sub"]])

    if not existing:
        raise HTTPException(status_code=404, detail="Habit not found or access denied")

    # Check if already completed
    completion = query_one('''
        SELECT "CompletionID" FROM "HabitCompletions"
        WHERE "HabitID" = %s AND "CompletionDate" = %s
    ''', [habit_id, body.date])

    if completion:
        # Remove completion
        execute('DELETE FROM "HabitCompletions" WHERE "HabitID" = %s AND "CompletionDate" = %s',
                [habit_id, body.date])
        is_completed = False
    else:
        # Add completion
        execute('''
            INSERT INTO "HabitCompletions" ("HabitID", "UserID", "CompletionDate")
            VALUES (%s, %s, %s)
        ''', [habit_id, current_user["sub"], body.date])
        is_completed = True

    cache_invalidate(current_user["sub"])

    # If completed, create notifications
    if is_completed:
        try:
            habit_rows = query(HABITS_SELECT_SQL, [current_user["sub"]])
            habit_data = next((h for h in habit_rows if str(h["HabitID"]) == habit_id), None)

            if habit_data:
                habit_name = habit_data.get("Name", "Habit")
                completed_dates = []
                if habit_data.get("CompletedDates"):
                    completed_dates = [d.strip() for d in habit_data["CompletedDates"].split(",") if d.strip()]

                # Streak calculation
                schedule_type = habit_data.get("ScheduleType", "daily")
                schedule_days = parse_schedule_days(habit_data.get("ScheduleDays"))

                completed_dates_set = set(completed_dates)

                streak = 0
                if body.date in completed_dates_set:
                    streak = 1
                    check_date = current_date - timedelta(days=1)
                    while True:
                        if is_date_scheduled(check_date, schedule_type, schedule_days):
                            if check_date.strftime("%Y-%m-%d") in completed_dates_set:
                                streak += 1
                            else:
                                break
                        check_date = check_date - timedelta(days=1)
                        if (current_date - check_date).days > 365: break

                # Create completion notification (check duplicates)
                today_iso = datetime.now().date().isoformat()
                dup = query_one('''
                    SELECT "NotificationID" FROM "Notifications"
                    WHERE "UserID" = %s AND "HabitID" = %s AND "Type" = 'habit_completed'
                      AND "CreatedAt"::DATE = %s
                    LIMIT 1
                ''', [current_user['sub'], habit_id, today_iso])

                if not dup:
                    execute('''
                        INSERT INTO "Notifications" ("UserID", "Type", "Title", "Message", "HabitID")
                        VALUES (%s, %s, %s, %s, %s)
                    ''', [
                        current_user["sub"], "habit_completed",
                        f"🎉 {habit_name} Completed!",
                        f"Great job! You completed {habit_name} today. Current streak: {streak} days!",
                        habit_id,
                    ])

                # Milestone check
                milestones = [7, 14, 21, 30, 60, 90, 100, 365]
                if streak in milestones:
                    emoji_map = {7: "🔥", 14: "🌟", 21: "⭐", 30: "🏆", 60: "👑", 90: "💪", 100: "🎯", 365: "🚀"}
                    emoji = emoji_map.get(streak, "✨")
                    dup2 = query_one('''
                        SELECT "NotificationID" FROM "Notifications"
                        WHERE "UserID" = %s AND "HabitID" = %s AND "Type" = 'milestone'
                          AND "Message" LIKE %s
                        LIMIT 1
                    ''', [current_user['sub'], habit_id, f"%{streak}-Day Streak%"])
                    if not dup2:
                        execute('''
                            INSERT INTO "Notifications" ("UserID", "Type", "Title", "Message", "HabitID")
                            VALUES (%s, %s, %s, %s, %s)
                        ''', [
                            current_user["sub"], "milestone",
                            f"{emoji} {streak}-Day Streak Milestone!",
                            f"Incredible! You've maintained a {streak}-day streak on {habit_name}. Keep it up!",
                            habit_id,
                        ])
        except Exception as e:
            print(f"Error creating notification: {e}")

    return {
        "success":     True,
        "is_completed": is_completed,
        "date":        body.date,
    }
