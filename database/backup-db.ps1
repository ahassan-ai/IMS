# IMS Platform - PostgreSQL Backup Script
# Usage: ./backup-db.ps1 [backup-dir]

param(
    [string]$BackupDir = "./backups",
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

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupFile = Join-Path $BackupDir "ims_db_backup_$timestamp.sql"

if (-not (Test-Path $BackupDir)) {
    New-Item -ItemType Directory -Path $BackupDir | Out-Null
}

Write-Host "Creating backup of $DbName..." -ForegroundColor Cyan

$pgDumpPath = "C:\Program Files\PostgreSQL\18\bin\pg_dump.exe"
if (-not (Test-Path $pgDumpPath)) {
    $pgDumpPath = "pg_dump"
}

& $pgDumpPath --host $DbHost --port $DbPort --username $DbUser --dbname $DbName --verbose --file $backupFile

if ($LASTEXITCODE -eq 0) {
    Write-Host "Backup created successfully: $backupFile" -ForegroundColor Green
    
    # Keep only last 10 backups
    Get-ChildItem -Path $BackupDir -Filter "ims_db_backup_*.sql" | 
        Sort-Object CreationTime -Descending | 
        Select-Object -Skip 10 | 
        Remove-Item -Force
} else {
    Write-Host "Backup failed!" -ForegroundColor Red
    exit 1
}
