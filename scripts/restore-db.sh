#!/usr/bin/env bash
set -euo pipefail

DUMP_FILE="${1:-}"
TARGET_URL="${2:-${DATABASE_URL:-}}"

if [[ -z "$DUMP_FILE" || ! -f "$DUMP_FILE" ]]; then
  echo "Usage: $0 <backup.dump> [target_database_url]" >&2
  exit 1
fi

if [[ -z "$TARGET_URL" ]]; then
  echo "ERROR: TARGET_URL or DATABASE_URL must be set." >&2
  exit 1
fi

pg_restore --clean --if-exists --no-owner --no-privileges --dbname="$TARGET_URL" "$DUMP_FILE"
echo "Restored $DUMP_FILE successfully."
