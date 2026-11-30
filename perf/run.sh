#!/usr/bin/env bash
# Measures one deployment: k6 load test + latency probes (TTFB, cold first request).
#
#   perf/run.sh <label> <backend-url> [frontend-url]
#   perf/run.sh localhost http://localhost:5010 http://localhost:5011
#   perf/run.sh render    https://web-labs-backend.onrender.com https://web-labs-frontend.onrender.com
#   perf/run.sh vps       http://203.0.113.10:5010 http://203.0.113.10:5011
#
# Optional env: VUS (default 20), DURATION (default 30s), PROBES (default 30),
#               CLIENT_NOTE ("MacBook M1, Kyiv, Wi-Fi"), ADMIN_EMAIL, ADMIN_PASSWORD
#
# k6 is taken from PATH, otherwise from the grafana/k6 Docker image.
# Results: perf/results/<label>/{k6.json,ttfb.jsonl,env.json}; summary: perf/report.py
set -euo pipefail

LABEL="${1:?usage: run.sh <label> <backend-url> [frontend-url]}"
BACKEND="${2:?usage: run.sh <label> <backend-url> [frontend-url]}"
FRONT="${3:-}"

cd "$(dirname "$0")"
OUT="$PWD/results/$LABEL"
mkdir -p "$OUT"

VUS="${VUS:-20}"
DURATION="${DURATION:-30s}"

echo "== 1/3 test data"
./seed.sh "$BACKEND"

echo "== 2/3 latency probes (the first request to each URL is stored as cold)"
./ttfb.sh "$LABEL" "$BACKEND" "$FRONT"

echo "== 3/3 k6 load test: $VUS VUs, $DURATION"
if command -v k6 >/dev/null 2>&1; then
  k6 run \
    -e LABEL="$LABEL" -e BASE_URL="$BACKEND" -e FRONT_URL="$FRONT" \
    -e VUS="$VUS" -e DURATION="$DURATION" -e RESULTS_DIR="$OUT" \
    -e ADMIN_EMAIL="${ADMIN_EMAIL:-admin@library.com}" -e ADMIN_PASSWORD="${ADMIN_PASSWORD:-admin123}" \
    k6/load.js
else
  # inside the container "localhost" is the container itself
  docker_url() { echo "$1" | sed -e 's#//localhost#//host.docker.internal#' -e 's#//127\.0\.0\.1#//host.docker.internal#'; }
  docker run --rm -i \
    -v "$PWD/k6:/scripts:ro" -v "$OUT:/results" \
    -e LABEL="$LABEL" -e BASE_URL="$(docker_url "$BACKEND")" -e FRONT_URL="$(docker_url "$FRONT")" \
    -e VUS="$VUS" -e DURATION="$DURATION" -e RESULTS_DIR=/results \
    -e ADMIN_EMAIL="${ADMIN_EMAIL:-admin@library.com}" -e ADMIN_PASSWORD="${ADMIN_PASSWORD:-admin123}" \
    grafana/k6:latest run /scripts/load.js
fi

cat > "$OUT/env.json" <<EOF
{
  "label": "$LABEL",
  "date": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "backend": "$BACKEND",
  "frontend": "$FRONT",
  "vus": $VUS,
  "duration": "$DURATION",
  "client": "${CLIENT_NOTE:-unspecified}"
}
EOF

echo "== done: $OUT"
