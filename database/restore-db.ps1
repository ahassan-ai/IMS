# IMS Platform - PostgreSQL Restore Script
# Usage: ./restore-db.ps1 -BackupFile "backups/ims_db_backup_YYYYMMDD_HHMMSS.sql" [-Force]

param(
    [Parameter(Mandatory = $true)]
    [string]$BackupFile,
    [string]$DbName = $env:DB_DATABASE,
    [string]$DbUser = $env:DB_USERNAME,
    [string]$DbPassword = $env:DB_PASSWORD,
    [string]$DbHost = $env:DB_HOST,
    [string]$DbPort = $env:DB_PORT,
    [switch]$Force
)

# Defaults
if (-not $DbName) { $DbName = "ims_db" }
if (-not $DbUser) { $DbUser = "postgres" }
if (-not $DbPassword) { Write-Host "ERROR: DB_PASSWORD environment variable is required" -ForegroundColor Red; exit 1 }
if (-not $DbHost) { $DbHost = "localhost" }
if (-not $DbPort) { $DbPort = "5432" }

$env:PGPASSWORD = $DbPassword

if (-not (Test-Path $BackupFile)) {
    Write-Host "Backup file not found: $BackupFile" -ForegroundColor Red
    exit 1
}

# Verify checksum if available
$checksumFile = "$BackupFile.sha256"
if (Test-Path $checksumFile) {
    Write-Host "Verifying backup integrity (SHA-256)..." -ForegroundColor Cyan
    $storedHash = (Get-Content $checksumFile).Trim()
    $computedHash = (Get-FileHash -Path $BackupFile -Algorithm SHA256).Hash
    if ($storedHash -ne $computedHash) {
        Write-Host "ERROR: Backup file integrity check FAILED! The file may be corrupted." -ForegroundColor Red
        Write-Host "  Stored hash:   $storedHash" -ForegroundColor Red
        Write-Host "  Computed hash: $computedHash" -ForegroundColor Red
        exit 1
    }
    Write-Host "Integrity check passed!" -ForegroundColor Green
} else {
    Write-Host "WARNING: No checksum file found. Skipping integrity verification." -ForegroundColor Yellow
}

# Check file size
$fileInfo = Get-Item $BackupFile
if ($fileInfo.Length -eq 0) {
    Write-Host "ERROR: Backup file is empty" -ForegroundColor Red
    exit 1
}
Write-Host "Backup file size: $('{0:N2}' -f ($fileInfo.Length / 1MB)) MB" -ForegroundColor Cyan

# Validate it's a SQL dump
$firstLine = Get-Content $BackupFile -TotalCount 1
if ($firstLine -notmatch '^--') {
    Write-Host "WARNING: File does not appear to be a valid SQL backup" -ForegroundColor Yellow
}

if (-not $Force) {
    Write-Host "WARNING: This will overwrite database '$DbName'. All data will be lost." -ForegroundColor Yellow
    $confirm = Read-Host "Type 'yes' to continue"
    if ($confirm -ne 'yes') {
        Write-Host "Restore cancelled." -ForegroundColor Cyan
        Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
        exit 0
    }
}

# Auto-detect psql path
$psqlPath = "psql"
$possiblePaths = @(
    "C:\Program Files\PostgreSQL\18\bin\psql.exe",
    "C:\Program Files\PostgreSQL\17\bin\psql.exe",
    "C:\Program Files\PostgreSQL\16\bin\psql.exe",
    "C:\Program Files\PostgreSQL\15\bin\psql.exe",
    "$env:ProgramFiles\PostgreSQL\18\bin\psql.exe",
    "$env:ProgramFiles\PostgreSQL\17\bin\psql.exe",
    "${env:ProgramFiles(x86)}\PostgreSQL\18\bin\psql.exe",
    "${env:ProgramFiles(x86)}\PostgreSQL\17\bin\psql.exe"
)
foreach ($p in $possiblePaths) {
    if (Test-Path $p) { $psqlPath = $p; break }
}

# Verify psql availability
try {
    $null = Get-Command $psqlPath -ErrorAction Stop
} catch {
    try {
        $null = Get-Command "psql" -ErrorAction Stop
        $psqlPath = "psql"
    } catch {
        Write-Host "ERROR: psql not found. Please ensure PostgreSQL is installed and in PATH." -ForegroundColor Red
        exit 1
    }
}

# Terminate existing connections to the database
Write-Host "Terminating existing connections to $DbName..." -ForegroundColor Cyan
& $psqlPath --host $DbHost --port $DbPort --username $DbUser --dbname postgres -c "SELECT pg_terminate_backend(pg_stat_activity.pid) FROM pg_stat_activity WHERE pg_stat_activity.datname = '$DbName' AND pid <> pg_backend_pid();" 2>&1 | Out-Null

Write-Host "Dropping and recreating database $DbName..." -ForegroundColor Cyan
& $psqlPath --host $DbHost --port $DbPort --username $DbUser --dbname postgres -c "DROP DATABASE IF EXISTS $DbName;" -c "CREATE DATABASE $DbName;"

if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to recreate database!" -ForegroundColor Red
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    exit 1
}

Write-Host "Restoring from $BackupFile..." -ForegroundColor Cyan
& $psqlPath --host $DbHost --port $DbPort --username $DbUser --dbname $DbName --file $BackupFile 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "Restore completed successfully!" -ForegroundColor Green

    # Post-restore: update certificate statuses
    Write-Host "Updating certificate statuses..." -ForegroundColor Cyan
    & $psqlPath --host $DbHost --port $DbPort --username $DbUser --dbname $DbName --% -c "UPDATE ""organization_certificates"" SET ""status"" = 'expired' WHERE ""status"" = 'active' AND ""expiryDate"" IS NOT NULL AND ""expiryDate""::date < CURRENT_DATE;"

    if ($LASTEXITCODE -eq 0) {
        Write-Host "Certificate statuses updated successfully!" -ForegroundColor Green
    } else {
        Write-Host "Warning: Failed to update certificate statuses" -ForegroundColor Yellow
    }

    # Post-restore: update NCR statuses past due
    Write-Host "Updating overdue NCR statuses..." -ForegroundColor Cyan
    & $psqlPath --host $DbHost --port $DbPort --username $DbUser --dbname $DbName --% -c "UPDATE ""ncrs"" SET ""status"" = 'overdue' WHERE ""status"" = 'open' AND ""dueDate"" IS NOT NULL AND ""dueDate""::date < CURRENT_DATE;"

    if ($LASTEXITCODE -eq 0) {
        Write-Host "NCR statuses updated successfully!" -ForegroundColor Green
    } else {
        Write-Host "Warning: Failed to update NCR statuses" -ForegroundColor Yellow
    }
} else {
    Write-Host "Restore failed!" -ForegroundColor Red
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    exit 1
}

Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
