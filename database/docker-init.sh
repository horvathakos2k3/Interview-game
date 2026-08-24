#!/bin/bash
# Runs on the Postgres container's FIRST start (via docker-entrypoint-initdb.d).
# Applies ONLY schema.sql — the starting state of an empty database.
# Migrations are applied by the backend on boot (see src/db/migrator.js), so
# they run consistently everywhere: local compose, managed Postgres, PaaS.
set -e

echo "==> Applying schema.sql"
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -f /db/schema.sql

echo "==> Base schema applied. Migrations will run when the API starts."
# Note: test_data.sql is intentionally NOT run here (dev seed only).