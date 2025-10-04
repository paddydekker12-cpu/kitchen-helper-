# EcoFridge Development Launcher
# Opens backend and frontend in separate panes/windows for easy development

param(
    [switch]$Help
)

if ($Help) {
    Write-Host @"
EcoFridge Development Launcher

Usage: .\scripts\dev.ps1

This script will:
1. Start the backend server (npm run dev) in one pane/window
2. Start Flutter web (flutter run -d chrome) in another pane/window
3. Handle dependencies installation automatically

Requirements:
- Node.js and npm installed
- Flutter SDK installed
- PostgreSQL running
- Chrome browser installed

API will be available at: http://localhost:3000
Flutter web will be available at: http://localhost:8080
"@
    exit 0
}

# Get the project root directory (parent of scripts folder)
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$BackendPath = Join-Path $ProjectRoot "backend"
$FrontendPath = Join-Path $ProjectRoot "frontend"

Write-Host "Starting EcoFridge Development Environment..." -ForegroundColor Green
Write-Host "Project Root: $ProjectRoot" -ForegroundColor Cyan
Write-Host "Backend Path: $BackendPath" -ForegroundColor Cyan
Write-Host "Frontend Path: $FrontendPath" -ForegroundColor Cyan
Write-Host ""

# Check if required tools are available
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

# Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Node.js not found. Please install Node.js from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check Flutter
if (-not (Get-Command flutter -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Flutter not found. Please install Flutter from https://docs.flutter.dev/get-started/install/" -ForegroundColor Red
    exit 1
}

# Check if directories exist
if (-not (Test-Path $BackendPath)) {
    Write-Host "ERROR: Backend directory not found: $BackendPath" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $FrontendPath)) {
    Write-Host "ERROR: Frontend directory not found: $FrontendPath" -ForegroundColor Red
    exit 1
}

Write-Host "Prerequisites check passed" -ForegroundColor Green
Write-Host ""

# Try to use Windows Terminal if available, otherwise use PowerShell
$UseWindowsTerminal = $false
if (Get-Command wt -ErrorAction SilentlyContinue) {
    $UseWindowsTerminal = $true
    Write-Host "Using Windows Terminal with panes" -ForegroundColor Green
} else {
    Write-Host "Using separate PowerShell windows" -ForegroundColor Yellow
}

# Prepare backend commands
$BackendCommands = @"
Write-Host 'Setting up Backend...' -ForegroundColor Yellow
Set-Location '$BackendPath'
Write-Host 'Installing dependencies...' -ForegroundColor Cyan
npm install
Write-Host 'Running database migrations...' -ForegroundColor Cyan
npx prisma migrate dev
Write-Host 'Starting backend server...' -ForegroundColor Green
Write-Host 'API will be available at: http://localhost:3000' -ForegroundColor Green
npm run dev
"@

# Prepare frontend commands
$FrontendCommands = @"
Write-Host 'Setting up Frontend...' -ForegroundColor Yellow
Set-Location '$FrontendPath'
Write-Host 'Getting Flutter dependencies...' -ForegroundColor Cyan
flutter pub get
Write-Host 'Starting Flutter web...' -ForegroundColor Green
Write-Host 'Web app will be available at: http://localhost:8080' -ForegroundColor Green
flutter run -d chrome
"@

if ($UseWindowsTerminal) {
    # Use Windows Terminal with panes
    Write-Host "Launching Windows Terminal with backend and frontend panes..." -ForegroundColor Green
    
    # Create temporary script files for each pane
    $BackendScript = Join-Path $env:TEMP "ecofridge-backend.ps1"
    $FrontendScript = Join-Path $env:TEMP "ecofridge-frontend.ps1"
    
    $BackendCommands | Out-File -FilePath $BackendScript -Encoding UTF8
    $FrontendCommands | Out-File -FilePath $FrontendScript -Encoding UTF8
    
    # Launch Windows Terminal with two panes
    wt -w 0 new-tab --title "EcoFridge Backend" powershell -NoExit -File $BackendScript
    wt -w 0 split-pane --title "EcoFridge Frontend" powershell -NoExit -File $FrontendScript
    
    Write-Host "Development environment launched in Windows Terminal!" -ForegroundColor Green
    Write-Host "Backend API: http://localhost:3000" -ForegroundColor Cyan
    Write-Host "Frontend Web: http://localhost:8080" -ForegroundColor Cyan
    Write-Host "Press Ctrl+C in either pane to stop that service" -ForegroundColor Yellow
    
} else {
    # Use separate PowerShell windows
    Write-Host "Launching separate PowerShell windows..." -ForegroundColor Green
    
    # Create temporary script files
    $BackendScript = Join-Path $env:TEMP "ecofridge-backend.ps1"
    $FrontendScript = Join-Path $env:TEMP "ecofridge-frontend.ps1"
    
    $BackendCommands | Out-File -FilePath $BackendScript -Encoding UTF8
    $FrontendCommands | Out-File -FilePath $FrontendScript -Encoding UTF8
    
    # Launch backend in new window
    Start-Process powershell -ArgumentList "-NoExit", "-File", $BackendScript -WindowStyle Normal
    
    # Launch frontend in new window
    Start-Process powershell -ArgumentList "-NoExit", "-File", $FrontendScript -WindowStyle Normal
    
    Write-Host "Development environment launched in separate windows!" -ForegroundColor Green
    Write-Host "Backend API: http://localhost:3000" -ForegroundColor Cyan
    Write-Host "Frontend Web: http://localhost:8080" -ForegroundColor Cyan
    Write-Host "Close the PowerShell windows to stop the services" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "EcoFridge development environment is ready!" -ForegroundColor Green
Write-Host "Check the README.md for more information" -ForegroundColor Cyan
