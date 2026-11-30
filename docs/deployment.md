# Розгортання (лабораторна №4)

Застосунок складається з трьох сервісів: **backend** (NestJS: REST API під `/api` + SSR-сторінки), **frontend** (Next.js) і **PostgreSQL**. Розгортаємо в трьох середовищах: localhost, Render (PaaS), VPS (Hetzner / DigitalOcean).

| Середовище | Як | Файли |
|---|---|---|
| localhost | `docker compose` | `Docker-compose.yml` |
| Render | Blueprint з репозиторію | `render.yaml` |
| VPS | образи з GHCR + `docker compose` по SSH | `Docker-compose.yml`, `.github/workflows/cd.yml` |

## 0. Ключі JWT (один раз)

```bash
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out jwt.pem
openssl rsa -pubout -in jwt.pem -out jwt.pub.pem
base64 < jwt.pem | tr -d '\n'       # -> JWT_PRIVATE_KEY
base64 < jwt.pub.pem | tr -d '\n'   # -> JWT_PUBLIC_KEY
```

Ключі передаються через змінні середовища, у образі їх немає. Файли `jwt*.pem` не комітимо.

## 1. localhost

```bash
cp .env.prod.example .env.prod      # заповнити POSTGRES_PASSWORD, JWT_PRIVATE_KEY, JWT_PUBLIC_KEY
docker compose --env-file .env.prod -f Docker-compose.yml up -d --build
```

- API і SSR: <http://localhost:5010> (`/`, `/games`, `/auth/login`, `/api/...`, Swagger `/api/docs`)
- Фронтенд: <http://localhost:5011>
- Адмін: `ADMIN_EMAIL` / `ADMIN_PASSWORD` з `.env.prod` (створюється сидером при старті, `RUN_SEED=true`).

Міграції виконуються автоматично при старті бекенду (`docker-entrypoint.sh`).
Dev-стек (`Docker-compose.dev.yml`) і production-стек не плутати: у dev код монтується з диска.

## 2. Render

1. Запушити репозиторій на GitHub.
2. Render Dashboard → **New → Blueprint** → обрати репозиторій. Render створить Postgres (`web-labs-db`) і два Docker-сервіси за `render.yaml`.
3. Заповнити змінні `sync: false`:
   - бекенд: `JWT_PRIVATE_KEY`, `JWT_PUBLIC_KEY`, `ADMIN_PASSWORD`, `FRONTEND_ORIGIN` (URL фронтенду), за потреби `GOOGLE_*`;
   - фронтенд: `NEXT_PUBLIC_API_URL` = `https://<backend>.onrender.com/api`.
4. Після першого деплою перевірити, що `FRONTEND_ORIGIN` і `NEXT_PUBLIC_API_URL` вказують на правильні адреси, і зробити Redeploy фронтенду (адреса API вшивається під час збірки).

Примітки:
- Безкоштовний тариф «засинає» після ~15 хв простою: перший запит після цього повільний (холодний старт), його потрібно виміряти окремо.
- Фронтенд і бекенд на різних `*.onrender.com` це різні сайти, тому cookie має `SameSite=None; Secure` (виставлено в `render.yaml`). Браузери з вимкненими сторонніми cookie (Safari, режим інкогніто) можуть не оновлювати сесію на фронтенді; SSR-сторінки бекенду працюють завжди.
- Render сам перебудовує сервіси при push; deploy-hook у CD потрібен, лише якщо auto-deploy вимкнено.

## 3. VPS (Hetzner CX22 / DigitalOcean)

На сервері (Ubuntu 22.04/24.04):

```bash
curl -fsSL https://get.docker.com | sh
mkdir -p ~/web-labs && cd ~/web-labs
nano .env.prod        # за зразком .env.prod.example
```

У `.env.prod` на VPS адреси мають бути публічними, наприклад для IP `203.0.113.10`:

```
NEXT_PUBLIC_API_URL=http://203.0.113.10:5010/api
FRONTEND_ORIGIN=http://203.0.113.10:5011
GOOGLE_CALLBACK_URL=http://203.0.113.10:5010/api/auth/google/callback
COOKIE_SECURE=false      # лише поки HTTP; з доменом і HTTPS: true
```

Відкрити порти 5010 і 5011 (або поставити перед стеком Caddy/nginx з HTTPS і доменом).

### Автодеплой (CD)

У GitHub: **Settings → Secrets and variables → Actions**

| Тип | Ім'я | Значення |
|---|---|---|
| Variable | `NEXT_PUBLIC_API_URL` | `http://<ip>:5010/api` (вшивається у фронтенд під час збірки) |
| Variable | `VPS_HOST` | IP або домен сервера |
| Variable | `VPS_USER` | користувач SSH (наприклад `root`) |
| Secret | `VPS_SSH_KEY` | приватний SSH-ключ цього користувача |

Після цього кожен push у `main`: CI (lint, тести, збірка) → CD збирає образи, публікує в GHCR (`ghcr.io/<owner>/<repo>/backend|frontend`) і по SSH оновлює стек на VPS (`docker compose up -d --pull always`). Якщо `VPS_HOST` не заданий, крок деплою пропускається.

## CI/CD

- `.github/workflows/ci.yml`: на кожен push/PR. Backend: eslint, build, jest. Frontend: eslint, tsc, `next build`. Далі збірка Docker-образів (без публікації).
- `.github/workflows/cd.yml`: після успішного CI на `main`. Публікація образів у GHCR, деплой на VPS, виклик Render deploy hooks (`RENDER_BACKEND_DEPLOY_HOOK`, `RENDER_FRONTEND_DEPLOY_HOOK`, за потреби).

## Змінні середовища бекенду (production)

| Змінна | Призначення |
|---|---|
| `APP_PORT` / `PORT` | порт (на PaaS задає платформа) |
| `POSTGRES_HOST/PORT/USER/PASSWORD/DB` | підключення до БД |
| `JWT_PRIVATE_KEY`, `JWT_PUBLIC_KEY` | RS256-ключі (PEM або base64 PEM) |
| `FRONTEND_ORIGIN` | дозволені origin для CORS (через кому); перший використовується для повернення після входу через Google |
| `COOKIE_SECURE`, `COOKIE_SAMESITE` | налаштування refresh-cookie |
| `RUN_MIGRATIONS`, `RUN_SEED`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | міграції та створення адміна при старті |
| `GOOGLE_CLIENT_ID`, `GOOGLE_SECRET`, `GOOGLE_CALLBACK_URL` | вхід через Google |
