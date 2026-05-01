@echo off
echo =============================================
echo   Rhythm Habit Tracker - Backend Server
echo =============================================
echo.
cd /d "%~dp0backend"
echo Starting FastAPI server on http://localhost:8000
echo API docs available at: http://localhost:8000/api/docs
echo.
py -3.13 -m uvicorn main:app --reload --port 8000 --host 0.0.0.0
pause
