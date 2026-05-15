#!/bin/bash
set -e
BACKUP_FILE="$1"
gunzip -c "$BACKUP_FILE" | psql "${DATABASE_URL}"
echo "Restore complete"
