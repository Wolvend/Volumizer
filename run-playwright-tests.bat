@echo off
REM 600% Volumizer Pro v2.1.1 - Playwright Test Runner
REM Automated smoke testing for Firefox and Chrome

cls
echo.
echo ========================================
echo 600%% Volumizer Pro - Playwright Tests
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js not found in PATH
    echo Please install Node.js 16+ from https://nodejs.org
    pause
    exit /b 1
)

echo [INFO] Node.js found
node --version

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] npm not found in PATH
    echo Node.js installation may be corrupted
    pause
    exit /b 1
)

echo [INFO] npm found
npm --version
echo.

REM Check if playwright is installed
if not exist "node_modules\@playwright\test" (
    echo [1/3] Installing dependencies...
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to install dependencies
        pause
        exit /b 1
    )
) else (
    echo [INFO] Dependencies already installed
)

echo.
echo ========================================
echo Select Test Mode
echo ========================================
echo.
echo 1. Run all tests (Firefox + Chrome)
echo 2. Run Firefox only
echo 3. Run Chrome only
echo 4. Run with visual UI
echo 5. Run with browser visible (headed)
echo 6. Run with debugging
echo 7. View last test report
echo 8. Clear test results
echo 9. Exit
echo.

set /p choice="Enter your choice (1-9): "

if "%choice%"=="1" (
    echo.
    echo [2/3] Running all tests...
    call npm test
    goto show_report
)

if "%choice%"=="2" (
    echo.
    echo [2/3] Running Firefox tests...
    call npm test -- --project=firefox
    goto show_report
)

if "%choice%"=="3" (
    echo.
    echo [2/3] Running Chrome tests...
    call npm test -- --project=chromium
    goto show_report
)

if "%choice%"=="4" (
    echo.
    echo [2/3] Running tests with UI...
    call npm test -- --ui
    goto end
)

if "%choice%"=="5" (
    echo.
    echo [2/3] Running tests with visible browser...
    call npm test -- --headed
    goto show_report
)

if "%choice%"=="6" (
    echo.
    echo [2/3] Running tests with debugging...
    echo Press 's' to step, 'c' to continue, 'q' to quit
    call npm test -- --debug
    goto end
)

if "%choice%"=="7" (
    echo.
    echo [3/3] Opening test report...
    if exist "playwright-report\index.html" (
        start "" "playwright-report\index.html"
    ) else (
        echo [ERROR] No test report found
        echo Run tests first with option 1-6
    )
    goto end
)

if "%choice%"=="8" (
    echo.
    echo Clearing test results...
    if exist "playwright-report" (
        rmdir /s /q "playwright-report"
        echo [INFO] Test report cleared
    )
    if exist "test-results.json" (
        del /q "test-results.json"
        echo [INFO] Test results cleared
    )
    pause
    goto end
)

if "%choice%"=="9" (
    goto end
)

echo [ERROR] Invalid choice
pause
goto end

:show_report
if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo Tests Completed Successfully
    echo ========================================
    echo.
    echo [3/3] Opening test report...
    if exist "playwright-report\index.html" (
        echo Launching HTML report in browser...
        start "" "playwright-report\index.html"
    ) else (
        echo [INFO] Test report not found
    )
) else (
    echo.
    echo ========================================
    echo Some Tests Failed
    echo ========================================
    echo.
    echo Check the output above for details
    echo Or view the HTML report for more info
    pause
)

:end
echo.
echo Done.
pause
exit /b 0
