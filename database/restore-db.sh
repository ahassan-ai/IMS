#!/bin/bash
# IMS Platform - PostgreSQL Restore Script (Linux/macOS)
# Usage: ./restore-db.sh backups/ims_db_backup_YYYYMMDD_HHMMSS.sql

set -e

if [ -z "$1" ]; then
    echo "Usage: ./restore-db.sh <backup-file>"
    exit 1
fi

BACKUP_FILE="$1"
DB_NAME="${DB_DATABASE:-ims_db}"
DB_USER="${DB_USERNAME:-postgres}"
DB_PASSWORD="${DB_PASSWORD:-P@ssw0rd123}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"

export PGPASSWORD="$DB_PASSWORD"

if [ ! -f "$BACKUP_FILE" ]; then
    echo "Backup file not found: $BACKUP_FILE"
    exit 1
fi

read -p "WARNING: This will overwrite database '$DB_NAME'. Type 'yes' to continue: " confirm
if [ "$confirm" != "yes" ]; then
    echo "Restore cancelled."
    exit 0
fi

echo "Dropping and recreating database $DB_NAME..."
psql --host "$DB_HOST" --port "$DB_PORT" --username "$DB_USER" --dbname postgres -c "DROP DATABASE IF EXISTS $DB_NAME; CREATE DATABASE $DB_NAME;"

echo "Restoring from $BACKUP_FILE..."
psql --host "$DB_HOST" --port "$DB_PORT" --username "$DB_USER" --dbname "$DB_NAME" --file "$BACKUP_FILE"

echo "Restore completed successfully!"

# Update certificate statuses: mark active certs with past expiry as expired
echo "Updating certificate statuses..."
psql --host "$DB_HOST" --port "$DB_PORT" --username "$DB_USER" --dbname "$DB_NAME" -c 'UPDATE "organization_certificates" SET "status" = '\''expired'\'' WHERE "status" = '\''active'\'' AND "expiryDate" IS NOT NULL AND "expiryDate" < CURRENT_DATE;'

if [ $? -eq 0 ]; then
    echo "Certificate statuses updated successfully!"
else
    echo "Warning: Failed to update certificate statuses"
fi
