<#
.SYNOPSIS
    Run CollabPM locally WITHOUT Docker (npm dev mode).
    Starts the backend (Express, port 5000) and the frontend (Vite, port 3000)
    in separate windows. Requires Node.js and a local MongoDB running on
    mongodb://localhost:27017 (see backend/.env).

.EXAMPLE
    .\dev.ps1            # install deps (if needed) and start both servers
    .\dev.ps1 -Install   # force reinstall of npm dependencies
    .\dev.ps1 -Seed      # seed demo users after starting the backend
#>
param(
    [switch]$Install,
    [switch]$Seed
)

$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

# --- prerequisites ---------------------------------------------------------
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error "Node.js is not installed. Install it from https://nodejs.org first."
    exit 1
}

# --- install dependencies --------------------------------------------------
if ($Install -or -not (Test-Path "backend/node_modules")) {
    Write-Host "==> Installing backend dependencies..." -ForegroundColor Cyan
    npm install --prefix backend
}
if ($Install -or -not (Test-Path "frontend/node_modules")) {
    Write-Host "==> Installing frontend dependencies..." -ForegroundColor Cyan
    npm install --prefix frontend
}

# --- start the backend -----------------------------------------------------
Write-Host "==> Starting backend (http://localhost:5000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", `
    "Set-Location '$PSScriptRoot\backend'; npm run dev"

# --- optionally seed demo users --------------------------------------------
if ($Seed) {
    Write-Host "==> Waiting a moment, then seeding demo users..." -ForegroundColor Cyan
    Start-Sleep -Seconds 3
    node backend/seed.js
}

# --- start the frontend ----------------------------------------------------
Write-Host "==> Starting frontend (http://localhost:3000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", `
    "Set-Location '$PSScriptRoot\frontend'; npm run dev"

Write-Host ""
Write-Host "==> CollabPM dev servers launching in separate windows!" -ForegroundColor Green
Write-Host "    Frontend UI : http://localhost:3000"
Write-Host "    Backend API : http://localhost:5000"
Write-Host ""
Write-Host "    Close the two PowerShell windows to stop the servers."
