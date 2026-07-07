#!/bin/bash
# IMS Platform - Pre-Update Backup Hook (Linux/macOS)
# Usage: ./pre-update-backup.sh [label]

set -e

LABEL="${1:-pre-update}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
DB_NAME="${DB_DATABASE:-ims_db}"
DB_USER="${DB_USERNAME:-postgres}"
DB_PASSWORD="${DB_PASSWORD:-}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"

if [ -z "$DB_PASSWORD" ]; then
  echo "ERROR: DB_PASSWORD environment variable is required"
  exit 1
fi

export PGPASSWORD="$DB_PASSWORD"

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
SAFE_LABEL=$(echo "$LABEL" | sed 's/[^a-zA-Z0-9_-]/_/g')
BACKUP_FILE="$BACKUP_DIR/ims_${SAFE_LABEL}_${TIMESTAMP}.sql"
CHECKSUM_FILE="${BACKUP_FILE}.sha256"

mkdir -p "$BACKUP_DIR"

echo "========================================"
echo "PRE-UPDATE BACKUP"
echo "Label: $LABEL"
echo "Database: $DB_NAME @ $DB_HOST:$DB_PORT"
echo "Output: $BACKUP_FILE"
echo "========================================"

pg_dump --host "$DB_HOST" --port "$DB_PORT" --username "$DB_USER" --dbname "$DB_NAME" --verbose --file "$BACKUP_FILE"

if [ $? -ne 0 ]; then
  echo "ERROR: Pre-update backup FAILED!"
  rm -f "$BACKUP_FILE"
  unset PGPASSWORD
  exit 1
fi

if [ ! -s "$BACKUP_FILE" ]; then
  echo "ERROR: Backup file is empty!"
  rm -f "$BACKUP_FILE"
  unset PGPASSWORD
  exit 1
fi

# Generate checksum
sha256sum "$BACKUP_FILE" | cut -d' ' -f1 > "$CHECKSUM_FILE"

echo "========================================"
echo "PRE-UPDATE BACKUP COMPLETED SUCCESSFULLY"
echo "File: $BACKUP_FILE"
echo "Size: $(du -h "$BACKUP_FILE" | cut -f1)"
echo "SHA256: $(cat "$CHECKSUM_FILE")"
echo "========================================"

unset PGPASSWORD
