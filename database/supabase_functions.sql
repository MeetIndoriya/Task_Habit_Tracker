-- Supabase (PostgreSQL) Schema and Functions for Rhythm Habit Tracker
-- This file contains all the logic formerly in SQL Server stored procedures

-- ── 1. TABLES ──────────────────────────────────────────────────

-- Users Table
CREATE TABLE IF NOT EXISTS "Users" (
    "UserID" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "Name" VARCHAR(200) NOT NULL,
    "Email" VARCHAR(255) UNIQUE NOT NULL,
    "PasswordHash" TEXT NOT NULL,
    "Avatar" TEXT,
    "Notifications" BOOLEAN DEFAULT TRUE,
    "WeekStartsOn" INTEGER DEFAULT 0, -- 0 for Sunday, 1 for Monday
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "CreatedAt" TIMESTAMPTZ DEFAULT NOW(),
    "UpdatedAt" TIMESTAMPTZ DEFAULT NOW()
);

-- Habits Table
CREATE TABLE IF NOT EXISTS "Habits" (
    "HabitID"        UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    "UserID"         UUID          NOT NULL REFERENCES "Users"("UserID") ON DELETE CASCADE,
    "Name"           VARCHAR(200)  NOT NULL,
    "Description"    VARCHAR(500)  NULL,
    "Icon"           VARCHAR(50)   NOT NULL DEFAULT 'Star',
    "Color"          CHAR(7)       NOT NULL DEFAULT '#7c3aed',
    "Category"       VARCHAR(50)   NOT NULL DEFAULT 'Mind',
    "ScheduleType"   VARCHAR(20)   NOT NULL DEFAULT 'daily',
    "ScheduleDays"   VARCHAR(30)   NOT NULL DEFAULT '[0,1,2,3,4,5,6]', -- Default to all days for daily
    "ReminderEnabled" BOOLEAN      NOT NULL DEFAULT FALSE,
    "ReminderTime"   CHAR(5)       NULL, -- Only set when reminder is enabled
    "IsDefault"      BOOLEAN       NOT NULL DEFAULT FALSE,
    "IsActive"       BOOLEAN       NOT NULL DEFAULT TRUE,
    "CreatedAt"      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    "UpdatedAt"      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Habit Completions Table
CREATE TABLE IF NOT EXISTS "HabitCompletions" (
    "CompletionID" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "HabitID" UUID REFERENCES "Habits"("HabitID") ON DELETE CASCADE,
    "UserID" UUID REFERENCES "Users"("UserID") ON DELETE CASCADE,
    "CompletionDate" DATE NOT NULL,
    "CreatedAt" TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE("HabitID", "CompletionDate")
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS "Notifications" (
    "NotificationID" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "UserID" UUID REFERENCES "Users"("UserID") ON DELETE CASCADE,
    "Type" VARCHAR(50) NOT NULL, -- 'habit_completed', 'milestone', 'system', 'streak_alert'
    "Title" VARCHAR(200) NOT NULL,
    "Message" TEXT NOT NULL,
    "IsRead" BOOLEAN DEFAULT FALSE,
    "HabitID" UUID REFERENCES "Habits"("HabitID") ON DELETE SET NULL,
    "CreatedAt" TIMESTAMPTZ DEFAULT NOW()
);

-- Digest Settings Table
CREATE TABLE IF NOT EXISTS "DigestSettings" (
    "UserID" UUID PRIMARY KEY REFERENCES "Users"("UserID") ON DELETE CASCADE,
    "Enabled" BOOLEAN DEFAULT TRUE,
    "Frequency" VARCHAR(20) DEFAULT 'weekly', -- 'daily', 'weekly'
    "DayOfWeek" INTEGER DEFAULT 0,
    "Time" VARCHAR(5) DEFAULT '09:00',
    "CreatedAt" TIMESTAMPTZ DEFAULT NOW(),
    "UpdatedAt" TIMESTAMPTZ DEFAULT NOW()
);

-- Digest History Table
CREATE TABLE IF NOT EXISTS "DigestEmails" (
    "DigestID" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "UserID" UUID REFERENCES "Users"("UserID") ON DELETE CASCADE,
    "Subject" VARCHAR(255) NOT NULL,
    "CompletedCount" INTEGER DEFAULT 0,
    "PendingCount" INTEGER DEFAULT 0,
    "SentAt" TIMESTAMPTZ DEFAULT NOW()
);

-- ── 2. FUNCTIONS (STORED PROCEDURES) ───────────────────────────

-- Auth: Register User
CREATE OR REPLACE FUNCTION sp_RegisterUser(
    p_name VARCHAR,
    p_email VARCHAR,
    p_password_hash TEXT
) RETURNS TABLE (
    "UserID" UUID,
    "Name" VARCHAR,
    "Email" VARCHAR,
    "CreatedAt" TIMESTAMPTZ
) AS $$
BEGIN
    RETURN QUERY
    INSERT INTO "Users" ("Name", "Email", "PasswordHash")
    VALUES (p_name, p_email, p_password_hash)
    RETURNING "Users"."UserID", "Users"."Name", "Users"."Email", "Users"."CreatedAt";
END;
$$ LANGUAGE plpgsql;

-- Auth: Login User
CREATE OR REPLACE FUNCTION sp_LoginUser(p_email VARCHAR)
RETURNS TABLE (
    "UserID" UUID,
    "Name" VARCHAR,
    "Email" VARCHAR,
    "PasswordHash" TEXT,
    "Avatar" TEXT,
    "Notifications" BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT u."UserID", u."Name", u."Email", u."PasswordHash", u."Avatar", u."Notifications"
    FROM "Users" u
    WHERE u."Email" = p_email;
END;
$$ LANGUAGE plpgsql;

-- Profile: Get User Profile
CREATE OR REPLACE FUNCTION sp_GetUserProfile(p_user_id UUID)
RETURNS TABLE (
    "UserID" UUID,
    "Name" VARCHAR,
    "Email" VARCHAR,
    "Avatar" TEXT,
    "Notifications" BOOLEAN,
    "WeekStartsOn" INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT u."UserID", u."Name", u."Email", u."Avatar", u."Notifications", u."WeekStartsOn"
    FROM "Users" u
    WHERE u."UserID" = p_user_id;
END;
$$ LANGUAGE plpgsql;

-- Profile: Update User Profile
CREATE OR REPLACE FUNCTION sp_UpdateUserProfile(
    p_user_id UUID,
    p_name VARCHAR DEFAULT NULL,
    p_avatar TEXT DEFAULT NULL,
    p_notifications BOOLEAN DEFAULT NULL,
    p_week_starts_on INTEGER DEFAULT NULL
) RETURNS VOID AS $$
BEGIN
    UPDATE "Users"
    SET "Name" = COALESCE(p_name, "Name"),
        "Avatar" = COALESCE(p_avatar, "Avatar"),
        "Notifications" = COALESCE(p_notifications, "Notifications"),
        "WeekStartsOn" = COALESCE(p_week_starts_on, "WeekStartsOn"),
        "UpdatedAt" = NOW()
    WHERE "UserID" = p_user_id;
END;
$$ LANGUAGE plpgsql;

-- Habits: Create Habit
CREATE OR REPLACE FUNCTION sp_CreateHabit(
    p_user_id UUID,
    p_name VARCHAR,
    p_description VARCHAR,
    p_icon VARCHAR,
    p_color VARCHAR,
    p_category VARCHAR,
    p_schedule_type VARCHAR,
    p_schedule_days VARCHAR,
    p_reminder_enabled BOOLEAN,
    p_reminder_time VARCHAR
) RETURNS UUID AS $$
DECLARE
    v_habit_id UUID;
    v_schedule_days VARCHAR;
BEGIN
    -- Ensure ScheduleDays is the full week for daily habits
    IF p_schedule_type = 'daily' THEN
        v_schedule_days := '[0,1,2,3,4,5,6]';
    ELSE
        v_schedule_days := COALESCE(p_schedule_days, '[0,1,2,3,4,5,6]');
    END IF;

    INSERT INTO "Habits" (
        "UserID", "Name", "Description", "Icon", "Color", 
        "Category", "ScheduleType", "ScheduleDays", "ReminderEnabled", "ReminderTime"
    )
    VALUES (
        p_user_id, p_name, p_description, p_icon, p_color, 
        p_category, p_schedule_type, v_schedule_days, p_reminder_enabled, p_reminder_time
    )
    RETURNING "HabitID" INTO v_habit_id;
    
    RETURN v_habit_id;
END;
$$ LANGUAGE plpgsql;

-- Habits: Update Habit
CREATE OR REPLACE FUNCTION sp_UpdateHabit(
    p_habit_id UUID,
    p_user_id UUID,
    p_name VARCHAR DEFAULT NULL,
    p_description VARCHAR DEFAULT NULL,
    p_icon VARCHAR DEFAULT NULL,
    p_color VARCHAR DEFAULT NULL,
    p_category VARCHAR DEFAULT NULL,
    p_schedule_type VARCHAR DEFAULT NULL,
    p_schedule_days VARCHAR DEFAULT NULL,
    p_reminder_enabled BOOLEAN DEFAULT NULL,
    p_reminder_time VARCHAR DEFAULT NULL
) RETURNS VOID AS $$
DECLARE
    v_new_schedule_type VARCHAR;
    v_new_schedule_days VARCHAR;
BEGIN
    -- Determine the effective schedule type
    SELECT COALESCE(p_schedule_type, "ScheduleType") INTO v_new_schedule_type
    FROM "Habits" WHERE "HabitID" = p_habit_id;

    -- Ensure ScheduleDays is handled correctly
    IF v_new_schedule_type = 'daily' THEN
        v_new_schedule_days := '[0,1,2,3,4,5,6]';
    ELSE
        v_new_schedule_days := COALESCE(p_schedule_days, (SELECT "ScheduleDays" FROM "Habits" WHERE "HabitID" = p_habit_id));
    END IF;

    UPDATE "Habits"
    SET "Name" = COALESCE(p_name, "Name"),
        "Description" = COALESCE(p_description, "Description"),
        "Icon" = COALESCE(p_icon, "Icon"),
        "Color" = COALESCE(p_color, "Color"),
        "Category" = COALESCE(p_category, "Category"),
        "ScheduleType" = v_new_schedule_type,
        "ScheduleDays" = v_new_schedule_days,
        "ReminderEnabled" = COALESCE(p_reminder_enabled, "ReminderEnabled"),
        "ReminderTime" = COALESCE(p_reminder_time, "ReminderTime"),
        "UpdatedAt" = NOW()
    WHERE "HabitID" = p_habit_id AND "UserID" = p_user_id;
END;
$$ LANGUAGE plpgsql;

-- Habits: Delete Habit (Soft Delete)
CREATE OR REPLACE FUNCTION sp_DeleteHabit(p_habit_id UUID, p_user_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE "Habits"
    SET "IsActive" = FALSE,
        "UpdatedAt" = NOW()
    WHERE "HabitID" = p_habit_id AND "UserID" = p_user_id;
END;
$$ LANGUAGE plpgsql;

-- Habits: Get User Habits
CREATE OR REPLACE FUNCTION sp_GetUserHabits(p_user_id UUID)
RETURNS TABLE (
    "HabitID" UUID,
    "Name" VARCHAR,
    "Description" VARCHAR,
    "Icon" VARCHAR,
    "Color" CHAR(7),
    "Category" VARCHAR,
    "ScheduleType" VARCHAR,
    "ScheduleDays" VARCHAR,
    "ReminderEnabled" BOOLEAN,
    "ReminderTime" CHAR(5),
    "IsDefault" BOOLEAN,
    "CreatedAt" TIMESTAMPTZ,
    "CompletedDates" TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        h."HabitID", h."Name", h."Description", h."Icon", h."Color", 
        h."Category", h."ScheduleType", h."ScheduleDays", 
        h."ReminderEnabled", h."ReminderTime", h."IsDefault", h."CreatedAt",
        COALESCE(
            (SELECT string_agg(TO_CHAR(c."CompletionDate", 'YYYY-MM-DD'), ',' ORDER BY c."CompletionDate")
             FROM "HabitCompletions" c
             WHERE c."HabitID" = h."HabitID"),
            ''
        ) AS "CompletedDates"
    FROM "Habits" h
    WHERE h."UserID" = p_user_id AND h."IsActive" = TRUE
    ORDER BY h."CreatedAt" DESC;
END;
$$ LANGUAGE plpgsql;

-- Habits: Toggle Habit Completion
CREATE OR REPLACE FUNCTION sp_ToggleHabitCompletion(
    p_habit_id UUID,
    p_user_id UUID,
    p_date DATE
) RETURNS BOOLEAN AS $$
DECLARE
    v_completion_id UUID;
BEGIN
    SELECT "CompletionID" INTO v_completion_id
    FROM "HabitCompletions"
    WHERE "HabitID" = p_habit_id AND "CompletionDate" = p_date;

    IF v_completion_id IS NOT NULL THEN
        DELETE FROM "HabitCompletions" WHERE "CompletionID" = v_completion_id;
        RETURN FALSE; -- Not completed
    ELSE
        INSERT INTO "HabitCompletions" ("HabitID", "UserID", "CompletionDate")
        VALUES (p_habit_id, p_user_id, p_date);
        RETURN TRUE; -- Now completed
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Notifications: Get Notifications
CREATE OR REPLACE FUNCTION sp_GetNotifications(p_user_id UUID)
RETURNS TABLE (
    "NotificationID" UUID,
    "Type" VARCHAR,
    "Title" VARCHAR,
    "Message" TEXT,
    "IsRead" BOOLEAN,
    "HabitID" UUID,
    "CreatedAt" TIMESTAMPTZ
) AS $$
BEGIN
    RETURN QUERY
    SELECT "NotificationID", "Type", "Title", "Message", "IsRead", "HabitID", "CreatedAt"
    FROM "Notifications"
    WHERE "UserID" = p_user_id
    ORDER BY "CreatedAt" DESC;
END;
$$ LANGUAGE plpgsql;

-- Notifications: Mark as Read
CREATE OR REPLACE FUNCTION sp_MarkNotificationAsRead(p_notification_id UUID, p_user_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE "Notifications"
    SET "IsRead" = TRUE
    WHERE "NotificationID" = p_notification_id AND "UserID" = p_user_id;
END;
$$ LANGUAGE plpgsql;

-- Notifications: Mark All as Read
CREATE OR REPLACE FUNCTION sp_MarkAllNotificationsAsRead(p_user_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE "Notifications"
    SET "IsRead" = TRUE
    WHERE "UserID" = p_user_id AND "IsRead" = FALSE;
END;
$$ LANGUAGE plpgsql;

-- Notifications: Create Notification
CREATE OR REPLACE FUNCTION sp_CreateNotification(
    p_user_id UUID,
    p_type VARCHAR,
    p_title VARCHAR,
    p_message TEXT,
    p_habit_id UUID DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
    v_id UUID;
BEGIN
    INSERT INTO "Notifications" ("UserID", "Type", "Title", "Message", "HabitID")
    VALUES (p_user_id, p_type, p_title, p_message, p_habit_id)
    RETURNING "NotificationID" INTO v_id;
    RETURN v_id;
END;
$$ LANGUAGE plpgsql;

-- Digest: Get Digest Settings
CREATE OR REPLACE FUNCTION sp_GetDigestSettings(p_user_id UUID)
RETURNS TABLE (
    "Enabled" BOOLEAN,
    "Frequency" VARCHAR,
    "DayOfWeek" INTEGER,
    "Time" VARCHAR
) AS $$
BEGIN
    RETURN QUERY
    SELECT d."Enabled", d."Frequency", d."DayOfWeek", d."Time"
    FROM "DigestSettings" d
    WHERE d."UserID" = p_user_id;
END;
$$ LANGUAGE plpgsql;

-- Digest: Update Digest Settings
CREATE OR REPLACE FUNCTION sp_UpdateDigestSettings(
    p_user_id UUID,
    p_enabled BOOLEAN,
    p_frequency VARCHAR,
    p_day_of_week INTEGER,
    p_time VARCHAR
) RETURNS VOID AS $$
BEGIN
    INSERT INTO "DigestSettings" ("UserID", "Enabled", "Frequency", "DayOfWeek", "Time")
    VALUES (p_user_id, p_enabled, p_frequency, p_day_of_week, p_time)
    ON CONFLICT ("UserID") DO UPDATE
    SET "Enabled" = EXCLUDED."Enabled",
        "Frequency" = EXCLUDED."Frequency",
        "DayOfWeek" = EXCLUDED."DayOfWeek",
        "Time" = EXCLUDED."Time",
        "UpdatedAt" = NOW();
END;
$$ LANGUAGE plpgsql;

-- Stats: Get Dashboard Stats
CREATE OR REPLACE FUNCTION sp_GetDashboardStats(p_user_id UUID)
RETURNS TABLE (
    "TotalHabits" BIGINT,
    "TotalCompletions" BIGINT,
    "ActiveStreak" INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*) FROM "Habits" WHERE "UserID" = p_user_id AND "IsActive" = TRUE) AS "TotalHabits",
        (SELECT COUNT(*) FROM "HabitCompletions" WHERE "UserID" = p_user_id) AS "TotalCompletions",
        (0) AS "ActiveStreak"; -- Placeholder
END;
$$ LANGUAGE plpgsql;

-- System: Seed Default Habits
CREATE OR REPLACE FUNCTION sp_SeedDefaultHabits(p_user_id UUID)
RETURNS VOID AS $$
BEGIN
    INSERT INTO "Habits" ("UserID", "Name", "Description", "Icon", "Color", "Category", "ScheduleType", "ScheduleDays", "IsDefault")
    VALUES 
    (p_user_id, 'Morning Meditation', 'Start your day with 10 mins of mindfulness', 'Brain', '#a855f7', 'Mind', 'daily', '[0,1,2,3,4,5,6]', TRUE),
    (p_user_id, 'Stay Hydrated', 'Drink at least 8 glasses of water', 'Droplets', '#3b82f6', 'Health', 'daily', '[0,1,2,3,4,5,6]', TRUE),
    (p_user_id, 'Read 10 Pages', 'Progress through your favorite book', 'BookOpen', '#06b6d4', 'Learning', 'daily', '[0,1,2,3,4,5,6]', TRUE);
END;
$$ LANGUAGE plpgsql;

-- System: Cleanup Old Notifications
CREATE OR REPLACE FUNCTION sp_CleanupOldNotifications(p_days_to_keep INTEGER DEFAULT 30)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER;
BEGIN
    DELETE FROM "Notifications"
    WHERE "CreatedAt" < NOW() - (p_days_to_keep || ' days')::INTERVAL
    RETURNING COUNT(*) INTO v_count;
    
    RETURN v_count;
END;
$$ LANGUAGE plpgsql;

-- ── 3. MIGRATIONS (Update existing tables) ─────────────────

-- Migration: Update ReminderTime column to allow NULL
-- Run this to update existing Habits table structure
ALTER TABLE "Habits" ALTER COLUMN "ReminderTime" DROP NOT NULL;
ALTER TABLE "Habits" ALTER COLUMN "ReminderTime" DROP DEFAULT;

-- Migration: Ensure ScheduleDays has all days for existing daily habits
-- Fix 1: Update habits with NULL ScheduleDays
UPDATE "Habits" 
SET "ScheduleDays" = '[0,1,2,3,4,5,6]' 
WHERE "ScheduleType" = 'daily' AND "ScheduleDays" IS NULL;

-- Fix 2: Update daily habits that are missing Sunday (day 0), e.g. '[1,2,3,4,5,6]'
-- Ensures ALL daily habits use the full 7-day array '[0,1,2,3,4,5,6]'
UPDATE "Habits"
SET "ScheduleDays" = '[0,1,2,3,4,5,6]'
WHERE "ScheduleType" = 'daily' AND "ScheduleDays" != '[0,1,2,3,4,5,6]';

-- Migration: Clear reminder times for habits with reminder disabled
-- Run this to clean up existing data
UPDATE "Habits" 
SET "ReminderTime" = NULL 
WHERE "ReminderEnabled" = FALSE AND "ReminderTime" IS NOT NULL;

-- Migration: Ensure Users.IsActive exists for soft-delete and auth queries
ALTER TABLE "Users" ADD COLUMN IF NOT EXISTS "IsActive" BOOLEAN NOT NULL DEFAULT TRUE;
