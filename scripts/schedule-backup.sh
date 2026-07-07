#!/bin/bash
# IMS Platform - Schedule Database Backups (Linux crontab)
# Run this script to add a daily cron job for database backups

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKUP_SCRIPT="$SCRIPT_DIR/../database/backup-db.sh"
CRON_SCHEDULE="0 2 * * *"  # Daily at 2:00 AM

# Make sure the backup script is executable
chmod +x "$BACKUP_SCRIPT"

# Add to crontab (preserving existing entries)
(crontab -l 2>/dev/null | grep -v "$BACKUP_SCRIPT"; echo "$CRON_SCHEDULE $BACKUP_SCRIPT") | crontab -

echo "✅ Daily backup scheduled via crontab: $CRON_SCHEDULE"
echo "   Script: $BACKUP_SCRIPT"
echo ""
echo "To verify: crontab -l"
