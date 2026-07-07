# IMS Platform - Pre-Update Backup Hook
# Automatically called before migrations/data updates to ensure data safety
# Usage: ./pre-update-backup.ps1 [-Label "migration-name"]

param(
    [string]$Label = "pre-update",
    [string]$BackupDir = "./backups",
    [string]$DbName = $env:DB_DATABASE,
    [string]$DbUser = $env:DB_USERNAME,
    [string]$DbPassword = $env:DB_PASSWORD,
    [string]$DbHost = $env:DB_HOST,
    [string]$DbPort = $env:DB_PORT
)

if (-not $DbName) { $DbName = "ims_db" }
if (-not $DbUser) { $DbUser = "postgres" }
if (-not $DbPassword) {
    Write-Host "WARNING: DB_PASSWORD not set. Skipping pre-update backup (non-fatal in dev)." -ForegroundColor Yellow
    exit 0
}
if (-not $DbHost) { $DbHost = "localhost" }
if (-not $DbPort) { $DbPort = "5432" }

$env:PGPASSWORD = $DbPassword

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$safeLabel = $Label -replace '[^a-zA-Z0-9_-]', '_'
$backupFile = Join-Path $BackupDir "ims_${safeLabel}_${timestamp}.sql"
$checksumFile = "$backupFile.sha256"

if (-not (Test-Path $BackupDir)) {
    New-Item -ItemType Directory -Path $BackupDir | Out-Null
}

# Auto-detect pg_dump
$pgDumpPath = "pg_dump"
$possiblePaths = @(
    "C:\Program Files\PostgreSQL\18\bin\pg_dump.exe",
    "C:\Program Files\PostgreSQL\17\bin\pg_dump.exe",
    "C:\Program Files\PostgreSQL\16\bin\pg_dump.exe",
    "C:\Program Files\PostgreSQL\15\bin\pg_dump.exe",
    "$env:ProgramFiles\PostgreSQL\18\bin\pg_dump.exe",
    "$env:ProgramFiles\PostgreSQL\17\bin\pg_dump.exe",
    "${env:ProgramFiles(x86)}\PostgreSQL\18\bin\pg_dump.exe",
    "${env:ProgramFiles(x86)}\PostgreSQL\17\bin\pg_dump.exe"
)
foreach ($p in $possiblePaths) {
    if (Test-Path $p) { $pgDumpPath = $p; break }
}

$canRun = $false
try {
    $null = Get-Command $pgDumpPath -ErrorAction Stop
    $canRun = $true
} catch { $canRun = $false }
if (-not $canRun) {
    try {
        $null = Get-Command "pg_dump" -ErrorAction Stop
        $pgDumpPath = "pg_dump"
    } catch {
        Write-Host "WARNING: pg_dump not found. Skipping pre-update backup (non-fatal in dev)." -ForegroundColor Yellow
        exit 0
    }
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PRE-UPDATE BACKUP" -ForegroundColor Cyan
Write-Host "Label: $Label" -ForegroundColor Cyan
Write-Host "Database: $DbName @ $($DbHost):$($DbPort)" -ForegroundColor Cyan
Write-Host "Output: $backupFile" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

& $pgDumpPath --host $DbHost --port $DbPort --username $DbUser --dbname $DbName --verbose --file $backupFile 2>&1

if ($LASTEXITCODE -ne 0) {
    Write-Host "WARNING: Pre-update backup FAILED (non-fatal, continuing)." -ForegroundColor Yellow
    if (Test-Path $backupFile) { Remove-Item $backupFile -Force }
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    exit 0
}

$fileInfo = Get-Item $backupFile
if ($fileInfo.Length -eq 0) {
    Write-Host "WARNING: Backup file is empty (non-fatal, continuing)." -ForegroundColor Yellow
    Remove-Item $backupFile -Force
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    exit 0
}

# Generate and store checksum
$hash = Get-FileHash -Path $backupFile -Algorithm SHA256
$hash.Hash | Out-File -FilePath $checksumFile -Encoding ascii

Write-Host "========================================" -ForegroundColor Green
Write-Host "PRE-UPDATE BACKUP COMPLETED SUCCESSFULLY" -ForegroundColor Green
Write-Host "File: $backupFile" -ForegroundColor Green
Write-Host "Size: $('{0:N2}' -f ($fileInfo.Length / 1MB)) MB" -ForegroundColor Green
Write-Host "SHA256: $($hash.Hash)" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green

Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue