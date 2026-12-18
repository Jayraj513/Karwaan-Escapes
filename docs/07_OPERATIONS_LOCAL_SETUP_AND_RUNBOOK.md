# Karwaan Operations — Windows Local Setup, Testing & Deployment Runbook

Beginner-friendly Windows PowerShell guide for running the Django REST backend, PostgreSQL (or local SQLite dev DB), the Karwaan Operations frontend, and the Public Website.

---

## 1. Prerequisites

- **Python 3.12+** (`python --version`)
- **Node.js 20+** and **npm** (`node --version`, `npm --version`)
- **PostgreSQL 16** (or **Docker Desktop** using `backend_future/docker-compose.yml`)

---

## 2. Backend Setup (`backend_future/`)

### Step A — Create Python virtual environment & install dependencies

```powershell
cd backend_future
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Step B — Configure Environment Variables

Copy `.env.example` to `.env` (never commit `.env` to Git):

```powershell
Copy-Item .env.example .env
```

Key settings in `backend_future/.env`:
- **Production / PostgreSQL (recommended):**
  - Start Postgres via Docker: `docker compose up -d db`
  - Set `DB_ENGINE=postgresql`, `POSTGRES_DB=karwaan_ops`, `POSTGRES_USER=karwaan`, `POSTGRES_PASSWORD=...`, `POSTGRES_HOST=localhost`, `POSTGRES_PORT=5432`
- **Quick Local Dev without PostgreSQL running:**
  - Set `DB_ENGINE=sqlite`

Generate a strong `DJANGO_SECRET_KEY` before deploying to staging/production.

### Step C — Run Migrations & Seed Development Data

```powershell
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_operations_demo
```

This creates development accounts (`seed_operations_demo` only — reset passwords immediately in real deployments):
- **Owner:** `owner@karwaan.local` / `KarwaanOwner#2026`
- **Operations Staff:** `staff@karwaan.local` / `KarwaanStaff#2026`
- **Trek Leader:** `leader@karwaan.local` / `KarwaanLeader#2026`

### Step D — Start Backend API (Port `8000`)

```powershell
.\.venv\Scripts\python.exe manage.py runserver 0.0.0.0:8000
```

Health check URL: `http://127.0.0.1:8000/api/v1/health/`

---

## 3. Operations Frontend Setup (`apps/operations/`)

```powershell
cd ..\apps\operations
Copy-Item .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3001` in your browser.

Default `.env.local`:
```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

---

## 4. Public Website Setup (`apps/website/`)

The public website runs on port `3000` and stays **independent** unless you explicitly opt into backend integration:

```powershell
cd ..\website
npm install
npm run dev
```

- **Standalone preview/demo mode (default, matching Vercel):** Leave `.env.local` unset.
- **Connected to local Django backend:** Copy `.env.example` to `.env.local` and set:
  ```env
  OPERATIONS_API_URL=http://127.0.0.1:8000/api/v1
  NEXT_PUBLIC_OPERATIONS_API_URL=http://127.0.0.1:8000/api/v1
  ```

---

## 5. Verification & Automated Test Commands

### Backend Tests (Django)
```powershell
cd backend_future
.\.venv\Scripts\python.exe manage.py test -v 2
```

### Operations Frontend Checks
```powershell
cd apps\operations
npx tsc --noEmit
npm run lint
npm run build
```

### Public Website Checks
```powershell
cd apps\website
npx tsc --noEmit
npm run lint
npm test
npm run build
```

---

## 6. Deployment & Backup Notes

1. **Public Website (Vercel):** Keep Vercel's Root Directory pinned to `apps/website`. Do not activate `OPERATIONS_API_URL` in Vercel until Django is hosted over HTTPS and `CORS_ALLOWED_ORIGINS` is configured.
2. **Operations Frontend:** Deploy separately (e.g. second Vercel project with Root Directory `apps/operations` and `NEXT_PUBLIC_API_BASE_URL` pointing to the hosted Django API).
3. **Django + PostgreSQL:** Deploy via Gunicorn/ASGI behind HTTPS with `DJANGO_DEBUG=False`, a unique `DJANGO_SECRET_KEY`, strict `DJANGO_ALLOWED_HOSTS`, and managed PostgreSQL automated daily snapshots (`pg_dump -Fc karwaan_ops > karwaan_backup.dump`).
4. **External Gateways:** Razorpay (`RAZORPAY_ENABLED=False`) and WhatsApp/Email dispatch remain disabled until verified credentials and explicit owner authorization are supplied.
