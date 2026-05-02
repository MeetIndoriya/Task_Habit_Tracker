@echo off
REM Deployment script for Task & Habit Tracker to Vercel
REM This script builds the project and prepares it for deployment

echo.
echo ====================================================
echo   Task & Habit Tracker - Deployment Script
echo ====================================================
echo.

REM Check if Node.js is installed
where npm >nul 2>nul
if errorlevel 1 (
    echo ERROR: npm not found. Please install Node.js first.
    exit /b 1
)

REM Check if uv is installed
where uv >nul 2>nul
if errorlevel 1 (
    echo ERROR: uv not found. Please install uv first.
    exit /b 1
)

echo Step 1: Activating Python virtual environment...
call .venv\Scripts\activate.bat
if errorlevel 1 (
    echo ERROR: Failed to activate virtual environment
    exit /b 1
)
echo ✓ Virtual environment activated

echo.
echo Step 2: Installing Python dependencies...
uv pip install -r requirements.txt -q
if errorlevel 1 (
    echo ERROR: Failed to install Python dependencies
    exit /b 1
)
echo ✓ Python dependencies installed

echo.
echo Step 3: Installing Node.js dependencies...
call npm install -q
if errorlevel 1 (
    echo ERROR: Failed to install Node.js dependencies
    exit /b 1
)
echo ✓ Node.js dependencies installed

echo.
echo Step 4: Building frontend...
call npm run build
if errorlevel 1 (
    echo ERROR: Build failed
    exit /b 1
)
echo ✓ Frontend build successful

echo.
echo ====================================================
echo   ✓ PROJECT READY FOR DEPLOYMENT
echo ====================================================
echo.
echo Next steps:
echo   1. Ensure all environment variables are set in Vercel Dashboard
echo   2. Run: vercel deploy --prod
echo.
echo Domain: https://task-habit-tracker-4qvpjwtxl-meetindoriyas-projects.vercel.app/
echo.
pause
