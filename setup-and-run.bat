@echo off
echo ========================================
echo   ABSENCE MANAGEMENT SYSTEM SETUP
echo   Frontend Auto-Setup and Launch
echo ========================================
echo.

:: Check if Node.js is installed
echo [1/5] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed!
    echo.
    echo Please install Node.js first:
    echo 1. Go to https://nodejs.org/
    echo 2. Download and install the LTS version
    echo 3. Restart this script
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js is installed
node --version
npm --version
echo.

:: Check if we're in the right directory
echo [2/5] Checking project structure...
if not exist "package.json" (
    echo ❌ package.json not found!
    echo Make sure you're running this script from the absence-management-system folder
    echo.
    pause
    exit /b 1
)

echo ✅ Project structure looks good
echo.

:: Install dependencies
echo [3/5] Installing dependencies...
echo This might take a few minutes...
echo.
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    echo Trying alternative method...
    npm install --legacy-peer-deps
    if %errorlevel% neq 0 (
        echo ❌ Still failed. Please check your internet connection.
        pause
        exit /b 1
    )
)

echo ✅ Dependencies installed successfully
echo.

:: Clear npm cache (just in case)
echo [4/5] Optimizing setup...
npm cache clean --force >nul 2>&1
echo ✅ Cache cleared
echo.

:: Start the development server
echo [5/5] Starting the frontend...
echo.
echo ========================================
echo   🚀 LAUNCHING ABSENCE MANAGEMENT SYSTEM
echo ========================================
echo.
echo The application will open in your browser at:
echo http://localhost:3000
echo.
echo Features available:
echo ✅ Dashboard with KPIs
echo ✅ Employee Management (5 demo employees)
echo ✅ Absence Grid with Excel export
echo ✅ Beautiful glassmorphism buttons
echo ✅ Reports section
echo.
echo Press Ctrl+C to stop the server when done
echo.

:: Start the React development server
npm start

:: If we get here, the server was stopped
echo.
echo ========================================
echo   SERVER STOPPED
echo ========================================
echo.
echo The development server has been stopped.
echo To restart, just run this script again!
echo.
pause