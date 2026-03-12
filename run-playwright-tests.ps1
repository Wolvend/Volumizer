# 600% Volumizer Pro v2.1.1 - Playwright Test Runner (PowerShell)
# Automated smoke testing for Firefox and Chrome

Clear-Host

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "600% Volumizer Pro - Playwright Tests" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
$nodeCheck = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCheck) {
    Write-Host "[ERROR] Node.js not found in PATH" -ForegroundColor Red
    Write-Host "Please install Node.js 16+ from https://nodejs.org"
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "[INFO] Node.js found" -ForegroundColor Green
node --version

# Check if npm is installed
$npmCheck = Get-Command npm -ErrorAction SilentlyContinue
if (-not $npmCheck) {
    Write-Host "[ERROR] npm not found in PATH" -ForegroundColor Red
    exit 1
}

Write-Host "[INFO] npm found" -ForegroundColor Green
npm --version
Write-Host ""

# Check if playwright is installed
if (-not (Test-Path "node_modules/@playwright/test")) {
    Write-Host "[1/3] Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Failed to install dependencies" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
} else {
    Write-Host "[INFO] Dependencies already installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Select Test Mode" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Run all tests (Firefox + Chrome)"
Write-Host "2. Run Firefox only"
Write-Host "3. Run Chrome only"
Write-Host "4. Run with visual UI"
Write-Host "5. Run with browser visible (headed)"
Write-Host "6. Run with debugging"
Write-Host "7. View last test report"
Write-Host "8. Clear test results"
Write-Host "9. Exit"
Write-Host ""

$choice = Read-Host "Enter your choice (1-9)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "[2/3] Running all tests..." -ForegroundColor Yellow
        npm test
        Show-Report
    }
    "2" {
        Write-Host ""
        Write-Host "[2/3] Running Firefox tests..." -ForegroundColor Yellow
        npm test -- --project=firefox
        Show-Report
    }
    "3" {
        Write-Host ""
        Write-Host "[2/3] Running Chrome tests..." -ForegroundColor Yellow
        npm test -- --project=chromium
        Show-Report
    }
    "4" {
        Write-Host ""
        Write-Host "[2/3] Running tests with UI..." -ForegroundColor Yellow
        npm test -- --ui
        Write-Host ""
    }
    "5" {
        Write-Host ""
        Write-Host "[2/3] Running tests with visible browser..." -ForegroundColor Yellow
        npm test -- --headed
        Show-Report
    }
    "6" {
        Write-Host ""
        Write-Host "[2/3] Running tests with debugging..." -ForegroundColor Yellow
        Write-Host "Press 's' to step, 'c' to continue, 'q' to quit"
        npm test -- --debug
        Write-Host ""
    }
    "7" {
        Write-Host ""
        Write-Host "[3/3] Opening test report..." -ForegroundColor Yellow
        if (Test-Path "playwright-report/index.html") {
            Start-Process "playwright-report/index.html"
        } else {
            Write-Host "[ERROR] No test report found" -ForegroundColor Red
            Write-Host "Run tests first with option 1-6"
        }
        Write-Host ""
    }
    "8" {
        Write-Host ""
        Write-Host "Clearing test results..." -ForegroundColor Yellow
        if (Test-Path "playwright-report") {
            Remove-Item -Path "playwright-report" -Recurse -Force
            Write-Host "[INFO] Test report cleared" -ForegroundColor Green
        }
        if (Test-Path "test-results.json") {
            Remove-Item -Path "test-results.json" -Force
            Write-Host "[INFO] Test results cleared" -ForegroundColor Green
        }
        Read-Host "Press Enter to continue"
        Write-Host ""
    }
    "9" {
        Write-Host "Exiting..." -ForegroundColor Yellow
        Write-Host ""
        exit 0
    }
    default {
        Write-Host "[ERROR] Invalid choice" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}

function Show-Report {
    Write-Host ""
    if ($LASTEXITCODE -eq 0) {
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "Tests Completed Successfully" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Green
    } else {
        Write-Host "========================================" -ForegroundColor Red
        Write-Host "Some Tests Failed" -ForegroundColor Red
        Write-Host "========================================" -ForegroundColor Red
    }

    Write-Host ""
    Write-Host "[3/3] Opening test report..." -ForegroundColor Yellow

    if (Test-Path "playwright-report/index.html") {
        Write-Host "Launching HTML report in browser..." -ForegroundColor Green
        Start-Process "playwright-report/index.html"
    } else {
        Write-Host "[INFO] Test report not found" -ForegroundColor Yellow
    }

    Write-Host ""
}

Write-Host "Done." -ForegroundColor Green
Write-Host ""
Read-Host "Press Enter to exit"
