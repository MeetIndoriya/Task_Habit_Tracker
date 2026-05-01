-------------------------------------------------------------------------
-------------------------------------------------------------------------
----------------------- RHYTHM ALL STORED PROCEDURE ---------------------
-------------------------------------------------------------------------
-------------------------------------------------------------------------


SELECT * FROM USERS
SELECT * FROM HABITS  
SELECT * FROM HABITCOMPLETIONS 

-- Register User

EXEC sp_RegisterUser
    @Name         = 'John Doe',
    @Email        = 'john@example.com',
    @PasswordHash = '$2b$12$...',
    @Avatar       = NULL;

-- Login User ( Check status of active or inactive users )

EXEC sp_LoginUser @Email = 'meetindoriya5@gmail.com';

EXEC sp_GetUserProfile @UserID = '2BF6E583-713C-42F2-9BD9-20144B9FCDB0'

EXEC sp_UpdateUserProfile
    @UserID        = '2BF6E583-713C-42F2-9BD9-20144B9FCDB0',
    @Name          = 'Meets',
    @Notifications = 1,
    @WeekStartsOn  = 1;

EXEC sp_GetUserHabits @UserID = '2BF6E583-713C-42F2-9BD9-20144B9FCDB0';

EXEC sp_CreateHabit
    @UserID          = '2BF6E583-713C-42F2-9BD9-20144B9FCDB0',
    @Name            = 'Morning Run',
    @Description     = '30 minutes before breakfast',
    @Icon            = 'Zap',
    @Color           = 'orange',
    @Category        = 'Health',
    @ScheduleType    = 'weekly',
    @ScheduleDays    = '[1,2,3,4,5]',
    @ReminderEnabled = 1,
    @ReminderTime    = '06:30';

--set Only Isactive 0 flag

EXEC sp_DeleteHabit
    @HabitID = 'D1E0B7B1-C405-4369-B82E-C3AC42061D89',
    @UserID  = '2BF6E583-713C-42F2-9BD9-20144B9FCDB0';


EXEC sp_ToggleHabitCompletion
    @HabitID        = '6D375645-C648-4465-A9AB-16F68FCE8893',
    @UserID         = '2BF6E583-713C-42F2-9BD9-20144B9FCDB0',
    @CompletionDate = '2026-04-27';


EXEC sp_GetDashboardStats
    @UserID = '988A2FE3-EAA9-4BF2-8762-FF75353A2301',
    @Today  = '2026-04-27';

EXEC sp_SearchHabits
    @UserID   = '2BF6E583-713C-42F2-9BD9-20144B9FCDB0',
    @Query    = '',
    @Category = NULL;


SELECT * FROM Notifications where USERID = '988A2FE3-EAA9-4BF2-8762-FF75353A2301'
SELECT * FROM [dbo].[UserSessions]
SELECT * FROM DigestSettings
SELECT * FROM DigestEmails where SentAt like '2026-04-30%'

