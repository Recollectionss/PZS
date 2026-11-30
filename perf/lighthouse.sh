#!/usr/bin/env bash
# Lighthouse (performance category) for the main pages of one deployment.
# Needs Chrome/Chromium: install Chrome, or point CHROME_PATH at any Chromium binary.
#
#   perf/lighthouse.sh <label> <backend-url> [frontend-url]
#
# For public servers you can also use https://pagespeed.web.dev and copy the numbers into the report.
set -euo pipefail

LABEL="${1:?usage: lighthouse.sh <label> <backend-url> [frontend-url]}"
BACKEND="${2%/}"
FRONT="${3:-}"
FRONT="${FRONT%/}"

cd "$(dirname "$0")"
OUT="results/$LABEL"
mkdir -p "$OUT"

if [ -z "${CHROME_PATH:-}" ] && [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]; then
  export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
fi

pages=("backend-main|$BACKEND/" "backend-games|$BACKEND/games")
if [ -n "$FRONT" ]; then
  pages+=("frontend-main|$FRONT/" "frontend-games|$FRONT/games")
fi

for page in "${pages[@]}"; do
  name="${page%%|*}"
  url="${page#*|}"
  echo "  lighthouse $url"
  npx --yes lighthouse "$url" \
    --only-categories=performance \
    --output=json --output-path="$OUT/lighthouse-$name.json" \
    --chrome-flags="--headless=new --no-sandbox" --quiet
done
