#!/usr/bin/env bash
# Sequential latency probes with curl timing: DNS, TCP connect, TLS, TTFB, total.
# The first request to each URL is stored with "cold": true. For a real cold start (e.g. a
# sleeping Render free instance) run this script after the service was idle for 15+ minutes.
#
#   perf/ttfb.sh <label> <backend-url> [frontend-url]
set -euo pipefail

LABEL="${1:?usage: ttfb.sh <label> <backend-url> [frontend-url]}"
BACKEND="${2%/}"
FRONT="${3:-}"
FRONT="${FRONT%/}"
PROBES="${PROBES:-30}"

cd "$(dirname "$0")"
OUT="results/$LABEL/ttfb.jsonl"
mkdir -p "results/$LABEL"
: > "$OUT"

targets=(
  "backend|$BACKEND/"
  "backend|$BACKEND/games"
  "backend|$BACKEND/api/game?limit=20"
)
if [ -n "$FRONT" ]; then
  targets+=("frontend|$FRONT/" "frontend|$FRONT/games")
fi

record() { # reads curl's %{json} from stdin, appends one JSON line to $OUT
  python3 -c '
import json, sys
url, cold, kind = sys.argv[1], sys.argv[2] == "true", sys.argv[3]
try:
    d = json.load(sys.stdin)
except Exception:
    d = {}
t = lambda k: d.get(k, 0) or 0
print(json.dumps({
    "kind": kind,
    "url": url,
    "cold": cold,
    "status": d.get("response_code"),
    "dns_ms": round(t("time_namelookup") * 1000, 1),
    "connect_ms": round((t("time_connect") - t("time_namelookup")) * 1000, 1),
    "tls_ms": round(max(t("time_appconnect") - t("time_connect"), 0) * 1000, 1),
    "ttfb_ms": round(t("time_starttransfer") * 1000, 1),
    "total_ms": round(t("time_total") * 1000, 1),
    "bytes": d.get("size_download"),
}))
' "$1" "$2" "$3" >> "$OUT"
}

for target in "${targets[@]}"; do
  kind="${target%%|*}"
  url="${target#*|}"
  for i in $(seq 1 "$PROBES"); do
    cold=false
    [ "$i" -eq 1 ] && cold=true
    # %{json} needs curl >= 7.70; a failed request still produces a line (status 0)
    curl -s -o /dev/null --max-time 60 -w '%{json}' "$url" | record "$url" "$cold" "$kind" || true
  done
  echo "  probed $url"
done
