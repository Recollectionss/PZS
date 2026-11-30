#!/usr/bin/env python3
"""Turns perf/results/<label>/* into markdown tables for the report.

    python3 perf/report.py            # all labels found in perf/results
    python3 perf/report.py localhost render vps
"""
import json
import statistics
import sys
from pathlib import Path

RESULTS = Path(__file__).parent / "results"
labels = sys.argv[1:] or sorted(p.name for p in RESULTS.iterdir() if p.is_dir())


def load(label, name):
    path = RESULTS / label / name
    return path if path.exists() else None


def pct(values, p):
    values = sorted(values)
    if not values:
        return None
    k = (len(values) - 1) * p / 100
    lo, hi = int(k), min(int(k) + 1, len(values) - 1)
    return values[lo] + (values[hi] - values[lo]) * (k - lo)


def fmt(v, digits=0):
    return "n/a" if v is None else f"{v:.{digits}f}"


def table(header, rows):
    out = ["| " + " | ".join(header) + " |", "|" + "|".join("---" for _ in header) + "|"]
    out += ["| " + " | ".join(str(c) for c in r) + " |" for r in rows]
    return "\n".join(out)


envs, probes, k6s = {}, {}, {}
for label in labels:
    if p := load(label, "env.json"):
        envs[label] = json.loads(p.read_text())
    if p := load(label, "ttfb.jsonl"):
        probes[label] = [json.loads(l) for l in p.read_text().splitlines() if l.strip()]
    if p := load(label, "k6.json"):
        k6s[label] = json.loads(p.read_text())

out = []

# ---- environment
out.append("### Умови вимірювання\n")
out.append(table(
    ["Сервер", "Дата (UTC)", "Backend", "Frontend", "VUs", "Тривалість", "Клієнт"],
    [[l, e.get("date", ""), e.get("backend", ""), e.get("frontend") or "-", e.get("vus", ""),
      e.get("duration", ""), e.get("client", "")] for l, e in envs.items()],
))

# ---- latency probes
if probes:
    out.append("\n### Затримка одиночних запитів (curl, послідовно)\n")
    keys = []
    for rows_ in probes.values():
        for r in rows_:
            key = (r["kind"], "/" + r["url"].split("/", 3)[3] if r["url"].count("/") >= 3 else "/")
            if key not in keys:
                keys.append(key)
    rows = []
    for kind, path in keys:
        for label, items in probes.items():
            sel = [r for r in items if r["kind"] == kind and r["status"] == 200
                   and ("/" + r["url"].split("/", 3)[3] if r["url"].count("/") >= 3 else "/") == path]
            if not sel:
                continue
            cold = [r for r in sel if r["cold"]]
            warm = [r["ttfb_ms"] for r in sel if not r["cold"]]
            total = [r["total_ms"] for r in sel if not r["cold"]]
            rows.append([
                f"{kind} `{path}`", label,
                fmt(cold[0]["ttfb_ms"]) if cold else "n/a",
                fmt(statistics.median(warm)) if warm else "n/a",
                fmt(pct(warm, 95)),
                fmt(statistics.median(total)) if total else "n/a",
                fmt(statistics.mean(r["bytes"] or 0 for r in sel) / 1024, 1),
            ])
    out.append(table(
        ["Ендпойнт", "Сервер", "1-й запит TTFB, мс", "TTFB медіана, мс", "TTFB p95, мс",
         "Повний час медіана, мс", "Розмір, КБ"], rows))

# ---- k6
if k6s:
    out.append("\n### Навантаження (k6)\n")
    rows = []
    for label, s in k6s.items():
        t = s["total"]
        rows.append([
            label, s["vus"], s["duration"],
            fmt(t["requests"]["count"]), fmt(t["requests"]["rate"], 1),
            fmt(t["duration"]["med"], 1), fmt(t["duration"]["p(95)"], 1), fmt(t["duration"]["p(99)"], 1),
            f'{t["failed"]["rate"] * 100:.2f}%' if t.get("failed") else "n/a",
        ])
    out.append(table(
        ["Сервер", "VUs", "Тривалість", "Запитів", "RPS", "Медіана, мс", "p95, мс", "p99, мс", "Помилки"], rows))

    names = list(next(iter(k6s.values()))["endpoints"].keys())
    out.append("\n#### По ендпойнтах: медіана / p95 / p99, мс\n")
    rows = []
    for name in names:
        row = [f"`{name}`"]
        for label in k6s:
            e = k6s[label]["endpoints"].get(name, {}).get("duration")
            row.append("n/a" if not e else f'{e["med"]:.0f} / {e["p(95)"]:.0f} / {e["p(99)"]:.0f}')
        rows.append(row)
    out.append(table(["Запит"] + list(k6s), rows))

# ---- lighthouse (optional)
lh_rows = []
for label in labels:
    for f in sorted((RESULTS / label).glob("lighthouse-*.json")):
        d = json.loads(f.read_text())
        a = d["audits"]
        lh_rows.append([
            label, f.stem.replace("lighthouse-", ""),
            round(d["categories"]["performance"]["score"] * 100),
            a["first-contentful-paint"]["displayValue"], a["largest-contentful-paint"]["displayValue"],
            a["total-blocking-time"]["displayValue"], a["cumulative-layout-shift"]["displayValue"],
            a["speed-index"]["displayValue"],
        ])
if lh_rows:
    out.append("\n### Lighthouse (performance)\n")
    out.append(table(["Сервер", "Сторінка", "Оцінка", "FCP", "LCP", "TBT", "CLS", "Speed Index"], lh_rows))

text = "\n".join(out) + "\n"
print(text)
(RESULTS / "TABLES.md").write_text(text)
print(f"(saved to {RESULTS / 'TABLES.md'})", file=sys.stderr)
