-- ============================================================
--  NOTIFICATIONS EXTENSION TO SCHEMA
--  Add these tables and procedures to your RhythmDB database
-- ============================================================

USE RhythmDB;
GO

-- ============================================================
--  CLEANUP EXISTING NOTIFICATION TABLES
-- ============================================================
IF OBJECT_ID('dbo.DigestEmails', 'U') IS NOT NULL DROP TABLE dbo.DigestEmails;
IF OBJECT_ID('dbo.Notifications', 'U') IS NOT NULL DROP TABLE dbo.Notifications;
IF OBJECT_ID('dbo.DigestSettings', 'U') IS NOT NULL DROP TABLE dbo.DigestSettings;
GO

-- ============================================================
--  TABLE: DigestSettings
--  Stores user preferences for email digests
-- ============================================================
CREATE TABLE DigestSettings (
    DigestSettingID UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    UserID          UNIQUEIDENTIFIER NOT NULL,
    Enabled         BIT              NOT NULL DEFAULT 1,
    Frequency       NVARCHAR(20)     NOT NULL DEFAULT 'weekly',  -- 'daily' | 'weekly'
    DayOfWeek       TINYINT          NULL,                        -- 0-6, only for weekly
    Time            NCHAR(5)         NULL,                        -- HH:mm
    CreatedAt       DATETIME2        NOT NULL DEFAULT GETDATE(),
    UpdatedAt       DATETIME2        NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_DigestSettings    PRIMARY KEY (DigestSettingID),
    CONSTRAINT UQ_DigestSettings_User UNIQUE (UserID),
    CONSTRAINT FK_DigestSettings_Users FOREIGN KEY (UserID)
        REFERENCES Users(UserID) ON DELETE CASCADE
);
GO

CREATE INDEX IX_DigestSettings_UserID ON DigestSettings(UserID);
GO

-- ============================================================
--  TABLE: Notifications
--  Stores user notifications
-- ============================================================
CREATE TABLE Notifications (
    NotificationID UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    UserID         UNIQUEIDENTIFIER NOT NULL,
    Type           NVARCHAR(50)     NOT NULL,  -- 'habit_reminder' | 'habit_missed' | 'weekly_digest' | 'milestone' | 'streak_lost'
    Title          NVARCHAR(200)    NOT NULL,
    Message        NVARCHAR(500)    NOT NULL,
    IsRead         BIT              NOT NULL DEFAULT 0,
    HabitID        UNIQUEIDENTIFIER NULL,
    CreatedAt      DATETIME2        NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_Notifications    PRIMARY KEY (NotificationID),
    CONSTRAINT FK_Notifications_Users FOREIGN KEY (UserID)
        REFERENCES Users(UserID) ON DELETE CASCADE,
    CONSTRAINT FK_Notifications_Habits FOREIGN KEY (HabitID)
        REFERENCES Habits(HabitID) ON DELETE NO ACTION
);
GO

CREATE INDEX IX_Notifications_UserID      ON Notifications(UserID, CreatedAt DESC);
CREATE INDEX IX_Notifications_IsRead      ON Notifications(UserID, IsRead) WHERE IsRead = 0;
CREATE INDEX IX_Notifications_CreatedAt   ON Notifications(CreatedAt DESC);
GO

-- ============================================================
--  TABLE: DigestEmails
--  Logs sent digest emails
-- ============================================================
CREATE TABLE DigestEmails (
    DigestID       UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    UserID         UNIQUEIDENTIFIER NOT NULL,
    Subject        NVARCHAR(200)    NOT NULL,
    CompletedCount INT              NOT NULL DEFAULT 0,
    PendingCount   INT              NOT NULL DEFAULT 0,
    SentAt         DATETIME2        NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_DigestEmails     PRIMARY KEY (DigestID),
    CONSTRAINT FK_DigestEmails_Users FOREIGN KEY (UserID)
        REFERENCES Users(UserID) ON DELETE CASCADE
);
GO

CREATE INDEX IX_DigestEmails_UserID ON DigestEmails(UserID, SentAt DESC);
GO

-- ============================================================
--  sp_GetNotifications
--  Returns all notifications for a user, sorted by newest first
-- ============================================================
CREATE OR ALTER PROCEDURE sp_GetNotifications
    @UserID UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        NotificationID,
        UserID,
        Type,
        Title,
        Message,
        IsRead,
        HabitID,
        CreatedAt
    FROM Notifications
    WHERE UserID = @UserID
    ORDER BY CreatedAt DESC;
END
GO

-- ============================================================
--  sp_GetUnreadNotifications
--  Returns unread notifications for a user
-- ============================================================
CREATE OR ALTER PROCEDURE sp_GetUnreadNotifications
    @UserID UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        NotificationID,
        UserID,
        Type,
        Title,
        Message,
        IsRead,
        HabitID,
        CreatedAt
    FROM Notifications
    WHERE UserID = @UserID AND IsRead = 0
    ORDER BY CreatedAt DESC;
END
GO

-- ============================================================
--  sp_MarkNotificationAsRead
--  Marks a single notification as read
-- ============================================================
CREATE OR ALTER PROCEDURE sp_MarkNotificationAsRead
    @NotificationID UNIQUEIDENTIFIER,
    @UserID         UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM Notifications WHERE NotificationID = @NotificationID AND UserID = @UserID)
    BEGIN
        SELECT 0 AS Success, 'Notification not found or access denied' AS Message;
        RETURN;
    END

    UPDATE Notifications SET IsRead = 1 WHERE NotificationID = @NotificationID;

    SELECT 1 AS Success, 'Notification marked as read' AS Message;
END
GO

-- ============================================================
--  sp_MarkAllNotificationsAsRead
--  Marks all notifications as read for a user
-- ============================================================
CREATE OR ALTER PROCEDURE sp_MarkAllNotificationsAsRead
    @UserID UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE Notifications SET IsRead = 1 WHERE UserID = @UserID AND IsRead = 0;

    SELECT 1 AS Success, 'All notifications marked as read' AS Message;
END
GO

-- ============================================================
--  sp_DeleteNotification
--  Deletes a specific notification
-- ============================================================
CREATE OR ALTER PROCEDURE sp_DeleteNotification
    @NotificationID UNIQUEIDENTIFIER,
    @UserID         UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM Notifications WHERE NotificationID = @NotificationID AND UserID = @UserID)
    BEGIN
        SELECT 0 AS Success, 'Notification not found or access denied' AS Message;
        RETURN;
    END

    DELETE FROM Notifications WHERE NotificationID = @NotificationID;

    SELECT 1 AS Success, 'Notification deleted' AS Message;
END
GO

-- ============================================================
--  sp_CreateNotification
--  Creates a new notification for a user
-- ============================================================
CREATE OR ALTER PROCEDURE sp_CreateNotification
    @UserID    UNIQUEIDENTIFIER,
    @Type      NVARCHAR(50),
    @Title     NVARCHAR(200),
    @Message   NVARCHAR(500),
    @HabitID   UNIQUEIDENTIFIER = NULL
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @NewNotificationID UNIQUEIDENTIFIER = NEWID();

    INSERT INTO Notifications (NotificationID, UserID, Type, Title, Message, HabitID, IsRead)
    VALUES (@NewNotificationID, @UserID, @Type, @Title, @Message, @HabitID, 0);

    SELECT 1 AS Success, 'Notification created' AS Message, @NewNotificationID AS NotificationID;
END
GO

-- ============================================================
--  sp_GetDigestSettings
--  Returns digest settings for a user
-- ============================================================
CREATE OR ALTER PROCEDURE sp_GetDigestSettings
    @UserID UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        Enabled,
        Frequency,
        DayOfWeek,
        Time
    FROM DigestSettings
    WHERE UserID = @UserID;

    -- If no settings exist, the app should use defaults
END
GO

-- ============================================================
--  sp_UpdateDigestSettings
--  Updates digest settings for a user
-- ============================================================
CREATE OR ALTER PROCEDURE sp_UpdateDigestSettings
    @UserID    UNIQUEIDENTIFIER,
    @Enabled   BIT,
    @Frequency NVARCHAR(20),
    @DayOfWeek TINYINT = NULL,
    @Time      NCHAR(5) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM DigestSettings WHERE UserID = @UserID)
    BEGIN
        UPDATE DigestSettings SET
            Enabled = @Enabled,
            Frequency = @Frequency,
            DayOfWeek = @DayOfWeek,
            Time = @Time,
            UpdatedAt = GETDATE()
        WHERE UserID = @UserID;
    END
    ELSE
    BEGIN
        INSERT INTO DigestSettings (UserID, Enabled, Frequency, DayOfWeek, Time)
        VALUES (@UserID, @Enabled, @Frequency, @DayOfWeek, @Time);
    END

    SELECT 1 AS Success, 'Digest settings updated' AS Message;
END
GO

-- ============================================================
--  sp_LogDigestEmail
--  Logs a sent digest email
-- ============================================================
CREATE OR ALTER PROCEDURE sp_LogDigestEmail
    @UserID         UNIQUEIDENTIFIER,
    @Subject        NVARCHAR(200),
    @CompletedCount INT,
    @PendingCount   INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @NewDigestID UNIQUEIDENTIFIER = NEWID();

    INSERT INTO DigestEmails (DigestID, UserID, Subject, CompletedCount, PendingCount)
    VALUES (@NewDigestID, @UserID, @Subject, @CompletedCount, @PendingCount);

    SELECT 1 AS Success, 'Digest email logged' AS Message, @NewDigestID AS DigestID;
END
GO

-- ============================================================
--  sp_GetDigestHistory
--  Returns digest email history for a user
-- ============================================================
CREATE OR ALTER PROCEDURE sp_GetDigestHistory
    @UserID UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        DigestID,
        Subject,
        CompletedCount,
        PendingCount,
        SentAt
    FROM DigestEmails
    WHERE UserID = @UserID
    ORDER BY SentAt DESC;
END
GO

-- ============================================================
--  sp_CleanupOldNotifications
--  Removes notifications older than 30 days
--  Call this periodically via a scheduled job
-- ============================================================
CREATE OR ALTER PROCEDURE sp_CleanupOldNotifications
    @DaysToKeep INT = 30
AS
BEGIN
    SET NOCOUNT ON;

    DELETE FROM Notifications
    WHERE CreatedAt < DATEADD(DAY, -@DaysToKeep, GETDATE());

    SELECT @@ROWCOUNT AS DeletedCount, 'Old notifications cleaned up' AS Message;
END
GO

-- ============================================================
--  sp_DeleteAllNotifications
--  Deletes all notifications for a user
-- ============================================================
CREATE OR ALTER PROCEDURE sp_DeleteAllNotifications
    @UserID UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    DELETE FROM Notifications WHERE UserID = @UserID;

    SELECT 1 AS Success, 'All notifications deleted' AS Message;
END
GO


INSERT INTO Notifications (UserID, Type, Title, Message, IsRead, CreatedAt)
VALUES (
    '2BF6E583-713C-42F2-9BD9-20144B9FCDB0',
    'Remainder',
    'Remainder',
    'Complete your daily habit',
    0,
    GETDATE()
);

SELECT * FROM Notifications
SELECT * FROM USERS
SELECT * FROM Notifications;
SELECT * FROM DigestSettings;
SELECT * FROM DigestEmails;

INSERT INTO Notifications (UserID, Type, Title, Message, IsRead, CreatedAt)
VALUES (
    '988A2FE3-EAA9-4BF2-8762-FF75353A2301',
    'habit_reminder',
    'Time for your morning jog',
    'You have Jogging scheduled for today at 6:00 AM',
    0,
    GETDATE()
);