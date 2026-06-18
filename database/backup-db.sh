#!/bin/bash
# IMS Platform - PostgreSQL Backup Script (Linux/macOS)
# Usage: ./backup-db.sh [backup-dir]

set -e

BACKUP_DIR="${1:-./backups}"
DB_NAME="${DB_DATABASE:-ims_db}"
DB_USER="${DB_USERNAME:-postgres}"
DB_PASSWORD="${DB_PASSWORD:-P@ssw0rd123}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"

export PGPASSWORD="$DB_PASSWORD"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/ims_db_backup_$TIMESTAMP.sql"

mkdir -p "$BACKUP_DIR"

echo "Creating backup of $DB_NAME..."
pg_dump --host "$DB_HOST" --port "$DB_PORT" --username "$DB_USER" --dbname "$DB_NAME" --verbose --file "$BACKUP_FILE"

echo "Backup created successfully: $BACKUP_FILE"

# Keep only last 10 backups
ls -t "$BACKUP_DIR"/ims_db_backup_*.sql | tail -n +11 | xargs -r rm
