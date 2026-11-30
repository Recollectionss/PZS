#!/bin/sh
set -e

# Apply DB migrations (retry while the database is still starting)
if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  i=0
  until node_modules/.bin/sequelize-cli db:migrate; do
    i=$((i + 1))
    if [ "$i" -ge 15 ]; then
      echo "Migrations failed after $i attempts" >&2
      exit 1
    fi
    echo "Database not ready, retrying in 3s ($i/15)..."
    sleep 3
  done
fi

# Optional: create the admin user (ADMIN_EMAIL / ADMIN_PASSWORD)
if [ "${RUN_SEED:-false}" = "true" ]; then
  node_modules/.bin/sequelize-cli db:seed:all
fi

exec "$@"
