Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  IMS Platform - Starting All Services" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan

# Environment
$env:JWT_SECRET = "bb177f8f564c24261fa044207bc0f33d4f66bd73db20353e69afeab6ac0799755c1552efd121a20eec11507d26e2d709a9d25fb2f049850f0b288a62d0c9188d"
$env:JWT_REFRESH_SECRET = "3379b49a27369821ce60846b0861d303a2bb6fd3e68dc5b9e7abc0f7698236eef5cd419cd336040dfeec088babc0611503378d7b91632c4d96ec4e87c66fe20f"
$env:NODE_ENV = "development"
$env:DB_HOST = "localhost"
$env:DB_PORT = "5432"
$env:DB_USERNAME = "postgres"
$env:DB_PASSWORD = "P@ssw0rd123"
$env:DB_DATABASE = "ims_db"
$env:CORS_ORIGINS = "http://localhost:5173"
# Redis disabled — Throttler will use in-memory storage
# $env:REDIS_URL = "redis://localhost:6379"

$backendDir = "D:\Systems\ISO Systems\ims-platform\backend"
$frontendDir = "D:\Systems\ISO Systems\ims-platform\frontend"
$backendMain = "$backendDir\dist\apps\api\apps\api\src\main.js"

# Check if build exists
if (-not (Test-Path $backendMain)) {
    Write-Host "  [WARN] Backend build not found at: $backendMain" -ForegroundColor Yellow
    Write-Host "  [INFO] Run 'npm run build' in the backend directory first" -ForegroundColor Yellow
    $fallbackMain = "$backendDir\dist\apps\api\main.js"
    if (Test-Path $fallbackMain) {
        Write-Host "  [INFO] Trying fallback path: $fallbackMain" -ForegroundColor Yellow
        $backendMain = $fallbackMain
    }
}

# Kill any existing processes on ports 3000 and 5173
foreach ($port in @(3000, 5173)) {
    $pids = (netstat -ano | Select-String ":$port\s" | ForEach-Object { ($_ -split '\s+')[-1] } | Sort-Object -Unique)
    foreach ($procId in $pids) {
        if ($procId -and $procId -ne '0') {
            try { Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue } catch {}
        }
    }
}
Start-Sleep -Seconds 2

# Start Backend with retry logic for EADDRINUSE
Write-Host "Starting Backend (port 3000)..." -ForegroundColor Yellow
$backend = Start-Process -FilePath "node" -ArgumentList @('"' + $backendMain + '"') -WorkingDirectory $backendDir -PassThru -NoNewWindow -RedirectStandardOutput "$backendDir\backend.log" -RedirectStandardError "$backendDir\backend-error.log"
Start-Sleep -Seconds 8

$retries = 0
$maxRetries = 3
do {
    $testPort = New-Object System.Net.Sockets.TcpClient
    try {
        $testPort.Connect("localhost", 3000)
        $testPort.Close()
        Write-Host "  [OK] Backend running on http://localhost:3000" -ForegroundColor Green
        Write-Host "  [OK] Swagger docs at http://localhost:3000/api/docs" -ForegroundColor Green
        break
    } catch {
        $retries++
        if ($retries -le $maxRetries) {
            Write-Host "  [RETRY] Backend not ready yet, waiting... ($retries/$maxRetries)" -ForegroundColor Yellow
            Start-Sleep -Seconds 4
        } else {
            Write-Host "  [FAIL] Backend failed to start (check backend-error.log)" -ForegroundColor Red
        }
    }
} while ($retries -le $maxRetries)

# Start Frontend - using cmd /c to avoid PowerShell npx.ps1 issues with Node.js v24
Write-Host "Starting Frontend (port 5173)..." -ForegroundColor Yellow
$frontend = Start-Process -FilePath "cmd.exe" -ArgumentList @('/c', 'npx', 'vite', '--host', '0.0.0.0', '--port', '5173') -WorkingDirectory $frontendDir -PassThru -NoNewWindow -RedirectStandardOutput "$frontendDir\frontend.log" -RedirectStandardError "$frontendDir\frontend-error.log"
Start-Sleep -Seconds 6

$testPort2 = New-Object System.Net.Sockets.TcpClient
try {
    $testPort2.Connect("localhost", 5173)
    $testPort2.Close()
    Write-Host "  [OK] Frontend running on http://localhost:5173" -ForegroundColor Green
} catch {
    Write-Host "  [FAIL] Frontend failed to start (check frontend-error.log)" -ForegroundColor Red
}

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  System is running! Press Ctrl+C to stop" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan

# Keep script alive
while ($true) {
    $beRunning = (Get-Process -Id $backend.Id -ErrorAction SilentlyContinue) -ne $null
    $feRunning = (Get-Process -Id $frontend.Id -ErrorAction SilentlyContinue) -ne $null
    if (-not $beRunning) { Write-Host "[WARN] Backend process stopped" -ForegroundColor Red }
    if (-not $feRunning) { Write-Host "[WARN] Frontend process stopped" -ForegroundColor Red }
    if (-not $beRunning -and -not $feRunning) { break }
    Start-Sleep -Seconds 30
}
