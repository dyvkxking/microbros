#!/bin/bash
set -e
DATABASE_URL="${DATABASE_URL}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/balas_ai_${TIMESTAMP}.sql"
mkdir -p "${BACKUP_DIR}"
pg_dump "${DATABASE_URL}" > "${BACKUP_FILE}"
gzip "${BACKUP_FILE}"
echo "Backup: ${BACKUP_FILE}.gz"
