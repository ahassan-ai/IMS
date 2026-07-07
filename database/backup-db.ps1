# IMS Platform - PostgreSQL Backup Script
# Usage: ./backup-db.ps1 [backup-dir] [-SkipVerification]

param(
    [string]$BackupDir = "./backups",
    [string]$DbName = $env:DB_DATABASE,
    [string]$DbUser = $env:DB_USERNAME,
    [string]$DbPassword = $env:DB_PASSWORD,
    [string]$DbHost = $env:DB_HOST,
    [string]$DbPort = $env:DB_PORT,
    [switch]$SkipVerification
)

# Defaults
if (-not $DbName) { $DbName = "ims_db" }
if (-not $DbUser) { $DbUser = "postgres" }
if (-not $DbPassword) { Write-Host "ERROR: DB_PASSWORD environment variable is required" -ForegroundColor Red; exit 1 }
if (-not $DbHost) { $DbHost = "localhost" }
if (-not $DbPort) { $DbPort = "5432" }

$env:PGPASSWORD = $DbPassword

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupFile = Join-Path $BackupDir "ims_db_backup_$timestamp.sql"
$checksumFile = "$backupFile.sha256"

if (-not (Test-Path $BackupDir)) {
    New-Item -ItemType Directory -Path $BackupDir | Out-Null
}

Write-Host "Creating backup of $DbName..." -ForegroundColor Cyan

# Auto-detect pg_dump path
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

# Check if pg_dump is available
$canRun = $false
try {
    $null = Get-Command $pgDumpPath -ErrorAction Stop
    $canRun = $true
} catch {
    try {
        $null = Get-Command "pg_dump" -ErrorAction Stop
        $pgDumpPath = "pg_dump"
        $canRun = $true
    } catch {
        Write-Host "ERROR: pg_dump not found. Please ensure PostgreSQL is installed and in PATH." -ForegroundColor Red
        Write-Host "Install from: https://www.postgresql.org/download/" -ForegroundColor Yellow
        exit 1
    }
}

# Run backup with verbose progress
Write-Host "Backing up to: $backupFile" -ForegroundColor Cyan
& $pgDumpPath --host $DbHost --port $DbPort --username $DbUser --dbname $DbName --verbose --file $backupFile 2>&1

if ($LASTEXITCODE -ne 0) {
    Write-Host "Backup failed with exit code $LASTEXITCODE" -ForegroundColor Red
    if (Test-Path $backupFile) { Remove-Item $backupFile -Force }
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    exit 1
}

# Verify backup file exists and has content
if (-not (Test-Path $backupFile)) {
    Write-Host "ERROR: Backup file was not created" -ForegroundColor Red
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    exit 1
}

$fileInfo = Get-Item $backupFile
if ($fileInfo.Length -eq 0) {
    Write-Host "ERROR: Backup file is empty" -ForegroundColor Red
    Remove-Item $backupFile -Force
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    exit 1
}

# Generate SHA-256 checksum for file integrity verification
$hash = Get-FileHash -Path $backupFile -Algorithm SHA256
$hash.Hash | Out-File -FilePath $checksumFile -Encoding ascii
Write-Host "Checksum: $($hash.Hash)" -ForegroundColor Cyan

# Verify backup by checking for valid SQL header
$firstLine = Get-Content $backupFile -TotalCount 1
if ($firstLine -notmatch '^--') {
    Write-Host "WARNING: Backup file may not be a valid SQL dump (missing SQL header)" -ForegroundColor Yellow
}

Write-Host "Backup created successfully:" -ForegroundColor Green
Write-Host "  File: $backupFile" -ForegroundColor Green
Write-Host "  Size: $('{0:N2}' -f ($fileInfo.Length / 1MB)) MB" -ForegroundColor Green
Write-Host "  Hash: $($hash.Hash)" -ForegroundColor Green

# Keep only last 10 backups
Get-ChildItem -Path $BackupDir -Filter "ims_db_backup_*.sql" |
    Sort-Object CreationTime -Descending |
    Select-Object -Skip 10 |
    ForEach-Object {
        $oldFile = $_.FullName
        $oldChecksum = "$oldFile.sha256"
        Remove-Item $oldFile -Force
        if (Test-Path $oldChecksum) { Remove-Item $oldChecksum -Force }
    }

Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
