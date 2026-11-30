#!/usr/bin/env bash
# Makes sure the backend has at least MIN_GAMES games (default 100), so that every server is
# measured on the same data set. Uses the admin account; does nothing if there is enough data.
#
#   perf/seed.sh <backend-url>
set -euo pipefail

BACKEND="${1:?usage: seed.sh <backend-url>}"
BACKEND="${BACKEND%/}"
MIN_GAMES="${MIN_GAMES:-100}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@library.com}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-admin123}"

total=$(curl -s --max-time 60 "$BACKEND/api/game?limit=1" | python3 -c 'import sys,json; print(json.load(sys.stdin)["total"])')
echo "  games on the server: $total (need $MIN_GAMES)"
[ "$total" -ge "$MIN_GAMES" ] && exit 0

token=$(curl -s --max-time 60 -X POST "$BACKEND/api/auth/sign-in" -H 'Content-Type: application/json' \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}" \
  | python3 -c 'import sys,json; print(json.load(sys.stdin)["accessToken"])')

for i in $(seq $((total + 1)) "$MIN_GAMES"); do
  curl -s -o /dev/null --max-time 60 -X POST "$BACKEND/api/game" \
    -H 'Content-Type: application/json' -H "Authorization: Bearer $token" \
    -d "{\"title\":\"Load test game $i\",\"description\":\"Generated for the performance test\",\"releaseDate\":\"20$((10 + i % 15))-0$((1 + i % 9))-15\"}"
done
echo "  seeded up to $MIN_GAMES games"
