#!/bin/bash
# Runs on the Postgres container's FIRST start (via docker-entrypoint-initdb.d).
# Applies schema.sql, then every migration in numeric order.
set -e

echo "==> Applying schema.sql"
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -f /db/schema.sql

echo "==> Applying migrations"
# 001_*.sql .. 006_*.sql — the numeric prefixes make the glob order correct.
for f in /db/migrations/*.sql; do
  echo "    -> $f"
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -f "$f"
done

echo "==> Database initialised."
# Note: test_data.sql is intentionally NOT run here (dev seed only).