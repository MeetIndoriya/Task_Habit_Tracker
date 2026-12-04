-- Add these indexes to your database for better performance
-- Run these SQL commands in your Supabase or PostgreSQL database

-- User query optimization
CREATE INDEX IF NOT EXISTS idx_users_email_lower ON "Users" (LOWER("Email"));
CREATE INDEX IF NOT EXISTS idx_users_active ON "Users" ("IsActive");
CREATE INDEX IF NOT EXISTS idx_users_email_active ON "Users" (LOWER("Email"), "IsActive");

-- Habit query optimization
CREATE INDEX IF NOT EXISTS idx_habits_user_id ON "Habits" ("UserID");
CREATE INDEX IF NOT EXISTS idx_habits_user_active ON "Habits" ("UserID", "IsActive");
CREATE INDEX IF NOT EXISTS idx_habits_schedule_type ON "Habits" ("UserID", "ScheduleType");

-- Completion tracking optimization
CREATE INDEX IF NOT EXISTS idx_completions_user_habit ON "HabitCompletions" ("UserID", "HabitID");
CREATE INDEX IF NOT EXISTS idx_completions_date ON "HabitCompletions" ("CompletionDate");
CREATE INDEX IF NOT EXISTS idx_completions_user_date ON "HabitCompletions" ("UserID", "CompletionDate");

-- Notification optimization
CREATE INDEX IF NOT EXISTS idx_notifications_user ON "Notifications" ("UserID");
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON "Notifications" ("UserID", "IsRead");

-- Digest tracking
CREATE INDEX IF NOT EXISTS idx_digests_user_sent ON "DigestEmails" ("UserID", "SentAt");

-- Query statistics
ANALYZE "Users";
ANALYZE "Habits";
ANALYZE "HabitCompletions";
ANALYZE "Notifications";
