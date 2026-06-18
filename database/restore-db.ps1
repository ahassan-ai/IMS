# IMS Platform - PostgreSQL Restore Script
# Usage: ./restore-db.ps1 -BackupFile "backups/ims_db_backup_YYYYMMDD_HHMMSS.sql"

param(
    [Parameter(Mandatory = $true)]
    [string]$BackupFile,
    [string]$DbName = $env:DB_DATABASE,
    [string]$DbUser = $env:DB_USERNAME,
    [string]$DbPassword = $env:DB_PASSWORD,
    [string]$DbHost = $env:DB_HOST,
    [string]$DbPort = $env:DB_PORT
)

# Defaults
if (-not $DbName) { $DbName = "ims_db" }
if (-not $DbUser) { $DbUser = "postgres" }
if (-not $DbPassword) { $DbPassword = "P@ssw0rd123" }
if (-not $DbHost) { $DbHost = "localhost" }
if (-not $DbPort) { $DbPort = "5432" }

$env:PGPASSWORD = $DbPassword

if (-not (Test-Path $BackupFile)) {
    Write-Host "Backup file not found: $BackupFile" -ForegroundColor Red
    exit 1
}

Write-Host "WARNING: This will overwrite database '$DbName'. Are you sure?" -ForegroundColor Yellow
$confirm = Read-Host "Type 'yes' to continue"
if ($confirm -ne 'yes') {
    Write-Host "Restore cancelled." -ForegroundColor Cyan
    exit 0
}

$psqlPath = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
if (-not (Test-Path $psqlPath)) {
    $psqlPath = "psql"
}

Write-Host "Dropping and recreating database $DbName..." -ForegroundColor Cyan
& $psqlPath --host $DbHost --port $DbPort --username $DbUser --dbname postgres -c "DROP DATABASE IF EXISTS $DbName; CREATE DATABASE $DbName;"

if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to recreate database!" -ForegroundColor Red
    exit 1
}

Write-Host "Restoring from $BackupFile..." -ForegroundColor Cyan
& $psqlPath --host $DbHost --port $DbPort --username $DbUser --dbname $DbName --file $BackupFile

if ($LASTEXITCODE -eq 0) {
    Write-Host "Restore completed successfully!" -ForegroundColor Green
} else {
    Write-Host "Restore failed!" -ForegroundColor Red
    exit 1
}
