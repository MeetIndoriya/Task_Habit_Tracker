-- ============================================================
--  RHYTHM HABIT TRACKER | PostgreSQL Schema (Supabase)
--  Run this in the Supabase SQL Editor
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
--  TABLE: Users
-- ============================================================
CREATE TABLE IF NOT EXISTS "Users" (
    "UserID"       UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    "Name"         VARCHAR(100)  NOT NULL,
    "Email"        VARCHAR(255)  NOT NULL UNIQUE,
    "PasswordHash" VARCHAR(255)  NOT NULL,
    "Avatar"       TEXT          NULL,
    "Notifications" BOOLEAN      NOT NULL DEFAULT TRUE,
    "WeekStartsOn" SMALLINT      NOT NULL DEFAULT 1,
    "IsActive"     BOOLEAN       NOT NULL DEFAULT TRUE,
    "CreatedAt"    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    "UpdatedAt"    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ============================================================
--  TABLE: Habits
-- ============================================================
CREATE TABLE IF NOT EXISTS "Habits" (
    "HabitID"        UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    "UserID"         UUID          NOT NULL REFERENCES "Users"("UserID") ON DELETE CASCADE,
    "Name"           VARCHAR(200)  NOT NULL,
    "Description"    VARCHAR(500)  NULL,
    "Icon"           VARCHAR(50)   NOT NULL DEFAULT 'Star',
    "Color"          CHAR(7)       NOT NULL DEFAULT '#7c3aed',
    "Category"       VARCHAR(50)   NOT NULL DEFAULT 'Mind',
    "ScheduleType"   VARCHAR(20)   NOT NULL DEFAULT 'daily',
    "ScheduleDays"   VARCHAR(30)   NULL,
    "ReminderEnabled" BOOLEAN      NOT NULL DEFAULT FALSE,
    "ReminderTime"   CHAR(5)       NOT NULL DEFAULT '08:00',
    "IsDefault"      BOOLEAN       NOT NULL DEFAULT FALSE,
    "IsActive"       BOOLEAN       NOT NULL DEFAULT TRUE,
    "CreatedAt"      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    "UpdatedAt"      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "IX_Habits_UserID" ON "Habits"("UserID") WHERE "IsActive" = TRUE;

-- ============================================================
--  TABLE: HabitCompletions
-- ============================================================
CREATE TABLE IF NOT EXISTS "HabitCompletions" (
    "CompletionID"   UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    "HabitID"        UUID          NOT NULL REFERENCES "Habits"("HabitID") ON DELETE CASCADE,
    "UserID"         UUID          NOT NULL REFERENCES "Users"("UserID"),
    "CompletionDate" DATE          NOT NULL,
    "CreatedAt"      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    UNIQUE ("HabitID", "CompletionDate")
);

CREATE INDEX IF NOT EXISTS "IX_HC_HabitID" ON "HabitCompletions"("HabitID");
CREATE INDEX IF NOT EXISTS "IX_HC_UserID"  ON "HabitCompletions"("UserID", "CompletionDate");

-- ============================================================
--  TABLE: UserSessions
-- ============================================================
CREATE TABLE IF NOT EXISTS "UserSessions" (
    "SessionID"  UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    "UserID"     UUID          NOT NULL REFERENCES "Users"("UserID") ON DELETE CASCADE,
    "Token"      VARCHAR(500)  NOT NULL,
    "ExpiresAt"  TIMESTAMPTZ   NOT NULL,
    "CreatedAt"  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ============================================================
--  TABLE: DigestSettings
-- ============================================================
CREATE TABLE IF NOT EXISTS "DigestSettings" (
    "DigestSettingID" UUID       PRIMARY KEY DEFAULT gen_random_uuid(),
    "UserID"          UUID       NOT NULL UNIQUE REFERENCES "Users"("UserID") ON DELETE CASCADE,
    "Enabled"         BOOLEAN    NOT NULL DEFAULT TRUE,
    "Frequency"       VARCHAR(20) NOT NULL DEFAULT 'weekly',
    "DayOfWeek"       SMALLINT   NULL,
    "Time"            CHAR(5)    NULL,
    "CreatedAt"       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "UpdatedAt"       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
--  TABLE: Notifications
-- ============================================================
CREATE TABLE IF NOT EXISTS "Notifications" (
    "NotificationID" UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    "UserID"         UUID         NOT NULL REFERENCES "Users"("UserID") ON DELETE CASCADE,
    "Type"           VARCHAR(50)  NOT NULL,
    "Title"          VARCHAR(200) NOT NULL,
    "Message"        VARCHAR(500) NOT NULL,
    "IsRead"         BOOLEAN      NOT NULL DEFAULT FALSE,
    "HabitID"        UUID         NULL REFERENCES "Habits"("HabitID") ON DELETE SET NULL,
    "CreatedAt"      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "IX_Notif_UserID"    ON "Notifications"("UserID", "CreatedAt" DESC);
CREATE INDEX IF NOT EXISTS "IX_Notif_Unread"    ON "Notifications"("UserID", "IsRead") WHERE "IsRead" = FALSE;

-- ============================================================
--  TABLE: DigestEmails
-- ============================================================
CREATE TABLE IF NOT EXISTS "DigestEmails" (
    "DigestID"       UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    "UserID"         UUID         NOT NULL REFERENCES "Users"("UserID") ON DELETE CASCADE,
    "Subject"        VARCHAR(200) NOT NULL,
    "CompletedCount" INT          NOT NULL DEFAULT 0,
    "PendingCount"   INT          NOT NULL DEFAULT 0,
    "SentAt"         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "IX_Digest_UserID" ON "DigestEmails"("UserID", "SentAt" DESC);

-- ============================================================
-- Done! All tables created for Rhythm Habit Tracker.
-- ============================================================
