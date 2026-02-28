param(
    [switch]$ResetData,
    [switch]$SkipSeed
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

function Write-Step {
    param([string]$Message)
    Write-Host "`n==> $Message" -ForegroundColor Cyan
}

function Invoke-Compose {
    param(
        [string[]]$ComposeArgs,
        [string]$Description
    )

    Write-Step $Description
    & docker compose --env-file .env.docker @ComposeArgs
    if ($LASTEXITCODE -ne 0) {
        throw "docker compose $($ComposeArgs -join ' ') failed."
    }
}

function Invoke-ComposeRetry {
    param(
        [string[]]$ComposeArgs,
        [string]$Description,
        [int]$Retries = 10,
        [int]$DelaySeconds = 3
    )

    Write-Step $Description
    for ($attempt = 1; $attempt -le $Retries; $attempt++) {
        & docker compose --env-file .env.docker @ComposeArgs
        if ($LASTEXITCODE -eq 0) {
            return
        }

        if ($attempt -eq $Retries) {
            throw "docker compose $($ComposeArgs -join ' ') failed after $Retries attempts."
        }

        Start-Sleep -Seconds $DelaySeconds
    }
}

function New-Secret {
    return [Guid]::NewGuid().ToString("N")
}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw "Docker CLI not found. Install Docker Desktop and try again."
}

Write-Step "Checking Docker daemon"
& docker info 1>$null
if ($LASTEXITCODE -ne 0) {
    throw "Docker daemon is not running. Start Docker Desktop and retry."
}

$envPath = Join-Path $repoRoot ".env.docker"
if (-not (Test-Path $envPath)) {
    Write-Step "Creating .env.docker with generated secrets"

    $pgPassword = New-Secret
    $redisPassword = New-Secret
    $reverbKey = New-Secret
    $reverbSecret = New-Secret

    @"
APP_ENV=production
APP_DEBUG=false
APP_URL=http://localhost
FRONTEND_URL=http://localhost

POSTGRES_DB=track_orders_db
POSTGRES_USER=track_user
POSTGRES_PASSWORD=$pgPassword
REDIS_PASSWORD=$redisPassword

REVERB_APP_ID=12345
REVERB_APP_KEY=$reverbKey
REVERB_APP_SECRET=$reverbSecret

CORS_ALLOWED_ORIGINS=http://localhost,http://localhost:80
REVERB_ALLOWED_ORIGINS=http://localhost,http://localhost:80
VITE_REVERB_HOST=localhost
VITE_REVERB_PORT=80
VITE_REVERB_SCHEME=http
"@ | Set-Content -Path $envPath -Encoding Ascii
} else {
    Write-Step "Using existing .env.docker"
}

if ($ResetData) {
    Invoke-Compose -ComposeArgs @("down", "-v", "--remove-orphans") -Description "Resetting containers and volumes"
}

Invoke-Compose -ComposeArgs @("up", "-d", "--build", "--remove-orphans") -Description "Building and starting containers"
Invoke-ComposeRetry -ComposeArgs @("exec", "-T", "backend", "php", "artisan", "migrate", "--force") -Description "Running database migrations"

if (-not $SkipSeed) {
    Write-Step "Checking if demo users exist"
    $userCountRaw = & docker compose --env-file .env.docker exec -T backend php artisan tinker --execute "echo \App\Models\User::count();"
    if ($LASTEXITCODE -ne 0) {
        throw "Could not read user count from backend."
    }

    $userCountText = ($userCountRaw | Out-String).Trim()
    if ($userCountText -match "(\d+)$") {
        $userCount = [int]$matches[1]
    } else {
        throw "Unexpected user count output: $userCountText"
    }

    if ($userCount -eq 0) {
        Invoke-Compose -ComposeArgs @("exec", "-T", "backend", "php", "artisan", "db:seed", "--force") -Description "Seeding demo data"
    } else {
        Write-Step "Demo users already exist ($userCount). Skipping seed."
    }
}

Invoke-Compose -ComposeArgs @("ps") -Description "Service status"

Write-Host ""
Write-Host "Bootstrap complete." -ForegroundColor Green
Write-Host "App: http://localhost"
Write-Host "Demo login: ahmed@example.com / password"
