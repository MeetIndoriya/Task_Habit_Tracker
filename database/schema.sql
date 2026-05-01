-- ============================================================
--  RHYTHM HABIT TRACKER  |  SQL Server Database Schema
--  Run this script in SQL Server Management Studio (SSMS)
--  against a new or existing database named: RhythmDB
-- ============================================================

USE master;
GO

-- Create database if not exists
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'RhythmDB')
BEGIN
    CREATE DATABASE RhythmDB;
END
GO

USE RhythmDB;
GO

-- ============================================================
--  CLEANUP EXISTING TABLES (To prevent schema conflicts)
-- ============================================================
IF OBJECT_ID('dbo.HabitCompletions', 'U') IS NOT NULL DROP TABLE dbo.HabitCompletions;
IF OBJECT_ID('dbo.UserSessions', 'U') IS NOT NULL DROP TABLE dbo.UserSessions;
IF OBJECT_ID('dbo.Habits', 'U') IS NOT NULL DROP TABLE dbo.Habits;
IF OBJECT_ID('dbo.Users', 'U') IS NOT NULL DROP TABLE dbo.Users;
GO

-- ============================================================
--  TABLE: Users
-- ============================================================
CREATE TABLE Users (
    UserID       UNIQUEIDENTIFIER  NOT NULL  DEFAULT NEWID(),
    Name         NVARCHAR(100)     NOT NULL,
    Email        NVARCHAR(255)     NOT NULL,
    PasswordHash NVARCHAR(255)     NOT NULL,
    Avatar       NVARCHAR(MAX)     NULL,
    Notifications BIT              NOT NULL  DEFAULT 1,
    WeekStartsOn  TINYINT          NOT NULL  DEFAULT 1,  -- 0=Sun, 1=Mon
    IsActive     BIT               NOT NULL  DEFAULT 1,
    CreatedAt    DATETIME2         NOT NULL  DEFAULT GETDATE(),
    UpdatedAt    DATETIME2         NOT NULL  DEFAULT GETDATE(),
    CONSTRAINT PK_Users          PRIMARY KEY (UserID),
    CONSTRAINT UQ_Users_Email    UNIQUE      (Email)
);
GO


-- ============================================================
--  TABLE: Habits
-- ============================================================
CREATE TABLE Habits (
    HabitID        UNIQUEIDENTIFIER NOT NULL  DEFAULT NEWID(),
    UserID         UNIQUEIDENTIFIER NOT NULL,
    Name           NVARCHAR(200)    NOT NULL,
    Description    NVARCHAR(500)    NULL,
    Icon           NVARCHAR(50)     NOT NULL  DEFAULT 'Star',
    Color          NCHAR(7)         NOT NULL  DEFAULT '#7c3aed',
    Category       NVARCHAR(50)     NOT NULL  DEFAULT 'Mind',
    ScheduleType   NVARCHAR(20)     NOT NULL  DEFAULT 'daily',   -- 'daily' | 'weekly' | 'custom'
    ScheduleDays   NVARCHAR(30)     NULL,                        -- JSON: "[1,2,3,4,5]"
    ReminderEnabled BIT             NOT NULL  DEFAULT 0,
    ReminderTime   NCHAR(5)         NOT NULL  DEFAULT '08:00',   -- HH:mm
    IsDefault      BIT             NOT NULL  DEFAULT 0,
    IsActive       BIT              NOT NULL  DEFAULT 1,
    CreatedAt      DATETIME2        NOT NULL  DEFAULT GETDATE(),
    UpdatedAt      DATETIME2        NOT NULL  DEFAULT GETDATE(),
    CONSTRAINT PK_Habits   PRIMARY KEY (HabitID),
    CONSTRAINT FK_Habits_Users FOREIGN KEY (UserID)
        REFERENCES Users(UserID) ON DELETE CASCADE
);
GO

CREATE INDEX IX_Habits_UserID ON Habits(UserID) WHERE IsActive = 1;
GO

-- ============================================================
--  TABLE: HabitCompletions
-- ============================================================
CREATE TABLE HabitCompletions (
    CompletionID   UNIQUEIDENTIFIER NOT NULL  DEFAULT NEWID(),
    HabitID        UNIQUEIDENTIFIER NOT NULL,
    UserID         UNIQUEIDENTIFIER NOT NULL,
    CompletionDate DATE             NOT NULL,
    CreatedAt      DATETIME2        NOT NULL  DEFAULT GETDATE(),
    CONSTRAINT PK_HabitCompletions PRIMARY KEY (CompletionID),
    CONSTRAINT UQ_HabitCompletion  UNIQUE (HabitID, CompletionDate),
    CONSTRAINT FK_HabitCompletions_Habits FOREIGN KEY (HabitID)
        REFERENCES Habits(HabitID) ON DELETE CASCADE,
    CONSTRAINT FK_HabitCompletions_Users FOREIGN KEY (UserID)
        REFERENCES Users(UserID)
);
GO

CREATE INDEX IX_HabitCompletions_HabitID ON HabitCompletions(HabitID);
CREATE INDEX IX_HabitCompletions_UserID  ON HabitCompletions(UserID, CompletionDate);
GO

-- ============================================================
--  TABLE: UserSessions  (optional — for token tracking)
-- ============================================================
CREATE TABLE UserSessions (
    SessionID  UNIQUEIDENTIFIER NOT NULL  DEFAULT NEWID(),
    UserID     UNIQUEIDENTIFIER NOT NULL,
    Token      NVARCHAR(500)    NOT NULL,
    ExpiresAt  DATETIME2        NOT NULL,
    CreatedAt  DATETIME2        NOT NULL  DEFAULT GETDATE(),
    CONSTRAINT PK_UserSessions PRIMARY KEY (SessionID),
    CONSTRAINT FK_UserSessions_Users FOREIGN KEY (UserID)
        REFERENCES Users(UserID) ON DELETE CASCADE
);
GO

-- ============================================================
-- ============================================================
--  STORED PROCEDURES
-- ============================================================
-- ============================================================


-- ============================================================
--  sp_RegisterUser
--  Registers a new user. Returns error if email already exists.
-- ============================================================
CREATE OR ALTER PROCEDURE sp_RegisterUser
    @Name         NVARCHAR(100),
    @Email        NVARCHAR(255),
    @PasswordHash NVARCHAR(255),
    @Avatar       NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    -- Validate inputs
    IF @Name IS NULL OR LEN(LTRIM(RTRIM(@Name))) = 0
    BEGIN
        SELECT 0 AS Success, 'Name is required' AS Message, NULL AS UserID;
        RETURN;
    END

    IF @Email IS NULL OR LEN(LTRIM(RTRIM(@Email))) = 0
    BEGIN
        SELECT 0 AS Success, 'Email is required' AS Message, NULL AS UserID;
        RETURN;
    END

    -- Check for duplicate email (case-insensitive)
    IF EXISTS (SELECT 1 FROM Users WHERE LOWER(Email) = LOWER(@Email))
    BEGIN
        SELECT 0 AS Success, 'An account with this email already exists. Please sign in.' AS Message, NULL AS UserID;
        RETURN;
    END

    DECLARE @NewUserID UNIQUEIDENTIFIER = NEWID();
    DECLARE @DefaultAvatar NVARCHAR(MAX);

    SET @DefaultAvatar = ISNULL(@Avatar,
        'https://ui-avatars.com/api/?name=' + REPLACE(@Name, ' ', '+') +
        '&background=7c3aed&color=fff&size=128');

    BEGIN TRANSACTION;
    BEGIN TRY
        INSERT INTO Users (UserID, Name, Email, PasswordHash, Avatar)
        VALUES (@NewUserID, @Name, @Email, @PasswordHash, @DefaultAvatar);

        -- Seed default habits for new user
        EXEC sp_SeedDefaultHabits @UserID = @NewUserID;

        COMMIT TRANSACTION;

        SELECT 1 AS Success, 'Account created successfully' AS Message, @NewUserID AS UserID;

        -- Return user profile
        SELECT
            UserID, Name, Email, Avatar,
            Notifications, WeekStartsOn, CreatedAt
        FROM Users WHERE UserID = @NewUserID;

    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        SELECT 0 AS Success, ERROR_MESSAGE() AS Message, NULL AS UserID;
    END CATCH
END
GO


-- ============================================================
--  sp_LoginUser
--  Returns user data if email exists (password checked in app).
--  Only returns IsActive=1 users.
-- ============================================================
CREATE OR ALTER PROCEDURE sp_LoginUser
    @Email NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM Users WHERE LOWER(Email) = LOWER(@Email) AND IsActive = 1)
    BEGIN
        SELECT 0 AS Success, 'No account found with this email. Please sign up first.' AS Message;
        RETURN;
    END

    SELECT
        1 AS Success,
        'OK' AS Message,
        UserID, Name, Email, PasswordHash, Avatar,
        Notifications, WeekStartsOn
    FROM Users
    WHERE LOWER(Email) = LOWER(@Email) AND IsActive = 1;
END
GO


-- ============================================================
--  sp_GetUserProfile
--  Returns the profile for a given UserID.
-- ============================================================
CREATE OR ALTER PROCEDURE sp_GetUserProfile
    @UserID UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        UserID, Name, Email, Avatar,
        Notifications, WeekStartsOn, CreatedAt
    FROM Users
    WHERE UserID = @UserID AND IsActive = 1;
END
GO


-- ============================================================
--  sp_UpdateUserProfile
--  Updates name, avatar, notifications, weekStartsOn for a user.
-- ============================================================
CREATE OR ALTER PROCEDURE sp_UpdateUserProfile
    @UserID        UNIQUEIDENTIFIER,
    @Name          NVARCHAR(100)  = NULL,
    @Avatar        NVARCHAR(MAX)  = NULL,
    @Notifications BIT            = NULL,
    @WeekStartsOn  TINYINT        = NULL
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE Users SET
        Name          = ISNULL(@Name,          Name),
        Avatar        = ISNULL(@Avatar,        Avatar),
        Notifications = ISNULL(@Notifications, Notifications),
        WeekStartsOn  = ISNULL(@WeekStartsOn,  WeekStartsOn),
        UpdatedAt     = GETDATE()
    WHERE UserID = @UserID AND IsActive = 1;

    SELECT
        UserID, Name, Email, Avatar,
        Notifications, WeekStartsOn
    FROM Users WHERE UserID = @UserID;
END
GO


-- ============================================================
--  sp_UpdateUserPassword
--  Updates password for a user (used in password reset flow).
-- ============================================================
CREATE OR ALTER PROCEDURE sp_UpdateUserPassword
    @UserID        UNIQUEIDENTIFIER,
    @PasswordHash  NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM Users WHERE UserID = @UserID AND IsActive = 1)
    BEGIN
        SELECT 0 AS Success, 'User not found' AS Message;
        RETURN;
    END

    UPDATE Users SET
        PasswordHash = @PasswordHash,
        UpdatedAt    = GETDATE()
    WHERE UserID = @UserID;

    SELECT 1 AS Success, 'Password updated successfully' AS Message;
END
GO


-- ============================================================
--  sp_GetUserHabits
--  Returns all active habits for a user WITH their completion
--  dates as a comma-separated string (for the last 365 days).
-- ============================================================
CREATE OR ALTER PROCEDURE sp_GetUserHabits
    @UserID UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    -- Return habits
    SELECT
        h.HabitID,
        h.Name,
        h.Description,
        h.Icon,
        h.Color,
        h.Category,
        h.ScheduleType,
        h.ScheduleDays,
        h.ReminderEnabled,
        h.ReminderTime,
        h.IsDefault,
        h.CreatedAt,
        -- Completion dates as comma-separated string
        ISNULL(
            STUFF((
                SELECT ',' + CONVERT(VARCHAR(10), c.CompletionDate, 120)
                FROM HabitCompletions c
                WHERE c.HabitID = h.HabitID
                  AND c.CompletionDate >= CAST(DATEADD(DAY, -365, GETDATE()) AS DATE)
                ORDER BY c.CompletionDate
                FOR XML PATH('')
            ), 1, 1, ''),
        '') AS CompletedDates
    FROM Habits h
    WHERE h.UserID = @UserID AND h.IsActive = 1
    ORDER BY h.CreatedAt DESC;
END
GO


-- ============================================================
--  sp_CreateHabit
--  Creates a new habit for a user.
-- ============================================================
CREATE OR ALTER PROCEDURE sp_CreateHabit
    @UserID          UNIQUEIDENTIFIER,
    @Name            NVARCHAR(200),
    @Description     NVARCHAR(500)  = NULL,
    @Icon            NVARCHAR(50)   = 'Star',
    @Color           NCHAR(7)       = '#7c3aed',
    @Category        NVARCHAR(50)   = 'Mind',
    @ScheduleType    NVARCHAR(20)   = 'daily',
    @ScheduleDays    NVARCHAR(30)   = NULL,
    @ReminderEnabled BIT            = 0,
    @ReminderTime    NCHAR(5)       = '08:00'
AS
BEGIN
    SET NOCOUNT ON;

    IF @Name IS NULL OR LEN(LTRIM(RTRIM(@Name))) = 0
    BEGIN
        SELECT 0 AS Success, 'Habit name is required' AS Message, NULL AS HabitID;
        RETURN;
    END

    DECLARE @NewHabitID UNIQUEIDENTIFIER = NEWID();

    INSERT INTO Habits (HabitID, UserID, Name, Description, Icon, Color,
                        Category, ScheduleType, ScheduleDays,
                        ReminderEnabled, ReminderTime)
    VALUES (@NewHabitID, @UserID, @Name, @Description, @Icon, @Color,
            @Category, @ScheduleType, @ScheduleDays,
            @ReminderEnabled, @ReminderTime);

    SELECT 1 AS Success, 'Habit created' AS Message, @NewHabitID AS HabitID;

    -- Return the new habit
    SELECT
        HabitID, Name, Description, Icon, Color,
        Category, ScheduleType, ScheduleDays,
        ReminderEnabled, ReminderTime, IsDefault, CreatedAt,
        '' AS CompletedDates
    FROM Habits WHERE HabitID = @NewHabitID;
END
GO


-- ============================================================
--  sp_UpdateHabit
--  Updates an existing habit. Only the habit owner can update.
-- ============================================================
CREATE OR ALTER PROCEDURE sp_UpdateHabit
    @HabitID         UNIQUEIDENTIFIER,
    @UserID          UNIQUEIDENTIFIER,
    @Name            NVARCHAR(200)  = NULL,
    @Description     NVARCHAR(500)  = NULL,
    @Icon            NVARCHAR(50)   = NULL,
    @Color           NCHAR(7)       = NULL,
    @Category        NVARCHAR(50)   = NULL,
    @ScheduleType    NVARCHAR(20)   = NULL,
    @ScheduleDays    NVARCHAR(30)   = NULL,
    @ReminderEnabled BIT            = NULL,
    @ReminderTime    NCHAR(5)       = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM Habits WHERE HabitID = @HabitID AND UserID = @UserID AND IsActive = 1)
    BEGIN
        SELECT 0 AS Success, 'Habit not found or access denied' AS Message;
        RETURN;
    END

    UPDATE Habits SET
        Name            = ISNULL(@Name,            Name),
        Description     = ISNULL(@Description,     Description),
        Icon            = ISNULL(@Icon,            Icon),
        Color           = ISNULL(@Color,           Color),
        Category        = ISNULL(@Category,        Category),
        ScheduleType    = ISNULL(@ScheduleType,    ScheduleType),
        ScheduleDays    = CASE WHEN @ScheduleType IS NOT NULL THEN @ScheduleDays ELSE ScheduleDays END,
        ReminderEnabled = ISNULL(@ReminderEnabled, ReminderEnabled),
        ReminderTime    = ISNULL(@ReminderTime,    ReminderTime),
        UpdatedAt       = GETDATE()
    WHERE HabitID = @HabitID AND UserID = @UserID;

    SELECT 1 AS Success, 'Habit updated' AS Message;

    SELECT
        h.HabitID, h.Name, h.Description, h.Icon, h.Color,
        h.Category, h.ScheduleType, h.ScheduleDays,
        h.ReminderEnabled, h.ReminderTime, h.IsDefault, h.CreatedAt,
        ISNULL(
            STUFF((
                SELECT ',' + CONVERT(VARCHAR(10), c.CompletionDate, 120)
                FROM HabitCompletions c
                WHERE c.HabitID = h.HabitID
                ORDER BY c.CompletionDate
                FOR XML PATH('')
            ), 1, 1, ''),
        '') AS CompletedDates
    FROM Habits h WHERE h.HabitID = @HabitID;
END
GO


-- ============================================================
--  sp_DeleteHabit
--  Soft-deletes a habit (sets IsActive = 0).
--  Only the habit owner can delete.
-- ============================================================
CREATE OR ALTER PROCEDURE sp_DeleteHabit
    @HabitID UNIQUEIDENTIFIER,
    @UserID  UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM Habits WHERE HabitID = @HabitID AND UserID = @UserID AND IsActive = 1)
    BEGIN
        SELECT 0 AS Success, 'Habit not found or access denied' AS Message;
        RETURN;
    END

    UPDATE Habits SET IsActive = 0, UpdatedAt = GETDATE()
    WHERE HabitID = @HabitID AND UserID = @UserID;

    SELECT 1 AS Success, 'Habit deleted' AS Message;
END
GO


-- ============================================================
--  sp_ToggleHabitCompletion
--  If the date is already completed → removes it.
--  If not completed → adds it.
--  Returns the new completion state.
-- ============================================================
CREATE OR ALTER PROCEDURE sp_ToggleHabitCompletion
    @HabitID        UNIQUEIDENTIFIER,
    @UserID         UNIQUEIDENTIFIER,
    @CompletionDate DATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Verify habit ownership
    IF NOT EXISTS (SELECT 1 FROM Habits WHERE HabitID = @HabitID AND UserID = @UserID AND IsActive = 1)
    BEGIN
        SELECT 0 AS Success, 'Habit not found or access denied' AS Message, 0 AS IsCompleted;
        RETURN;
    END

    IF EXISTS (SELECT 1 FROM HabitCompletions
               WHERE HabitID = @HabitID AND CompletionDate = @CompletionDate)
    BEGIN
        -- Remove completion
        DELETE FROM HabitCompletions
        WHERE HabitID = @HabitID AND CompletionDate = @CompletionDate;

        SELECT 1 AS Success, 'Completion removed' AS Message, 0 AS IsCompleted;
    END
    ELSE
    BEGIN
        -- Add completion
        INSERT INTO HabitCompletions (HabitID, UserID, CompletionDate)
        VALUES (@HabitID, @UserID, @CompletionDate);

        SELECT 1 AS Success, 'Completion added' AS Message, 1 AS IsCompleted;
    END
END
GO


-- ============================================================
--  sp_GetHabitCompletions
--  Returns all completion dates for a specific habit.
-- ============================================================
CREATE OR ALTER PROCEDURE sp_GetHabitCompletions
    @HabitID UNIQUEIDENTIFIER,
    @UserID  UNIQUEIDENTIFIER,
    @DaysBack INT = 365
AS
BEGIN
    SET NOCOUNT ON;

    SELECT CONVERT(VARCHAR(10), CompletionDate, 120) AS CompletionDate
    FROM HabitCompletions
    WHERE HabitID = @HabitID
      AND UserID  = @UserID
      AND CompletionDate >= CAST(DATEADD(DAY, -@DaysBack, GETDATE()) AS DATE)
    ORDER BY CompletionDate;
END
GO


-- ============================================================
--  sp_SeedDefaultHabits
--  Called internally by sp_RegisterUser to give new users
--  5 starter habits.
-- ============================================================
CREATE OR ALTER PROCEDURE sp_SeedDefaultHabits
    @UserID UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO Habits (HabitID, UserID, Name, Description, Icon, Color,
                        Category, ScheduleType, ScheduleDays,
                        ReminderEnabled, ReminderTime, IsDefault)
    VALUES
    (NEWID(), @UserID, 'Morning Meditation',
     'Start the day with 10 minutes of mindfulness meditation',
     'Brain', '#7c3aed', 'Mind', 'daily', NULL, 1, '07:00', 1),

    (NEWID(), @UserID, 'Daily Exercise',
     'At least 30 minutes of physical activity',
     'Dumbbell', '#ef4444', 'Health', 'weekly', '[1,2,3,4,5]', 1, '06:30', 1),

    (NEWID(), @UserID, 'Read 30 Minutes',
     'Read something inspiring or educational every day',
     'BookOpen', '#3b82f6', 'Mind', 'daily', NULL, 0, '21:00', 1),

    (NEWID(), @UserID, 'Drink 8 Glasses of Water',
     'Stay hydrated throughout the day',
     'Droplets', '#06b6d4', 'Health', 'daily', NULL, 1, '08:00', 1),

    (NEWID(), @UserID, 'Evening Journal',
     'Reflect and write about the day''s highlights',
     'Pencil', '#10b981', 'Mind', 'daily', NULL, 1, '21:30', 1);
END
GO


-- ============================================================
--  sp_GetDashboardStats
--  Returns summary statistics for a user's dashboard.
-- ============================================================
CREATE OR ALTER PROCEDURE sp_GetDashboardStats
    @UserID UNIQUEIDENTIFIER,
    @Today  DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @Today IS NULL SET @Today = CAST(GETDATE() AS DATE);

    SELECT
        COUNT(DISTINCT h.HabitID)                                       AS TotalHabits,
        (SELECT COUNT(*) FROM HabitCompletions
         WHERE UserID = @UserID AND CompletionDate = @Today)            AS CompletedToday,
        (SELECT COUNT(*) FROM HabitCompletions
         WHERE UserID = @UserID)                                        AS TotalCompletions,
        (SELECT MAX(CompletionDate) FROM HabitCompletions
         WHERE UserID = @UserID)                                        AS LastCompletionDate
    FROM Habits h
    WHERE h.UserID = @UserID AND h.IsActive = 1;
END
GO


-- ============================================================
--  sp_DeleteUserAccount
--  Soft-deletes a user account and deactivates all their habits.
-- ============================================================
CREATE OR ALTER PROCEDURE sp_DeleteUserAccount
    @UserID UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRANSACTION;
    BEGIN TRY
        -- Deactivate all habits
        UPDATE Habits SET IsActive = 0, UpdatedAt = GETDATE()
        WHERE UserID = @UserID;

        -- Deactivate user
        UPDATE Users SET IsActive = 0, UpdatedAt = GETDATE()
        WHERE UserID = @UserID;

        COMMIT TRANSACTION;
        SELECT 1 AS Success, 'Account deleted' AS Message;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        SELECT 0 AS Success, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO


-- ============================================================
--  sp_SearchHabits
--  Full-text search for habits by name or description.
-- ============================================================
CREATE OR ALTER PROCEDURE sp_SearchHabits
    @UserID  UNIQUEIDENTIFIER,
    @Query   NVARCHAR(200),
    @Category NVARCHAR(50) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        HabitID, Name, Description, Icon, Color,
        Category, ScheduleType, ScheduleDays,
        ReminderEnabled, ReminderTime, IsDefault, CreatedAt
    FROM Habits
    WHERE UserID = @UserID
      AND IsActive = 1
      AND (Name LIKE '%' + @Query + '%' OR Description LIKE '%' + @Query + '%')
      AND (@Category IS NULL OR Category = @Category)
    ORDER BY Name;
END
GO


PRINT '=============================================';
PRINT ' RhythmDB schema updated successfully!';
PRINT ' Tables : Users, Habits, HabitCompletions, UserSessions';
PRINT ' Stored Procedures: 12 procedures created';
PRINT '=============================================';
GO



SELECT * FROM USERS
SELECT * FROM DIGESTEMAILS
SELECT * FROM DIGESTSETTINGS
SELECT * FROM HABITCOMPLETIONS
SELECT * FROM HABITS
SELECT * FROM NOTIFICATIONS
SELECT * FROM USERSESSIONS


EXEC sp_LoginUser 'MEETPLAYS101@GMAIL.COM'
EXEC sp_CleanupOldNotifications
EXEC sp_SearchHabits '988A2FE3-EAA9-4BF2-8762-FF75353A2301' , ''

SELECT COUNT(*) AS 'COUNT OF USERS' FROM USERS

EXEC sp_CreateNotification '988A2FE3-EAA9-4BF2-8762-FF75353A2301' , 'Remainder' , 'Remainder', 'Remainder to Complete Your Remaining Habit' , 'D95AC3E2-EE24-4449-87E2-0AAA169A2A79'
EXEC sp_GetUserHabits '988A2FE3-EAA9-4BF2-8762-FF75353A2301'
EXEC sp_GetNotifications '988A2FE3-EAA9-4BF2-8762-FF75353A2301'
EXEC sp_ToggleHabitCompletion 'D95AC3E2-EE24-4449-87E2-0AAA169A2A79' , '988A2FE3-EAA9-4BF2-8762-FF75353A2301' ,'2026-04-25'