<#
.SYNOPSIS
    Launch the full CollabPM stack (MongoDB + backend + frontend) via Docker
    Compose, then seed the database with demo users.

.EXAMPLE
    .\start.ps1            # build (if needed) and start everything
    .\start.ps1 -Build     # force a rebuild of the images
    .\start.ps1 -Logs      # start, then tail the logs (Ctrl-C to stop)
    .\start.ps1 -NoSeed    # skip the database seeding step
#>
param(
    [switch]$Build,
    [switch]$Logs,
    [switch]$NoSeed
)

$ErrorActionPreference = "Stop"

# Work from the folder this script lives in.
Set-Location -Path $PSScriptRoot

# --- pick the compose command (v2 plugin or legacy) ------------------------
docker compose version *> $null
if ($LASTEXITCODE -eq 0) {
    $Compose = @("docker", "compose")
} elseif (Get-Command docker-compose -ErrorAction SilentlyContinue) {
    $Compose = @("docker-compose")
} else {
    Write-Error "Docker Compose is not installed. Install Docker Desktop first."
    exit 1
}

# --- make sure the Docker daemon is running --------------------------------
docker info *> $null
if ($LASTEXITCODE -ne 0) {
    Write-Error "Docker daemon is not running. Start Docker Desktop and retry."
    exit 1
}

# --- bring up the stack ----------------------------------------------------
Write-Host "==> Starting CollabPM stack (mongo, backend, frontend)..." -ForegroundColor Cyan
$upArgs = @("up", "-d")
if ($Build) { $upArgs += "--build" }
& $Compose[0] ($Compose[1..($Compose.Count-1)] + $upArgs)

# --- wait for the backend container to be running --------------------------
Write-Host "==> Waiting for the backend to come online..." -ForegroundColor Cyan
for ($i = 0; $i -lt 30; $i++) {
    $cid = (& $Compose[0] ($Compose[1..($Compose.Count-1)] + @("ps", "-q", "backend"))) 2>$null
    if ($cid) {
        $running = (docker inspect -f '{{.State.Running}}' $cid) 2>$null
        if ($running -eq "true") { break }
    }
    Start-Sleep -Seconds 2
}

# --- seed the database with demo users -------------------------------------
if (-not $NoSeed) {
    Write-Host "==> Seeding the database with demo users (Alice, Bob, Charlie)..." -ForegroundColor Cyan
    & $Compose[0] ($Compose[1..($Compose.Count-1)] + @("exec", "-T", "backend", "node", "seed.js"))
    if ($LASTEXITCODE -ne 0) {
        Write-Host "   (seed skipped/failed - the app still works, just create users manually)" -ForegroundColor Yellow
    }
}

# --- done ------------------------------------------------------------------
Write-Host ""
Write-Host "==> CollabPM is up!" -ForegroundColor Green
Write-Host "    Frontend UI : http://localhost:4000"
Write-Host "    Backend API : http://localhost:5050"
Write-Host ""
Write-Host "    Demo login  : alice@test.com / password123"
Write-Host ""
Write-Host "    Stop everything with:  docker compose down"

if ($Logs) {
    Write-Host ""
    Write-Host "==> Tailing logs (Ctrl-C to stop)..." -ForegroundColor Cyan
    & $Compose[0] ($Compose[1..($Compose.Count-1)] + @("logs", "-f"))
}
