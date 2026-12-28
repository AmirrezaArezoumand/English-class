#!/usr/bin/env bash
# Daily dump in pg_restore's custom format. Copy ./backups to another machine as well.
set -uo pipefail
while true; do
  file="/backups/english-$(date +%F-%H%M).dump"
  if pg_dump -Fc -f "$file.part"; then
    mv "$file.part" "$file"
    echo "backup written: $file"
    find /backups -name 'english-*.dump' -mtime +14 -delete
    sleep 86400
  else
    rm -f "$file.part"
    echo "backup failed; retrying in one hour" >&2
    sleep 3600
  fi
done
