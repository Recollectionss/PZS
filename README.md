# Web Labs — бібліотека ігор

Лабораторні з вебтехнологій: каталог ігор з особистою бібліотекою, реєстрацією та входом (email або Google) і роллю адміністратора.

**Стек:** NestJS, PostgreSQL, Next.js, Docker.

## Що де лежить

| Шлях | Що там |
|---|---|
| `backend/src/modules/` | модулі бекенду: `auth`, `user`, `game`, `library`, `postgres` (міграції та сидери), `web` (SSR-сторінки) |
| `backend/views/` | HTML-шаблони SSR (Handlebars) |
| `frontend/app/` | сторінки Next.js |
| `frontend/components/`, `frontend/lib/` | спільні компоненти та клієнт API |
| `perf/` | скрипти вимірювання продуктивності та результати |
| `docs/deployment.md` | як розгорнути (localhost, Render, VPS) |
| `docs/performance-report.md` | звіт про продуктивність |
| `.github/workflows/` | CI/CD |
| `Docker-compose.dev.yml` | середовище розробки |
| `Docker-compose.yml`, `render.yaml` | production та Render |

## Запуск для розробки

```bash
cp backend/example.env backend/.env
```

Заповнити значення в `backend/.env`, потім:

```bash
docker compose -f Docker-compose.dev.yml up
```

## Адреси

| Що | URL |
|---|---|
| Фронтенд | http://localhost:5011 |
| SSR-сторінки | http://localhost:5010 (`/`, `/games`, `/auth/login`, `/cabinet`) |
| REST API | http://localhost:5010/api |
| Swagger | http://localhost:5010/api/docs |
