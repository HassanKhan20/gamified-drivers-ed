#!/bin/sh
# Container entrypoint. With backups configured: restore the database from the
# replica if the disk is empty, then run the app under Litestream so every
# write is shipped off-site. Without them: refuse to start in production
# unless GOODLANE_ALLOW_NO_BACKUP=1 (records must survive 3 years, 16 TAC §84).
set -eu
DB="${APEX_DB_PATH:-/data/apex.db}"
APP="uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-10000} --proxy-headers --forwarded-allow-ips=*"

if [ -n "${LITESTREAM_BUCKET:-}" ]; then
  if [ ! -f "$DB" ]; then
    echo "start: no local database; restoring from replica if one exists"
    litestream restore -config deploy/litestream.yml -if-replica-exists "$DB"
  fi
  exec litestream replicate -config deploy/litestream.yml -exec "$APP"
fi

if [ "${APEX_ENV:-production}" != "development" ] && [ "${GOODLANE_ALLOW_NO_BACKUP:-0}" != "1" ]; then
  echo "start: LITESTREAM_BUCKET is not set; refusing to run production without off-site backups." >&2
  echo "start: set the LITESTREAM_* variables (docs/deploy.md) or GOODLANE_ALLOW_NO_BACKUP=1." >&2
  exit 1
fi
exec $APP
