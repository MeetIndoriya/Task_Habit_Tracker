"""
reminder_service.py
Background task for habit reminders and streak-loss detection (PostgreSQL version).
"""
import asyncio
from datetime import datetime, timedelta
from database import query, query_one, execute
from typing import Optional


async def check_and_create_reminders():
    """Background task to check habits and create reminder notifications."""
    while True:
        try:
            await process_daily_reminders()
        except Exception as e:
            print(f"Error in reminder checker: {e}")
        await asyncio.sleep(300)


async def process_daily_reminders():
    """Checks all users' habits and creates reminder/streak-loss notifications."""
    try:
        users = query('SELECT "UserID", "Email", "Name", "Notifications" FROM "Users" WHERE "IsActive" = TRUE')
        if not users:
            return

        today = datetime.now().date()
        yesterday = today - timedelta(days=1)

        for user in users:
            user_id = user["UserID"]
            user_name = user["Name"]
            user_notifications_enabled = bool(user["Notifications"])

            habits = query('''
                SELECT h."HabitID", h."Name", h."ScheduleType", h."ScheduleDays",
                    h."ReminderEnabled", h."ReminderTime",
                    COALESCE(
                        (SELECT string_agg(TO_CHAR(c."CompletionDate", 'YYYY-MM-DD'), ',')
                         FROM "HabitCompletions" c WHERE c."HabitID" = h."HabitID"), ''
                    ) AS "CompletedDates"
                FROM "Habits" h WHERE h."UserID" = %s AND h."IsActive" = TRUE
            ''', [user_id])

            if not habits:
                continue

            for habit in habits:
                habit_id = habit.get("HabitID")
                habit_name = habit.get("Name", "Habit")
                schedule_type = habit.get("ScheduleType", "daily")
                schedule_days_str = habit.get("ScheduleDays", "")

                schedule_days = []
                if schedule_days_str and schedule_type == "weekly":
                    try:
                        schedule_days = [int(d) for d in str(schedule_days_str).split(",") if d.strip()]
                    except:
                        pass

                def is_scheduled(check_date):
                    if schedule_type == "daily":
                        return True
                    if schedule_type == "weekly":
                        js_day = (check_date.weekday() + 1) % 7
                        return js_day in schedule_days
                    return True

                completed_dates_str = habit.get("CompletedDates", "")
                completed_today = False
                completed_yesterday = False

                if completed_dates_str:
                    dates = [d.strip() for d in completed_dates_str.split(",") if d.strip()]
                    for d_str in dates:
                        try:
                            d_date = datetime.strptime(d_str, "%Y-%m-%d").date()
                            if d_date == today:
                                completed_today = True
                            if d_date == yesterday:
                                completed_yesterday = True
                        except ValueError:
                            pass

                # 1. Streak loss detection
                if user_notifications_enabled and is_scheduled(yesterday) and not completed_yesterday:
                    was_on_streak = False
                    if completed_dates_str:
                        sorted_dates = sorted(
                            [datetime.strptime(d.strip(), "%Y-%m-%d").date()
                             for d in completed_dates_str.split(",") if d.strip()],
                            reverse=True
                        )
                        last_completion = next((d for d in sorted_dates if d < yesterday), None)
                        if last_completion:
                            prev_scheduled = yesterday - timedelta(days=1)
                            while prev_scheduled >= last_completion:
                                if is_scheduled(prev_scheduled):
                                    if prev_scheduled == last_completion:
                                        was_on_streak = True
                                        break
                                    else:
                                        break
                                prev_scheduled -= timedelta(days=1)

                    if was_on_streak:
                        create_streak_lost_notification(user_id, habit_id, habit_name, 1)

                # 2. Daily reminder
                if user_notifications_enabled and not completed_today and habit.get("ReminderEnabled"):
                    reminder_time_str = habit.get("ReminderTime", "08:00")
                    try:
                        reminder_time = str(reminder_time_str)[:5]
                        current_time = datetime.now().strftime("%H:%M")
                        if current_time >= reminder_time:
                            create_reminder_notification(user_id, habit_id, habit_name, user_name)
                    except Exception as e:
                        print(f"Error checking reminder time for habit {habit_id}: {e}")

    except Exception as e:
        print(f"Error processing daily reminders: {e}")


def create_reminder_notification(user_id, habit_id, habit_name, user_name) -> bool:
    """Creates a reminder notification for an incomplete habit."""
    try:
        today = datetime.now().date().isoformat()
        existing = query_one('''
            SELECT "NotificationID" FROM "Notifications"
            WHERE "UserID" = %s AND "HabitID" = %s AND "Type" = 'habit_reminder'
              AND "CreatedAt"::DATE = %s
            LIMIT 1
        ''', [user_id, habit_id, today])
        if existing:
            return False

        title = f"Time for '{habit_name}'!"
        message = f"Hi {user_name}, don't forget to complete {habit_name} today. Keep your streak going! 🔥"

        execute('''
            INSERT INTO "Notifications" ("UserID", "Type", "Title", "Message", "HabitID")
            VALUES (%s, 'habit_reminder', %s, %s, %s)
        ''', [user_id, title, message, habit_id])
        return True
    except Exception as e:
        print(f"Error creating reminder notification: {e}")
        return False


def create_habit_missed_notification(user_id, habit_id, habit_name) -> bool:
    """Creates a 'missed habit' notification."""
    try:
        today = datetime.now().date().isoformat()
        existing = query_one('''
            SELECT "NotificationID" FROM "Notifications"
            WHERE "UserID" = %s AND "HabitID" = %s AND "Type" = 'habit_missed'
              AND "CreatedAt"::DATE = %s
            LIMIT 1
        ''', [user_id, habit_id, today])
        if existing:
            return False

        execute('''
            INSERT INTO "Notifications" ("UserID", "Type", "Title", "Message", "HabitID")
            VALUES (%s, 'habit_missed', %s, %s, %s)
        ''', [user_id, f"Missed '{habit_name}' today",
              f"You didn't complete {habit_name} today. But tomorrow is a new opportunity! 💪", habit_id])
        return True
    except Exception as e:
        print(f"Error creating missed habit notification: {e}")
        return False


def create_milestone_notification(user_id, habit_id, milestone_days) -> bool:
    """Creates a milestone notification."""
    try:
        existing = query_one('''
            SELECT "NotificationID" FROM "Notifications"
            WHERE "UserID" = %s AND "HabitID" = %s AND "Type" = 'milestone'
              AND "Message" LIKE %s
            LIMIT 1
        ''', [user_id, habit_id, f"%{milestone_days}%"])
        if existing:
            return False

        execute('''
            INSERT INTO "Notifications" ("UserID", "Type", "Title", "Message", "HabitID")
            VALUES (%s, 'milestone', %s, %s, %s)
        ''', [user_id, f"🎉 {milestone_days}-Day Streak!",
              f"Amazing! You've completed this habit {milestone_days} days in a row. Keep it up!", habit_id])
        return True
    except Exception as e:
        print(f"Error creating milestone notification: {e}")
        return False


def create_streak_lost_notification(user_id, habit_id, habit_name, streak_lost) -> bool:
    """Creates a streak-lost notification."""
    try:
        today = datetime.now().date().isoformat()
        existing = query_one('''
            SELECT "NotificationID" FROM "Notifications"
            WHERE "UserID" = %s AND "HabitID" = %s AND "Type" = 'streak_lost'
              AND "CreatedAt"::DATE = %s
            LIMIT 1
        ''', [user_id, habit_id, today])
        if existing:
            return False

        execute('''
            INSERT INTO "Notifications" ("UserID", "Type", "Title", "Message", "HabitID")
            VALUES (%s, 'streak_lost', %s, %s, %s)
        ''', [user_id, f"Streak Lost for '{habit_name}'",
              f"Your streak for {habit_name} has ended. Start a new one today! 🚀", habit_id])
        return True
    except Exception as e:
        print(f"Error creating streak lost notification: {e}")
        return False
