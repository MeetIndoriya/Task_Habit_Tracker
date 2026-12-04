"""
services/digest_service.py
Background task for scheduled email digests (PostgreSQL version).
"""
import asyncio
import logging
from datetime import datetime, timedelta
from database import query, query_one, execute
from email_service import send_weekly_digest_email

logger = logging.getLogger("habitry.digest")
_db_error_logged = False


async def send_scheduled_digests():
    """Background task to check and send scheduled email digests. Runs every minute."""
    global _db_error_logged
    while True:
        try:
            now = datetime.now()
            current_time = now.strftime("%H:%M")
            python_day = now.weekday()
            current_day = (python_day + 1) % 7  # 0 = Sunday

            settings = query(
                'SELECT "UserID", "Frequency", "DayOfWeek", "Time" FROM "DigestSettings" WHERE "Enabled" = TRUE'
            )
            _db_error_logged = False

            for setting in settings:
                user_id = setting["UserID"]
                freq = setting["Frequency"]
                scheduled_day = setting["DayOfWeek"]
                scheduled_time = setting["Time"].strip() if setting["Time"] else None

                if not scheduled_time:
                    continue

                should_send = False
                if freq == "daily" and current_time >= scheduled_time:
                    # Check if already sent today (since midnight)
                    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
                    recent = query_one('''
                        SELECT "SentAt" FROM "DigestEmails"
                        WHERE "UserID" = %s AND "SentAt" >= %s
                        LIMIT 1
                    ''', [user_id, today_start])
                    if not recent:
                        should_send = True
                elif freq == "weekly" and current_day == scheduled_day and current_time >= scheduled_time:
                    # Check if already sent in the last 6 days
                    six_days_ago = now - timedelta(days=6)
                    recent = query_one('''
                        SELECT "SentAt" FROM "DigestEmails"
                        WHERE "UserID" = %s AND "SentAt" >= %s
                        LIMIT 1
                    ''', [user_id, six_days_ago])
                    if not recent:
                        should_send = True

                if should_send:
                    # Final safety check to prevent double-sends within a short window
                    recent_safety = query_one('''
                        SELECT "SentAt" FROM "DigestEmails"
                        WHERE "UserID" = %s AND "SentAt" > NOW() - INTERVAL '5 minutes'
                        LIMIT 1
                    ''', [user_id])
                    if not recent_safety:
                        await process_user_digest(user_id)

        except Exception as e:
            if not _db_error_logged:
                logger.warning(f"Error in digest scheduler: {e}")
                _db_error_logged = True

        await asyncio.sleep(60)


async def process_user_digest(user_id):
    """Computes stats and sends the digest email for a specific user."""
    try:
        user_row = query_one(
            'SELECT "Name", "Email" FROM "Users" WHERE "UserID" = %s AND "IsActive" = TRUE',
            [user_id]
        )
        if not user_row:
            return

        habits = query('''
            SELECT h."Name",
                COALESCE(
                    (SELECT string_agg(TO_CHAR(c."CompletionDate", 'YYYY-MM-DD'), ',')
                     FROM "HabitCompletions" c WHERE c."HabitID" = h."HabitID"), ''
                ) AS "CompletedDates"
            FROM "Habits" h WHERE h."UserID" = %s AND h."IsActive" = TRUE
        ''', [user_id])

        total_habits = len(habits) if habits else 0
        completed_this_week = 0
        seven_days_ago = (datetime.now() - timedelta(days=7)).date()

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

        total_possible = total_habits * 7 if total_habits > 0 else 1
        completion_rate = int((completed_this_week / total_possible) * 100) if total_possible > 0 else 0

        import os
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
            execute('''
                INSERT INTO "DigestEmails" ("UserID", "Subject", "CompletedCount", "PendingCount")
                VALUES (%s, %s, %s, %s)
            ''', [user_id, "Your Habitry Digest", completed_this_week, total_possible - completed_this_week])
            print(f"Successfully sent scheduled digest to {user_row['Email']}")

    except Exception as e:
        print(f"Failed to process digest for user {user_id}: {e}")
