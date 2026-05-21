@echo off
echo =============================================
echo   Rhythm Habit Tracker - Backend Server
echo =============================================
echo.
cd /d "%~dp0backend"

echo Checking virtual environment...
if not exist ".venv\Scripts\activate.bat" (
    echo Creating virtual environment...
    py -3.13 -m venv .venv
)

call .venv\Scripts\activate.bat

echo Installing/Updating requirements...
pip install -r requirements.txt

echo.
echo Starting FastAPI server on http://localhost:8000
echo API docs available at: http://localhost:8000/api/docs
echo.
python -m uvicorn main:app --reload --port 8000 --host 0.0.0.0
pause
