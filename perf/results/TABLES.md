### Умови вимірювання

| Сервер | Дата (UTC) | Backend | Frontend | VUs | Тривалість | Клієнт |
|---|---|---|---|---|---|---|
| localhost | 2026-11-30T21:17:12Z | http://localhost:6010 | http://localhost:6011 | 20 | 30s | MacBook (Apple M1, 8 GB), Docker Desktop, k6 у контейнері, localhost |
| localhost-100vu | 2026-11-30T21:17:48Z | http://localhost:6010 | http://localhost:6011 | 100 | 30s | MacBook (Apple M1, 8 GB), Docker Desktop, k6 у контейнері, localhost |

### Затримка одиночних запитів (curl, послідовно)

| Ендпойнт | Сервер | 1-й запит TTFB, мс | TTFB медіана, мс | TTFB p95, мс | Повний час медіана, мс | Розмір, КБ |
|---|---|---|---|---|---|---|
| backend `/` | localhost | 3 | 3 | 6 | 3 | 1.8 |
| backend `/` | localhost-100vu | 7 | 2 | 7 | 2 | 1.8 |
| backend `/games` | localhost | 16 | 7 | 11 | 7 | 19.5 |
| backend `/games` | localhost-100vu | 11 | 5 | 6 | 5 | 19.5 |
| backend `/api/game?limit=20` | localhost | 3 | 5 | 6 | 5 | 4.8 |
| backend `/api/game?limit=20` | localhost-100vu | 5 | 5 | 8 | 5 | 4.8 |
| frontend `/` | localhost | 23 | 4 | 7 | 4 | 11.6 |
| frontend `/` | localhost-100vu | 15 | 4 | 4 | 4 | 11.6 |
| frontend `/games` | localhost | 5 | 4 | 5 | 4 | 12.2 |
| frontend `/games` | localhost-100vu | 4 | 3 | 5 | 3 | 12.2 |

### Навантаження (k6)

| Сервер | VUs | Тривалість | Запитів | RPS | Медіана, мс | p95, мс | p99, мс | Помилки |
|---|---|---|---|---|---|---|---|---|
| localhost | 20 | 30s | 14897 | 491.3 | 3.9 | 33.1 | 78.2 | 0.00% |
| localhost-100vu | 100 | 30s | 34981 | 1147.8 | 78.6 | 238.3 | 495.7 | 0.00% |

#### По ендпойнтах: медіана / p95 / p99, мс

| Запит | localhost | localhost-100vu |
|---|---|---|
| `api_list` | 4 / 33 / 99 | 98 / 317 / 623 |
| `api_search` | 5 / 36 / 79 | 98 / 267 / 472 |
| `api_filter` | 5 / 38 / 69 | 100 / 284 / 517 |
| `api_one` | 3 / 27 / 47 | 97 / 258 / 503 |
| `ssr_main` | 3 / 24 / 82 | 8 / 34 / 181 |
| `ssr_games` | 6 / 44 / 88 | 105 / 289 / 486 |
| `ssr_games_search` | 6 / 51 / 88 | 105 / 361 / 544 |
| `sign_in` | 72 / 162 / 195 | 176 / 576 / 634 |
| `front_main` | 2 / 13 / 38 | 2 / 20 / 102 |
| `front_games` | 1 / 8 / 27 | 2 / 14 / 47 |
