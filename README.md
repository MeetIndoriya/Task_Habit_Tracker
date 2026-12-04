# Habitry (Rhythm) — Full-Stack Task & Habit Tracker

A full-stack habit and daily task tracking web application built with **React + TypeScript + Vite** on the frontend, **FastAPI + Uvicorn** on the backend, and **Supabase PostgreSQL** for persistence. Designed to run locally with a Vite dev proxy or deploy seamlessly to **Vercel** (static SPA + Python serverless function).

---

## Architecture Overview

```mermaid
flowchart LR
    Browser["React 18 + TypeScript SPA (Vite :5173)"] -->|"/api/* (Vite proxy / Vercel rewrite)"| API["FastAPI ASGI App (Uvicorn :8000 / api/index.py)"]
    API -->|"JWT + Middleware (Rate Limit, Timing, Security Headers)"| Routers["Routers: auth, habits, user, notifications"]
    Routers -->|"CacheManager (TTL in-memory)"| Cache["Query Cache"]
    Routers -->|"ThreadedConnectionPool (2–25 conns, SSL)"| DB[("Supabase PostgreSQL")]
    BG["Asyncio Background Tasks (Local/VM)"] -->|"Reminders (5m) & Email Digests (1m)"| DB
    BG -->|"Jinja2 + SMTP TLS :587"| Email["Gmail SMTP"]
```

---

## Tech Stack

### Frontend
| Layer | Technology |
| --- | --- |
| Framework & Language | React `^18.3.1`, TypeScript `^6.0.3`, Vite `^6.4.3` |
| Routing | `react-router` (`^7.18.0`) with route-level `React.lazy` + skeleton fallbacks |
| Styling & UI | Tailwind CSS `4.1.12` (`@tailwindcss/vite`), Radix UI primitives, MUI (`@mui/material` `7.3.5`), `lucide-react`, `sonner` toasts |
| Animations & Visuals | `motion` (`12.23.24`), `three` (`^0.184.0`) WebGL shader background, `canvas-confetti` |
| Data Visualization | `recharts` (`2.15.2`), `date-fns` (`3.6.0`), custom 52-week `HeatmapGrid` |
| Monitoring & Testing | `@sentry/react` (`^10.59.0`), Vitest (`^4.1.9`), Testing Library (`@testing-library/react`), `jsdom` |

### Backend
| Layer | Technology |
| --- | --- |
| Web Framework | FastAPI `0.115.6`, Uvicorn (`uvicorn[standard]>=0.32.0`), Pydantic `2.10.5` |
| Database Driver | `psycopg2-binary` `2.9.10` with `ThreadedConnectionPool` (min `2`, max `25`, `sslmode=require`, `30s` statement timeout) |
| Authentication & Security | `PyJWT` `2.10.1` (`HS256`), `bcrypt` `4.3.0`, `passlib` `1.7.4` (legacy Argon2 fallback), `email-validator` `2.2.0` |
| Email & Templates | Python `smtplib` (Gmail TLS `smtp.gmail.com:587`) + `Jinja2` `3.1.5` (`autoescape` enabled) |
| Observability & Load Testing | Structured JSON logger, `Server-Timing` & `X-Request-ID` headers, `sentry-sdk[fastapi]` `2.19.2`, `locust` `2.32.4` |

### Database & Deployment
| Layer | Technology |
| --- | --- |
| Database | PostgreSQL (Supabase) with UUID primary keys and performance indexes |
| Serverless / Hosting | Vercel (`vercel.json` routes `/api/*` → `api/index.py`, all other routes → `dist/index.html`) |

---

## Project Structure

```text
Task_Habit_Tracker/
├── api/
│   ├── index.py                  # Vercel serverless FastAPI entrypoint
│   ├── pyproject.toml
│   └── requirements.txt
├── backend/
│   ├── main.py                   # FastAPI app, lifespan, middleware, health check
│   ├── auth.py                   # bcrypt hashing, password validation, JWT encode/decode
│   ├── database.py               # ThreadedConnectionPool, connection health check, SQL helpers
│   ├── cache_service.py          # Thread-safe TTL in-memory query cache
│   ├── email_service.py          # Jinja2 auto-escaped HTML templates + Gmail SMTP sender
│   ├── schedule_utils.py         # Shared ScheduleDays JSON/CSV parser & weekday matcher
│   ├── db_indexes.sql            # PostgreSQL performance indexes & ANALYZE statements
│   ├── locustfile.py             # Locust load-testing suite
│   ├── requirements.txt
│   ├── routers/
│   │   ├── auth_router.py        # /api/auth/* (register, login, password reset, me)
│   │   ├── habits_router.py      # /api/habits/* (CRUD + completion toggle)
│   │   ├── user_router.py        # /api/user/* (profile, stats, demo email, delete account)
│   │   └── notifications_router.py # /api/notifications/* & email digest settings
│   └── services/
│       ├── digest_service.py     # Scheduled daily/weekly email digest worker
│       └── reminder_service.py   # Habit reminder & streak-loss notification worker
├── database/
│   └── supabase_functions.sql    # Full PostgreSQL schema, PL/pgSQL functions & migrations
├── public/                       # Manifest, favicons, notification sounds
├── src/
│   ├── main.tsx                  # React root mount + Sentry init
│   ├── styles/                   # Tailwind v4 & theme CSS tokens
│   ├── tests/                    # Vitest suites (auth, habits, api-security)
│   └── app/
│       ├── routes.tsx            # PublicOnlyRoute & ProtectedRoute lazy router
│       ├── types.ts              # Shared TypeScript interfaces
│       ├── context/AppContext.tsx # Global auth/habits state, streak engine, optimistic updates
│       ├── services/api.ts       # Fetch client with JWT header, 30s AbortController timeout, 401 handling
│       ├── utils/notificationSound.ts
│       ├── components/           # AppLayout, HabitCard, CreateEditHabitModal, NotificationPanel, DigestSettingsPanel, etc.
│       └── pages/                # LandingPage, LoginPage, ResetPasswordPage, Dashboard, HabitsPage, CalendarPage, AnalyticsPage, HabitDetailPage, SettingsPage, ErrorPage
├── index.html
├── package.json
├── start-backend.bat             # Windows helper script for backend setup & launch
├── tsconfig.json
├── vercel.json
├── vite.config.ts
└── vitest.config.ts
```

---

## How the Application Works

### 1. Authentication & Session Lifecycle
- **Token storage & routing:** JWTs are stored in `localStorage` under `rhythm_token`. `ProtectedRoute` and `PublicOnlyRoute` in `src/app/routes.tsx` guard `/dashboard`, `/habits`, `/calendar`, `/analytics`, `/habit/:id`, and `/settings`, and redirect authenticated users away from `/`, `/login`, and `/register`.
- **Cross-tab sync:** `AppContext` listens to `window` `storage` events on `rhythm_token` to sync sign-in/sign-out across browser tabs.
- **Registration:** `POST /api/auth/register` validates password strength (`>= 8` chars, `<= 72` bytes, uppercase, lowercase, digit), hashes the password with `bcrypt`, inserts the user, and seeds 5 starter habits (`_seed_default_habits`).
- **Password reset:** `POST /api/auth/request-password-reset` returns a uniform response regardless of email existence to prevent user enumeration and embeds a 12-char prefix of the current `PasswordHash` (`pwh`) inside a 10-minute JWT, making reset links single-use.

### 2. Habit Scheduling, Streaks & Optimistic UI
- Habits support `daily` (`[0,1,2,3,4,5,6]`), `weekly` (specific weekday indices `0=Sun..6=Sat`), and `custom` schedules.
- Both frontend (`AppContext.tsx`) and backend (`schedule_utils.py`) evaluate scheduled weekdays consistently so non-scheduled days do not break streaks.
- Mutations (`toggleCompletion`, `updateHabit`, `deleteHabit`, `updateUser`) apply optimistic UI updates immediately and roll back state (reloading or restoring previous values and displaying a `sonner` toast) if the API call fails.

### 3. Caching & Background Automation
- `GET /api/habits` caches per-user query results in memory for 5 minutes (`cache_service.py`) and invalidates the user's cache key on every create, update, delete, or completion toggle.
- When running outside Vercel serverless (`VERCEL` env unset), `main.py`'s `lifespan` starts three `asyncio` background tasks:
  - `send_scheduled_digests()` (every 60s): checks `DigestSettings` and dispatches daily/weekly HTML progress digests via Gmail SMTP, logging into `DigestEmails` to prevent duplicate sends.
  - `check_and_create_reminders()` (every 300s): checks scheduled habits for missed yesterday streaks and due daily reminders, inserting rows into `Notifications`.
  - `clean_expired_cache_task()` (every 600s): purges expired entries from `CacheManager`.

### 4. Security Controls
- **Passwords:** Direct `bcrypt` hashing with per-password salt; brute-force protection locks an email for 15 minutes after 5 failed login attempts.
- **JWTs:** Signed with `HS256` including `iss` (`habitry-api`), `aud` (`habitry-app`), `iat`, and `exp` claims.
- **Database:** All SQL statements use `%s` parameterized queries via `psycopg2`; path UUIDs and calendar dates are validated before querying.
- **HTTP Middleware (`backend/main.py`):**
  - Per-IP sliding-window rate limiter (`100` requests / `60s` on `/api/*`, excluding `OPTIONS` and `/api/health`).
  - Security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security` over HTTPS, and `Content-Security-Policy`).
  - `Cache-Control: no-store` on `/api/*` responses.
- **Input & Template Safety:** Jinja2 `Environment(autoescape=...)` prevents HTML injection in emails; avatar uploads reject `data:image/svg+xml` and allow only `http`/`https` URLs or raster `data:image/(png|jpeg|jpg|webp|gif);base64,...` URIs.

---

## Database Schema

Defined in [database/supabase_functions.sql](file:///d:/Task_Habit_Tracker/database/supabase_functions.sql) with indexes in [backend/db_indexes.sql](file:///d:/Task_Habit_Tracker/backend/db_indexes.sql):

- **`Users`**: `UserID` (UUID PK), `Name`, `Email` (unique), `PasswordHash`, `Avatar`, `Notifications`, `WeekStartsOn`, `IsActive`, `CreatedAt`, `UpdatedAt`
- **`Habits`**: `HabitID` (UUID PK), `UserID` (FK), `Name`, `Description`, `Icon`, `Color`, `Category`, `ScheduleType`, `ScheduleDays`, `ReminderEnabled`, `ReminderTime`, `IsDefault`, `IsActive`, `CreatedAt`, `UpdatedAt`
- **`HabitCompletions`**: `CompletionID` (UUID PK), `HabitID` (FK), `UserID` (FK), `CompletionDate` (`DATE`), `CreatedAt` — `UNIQUE("HabitID", "CompletionDate")`
- **`Notifications`**: `NotificationID` (UUID PK), `UserID` (FK), `Type`, `Title`, `Message`, `IsRead`, `HabitID` (FK), `CreatedAt`
- **`DigestSettings`**: `UserID` (UUID PK/FK), `Enabled`, `Frequency`, `DayOfWeek`, `Time`, `CreatedAt`, `UpdatedAt`
- **`DigestEmails`**: `DigestID` (UUID PK), `UserID` (FK), `Subject`, `CompletedCount`, `PendingCount`, `SentAt`

---

## API Endpoints

Interactive OpenAPI docs are served locally at `http://localhost:8000/api/docs` (disabled in production).

| Prefix / Route | Methods | Purpose |
| --- | --- | --- |
| `/api/health` | `GET` | Database connectivity check, latency (`db_latency_ms`), environment status |
| `/api/auth/register`, `/api/auth/login` | `POST` | User signup (with starter habit seeding) and JWT login |
| `/api/auth/request-password-reset`, `/api/auth/reset-password` | `POST` | Single-use email password reset flow |
| `/api/auth/me` | `GET` | Current authenticated user profile |
| `/api/habits` | `GET`, `POST` | List active user habits (with 365-day completions) / create habit |
| `/api/habits/{habit_id}` | `PUT`, `DELETE` | Update habit fields / soft-delete habit (`IsActive = FALSE`) |
| `/api/habits/{habit_id}/toggle` | `POST` | Toggle completion for `YYYY-MM-DD` and trigger completion/milestone notifications |
| `/api/user/profile` | `GET`, `PUT` | Fetch or update profile (`name`, `avatar`, `notifications`, `week_starts_on`) |
| `/api/user/stats` | `GET` | Total habits, today's completions, total completions, last completion date |
| `/api/user/demo-email` | `POST` | Send a test weekly digest email |
| `/api/user/account` | `DELETE` | Soft-delete user account and associated habits |
| `/api/notifications`, `/api/notifications/unread` | `GET`, `DELETE` | List all/unread notifications, clear all |
| `/api/notifications/{id}/read`, `/api/notifications/read-all`, `/api/notifications/{id}` | `POST`, `DELETE` | Mark notification(s) read or delete single notification |
| `/api/notifications/settings`, `/api/notifications/send-test-digest`, `/api/notifications/digest/history` | `GET`, `POST`, `PUT` | Manage email digest preferences and view sent digest history |

---

## Environment Variables (`backend/.env`)

Create `backend/.env` (excluded from Git via `.gitignore`):

```env
# Required — use Supabase Session Pooler (IPv4) on IPv4-only networks
DATABASE_URL=postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres

# Required in production (VERCEL set); local dev uses a fallback if omitted
JWT_SECRET=your_random_32_plus_char_secret
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=10080

# Optional — CORS, email digests & password reset links
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
FRONTEND_URL=http://localhost:5173
GMAIL_ADDRESS=
GMAIL_PASSWORD=
GMAIL_SENDER_NAME=Habitry

# Optional — Observability & server port
SENTRY_DSN=
SENTRY_RELEASE=habitry@1.0.0
LOG_LEVEL=info
BACKEND_PORT=8000
```

> **Note on Supabase IPv6 vs IPv4:** Supabase's direct host (`db.<ref>.supabase.co`) resolves to IPv6 only. On IPv4-only local networks, use the **Session Pooler** URI from Supabase (**Connect → Connection String → Session pooler**).

---

## Local Development Setup

### 1. Database Setup
1. Open your Supabase **SQL Editor** and run [database/supabase_functions.sql](file:///d:/Task_Habit_Tracker/database/supabase_functions.sql).
2. Run [backend/db_indexes.sql](file:///d:/Task_Habit_Tracker/backend/db_indexes.sql) to create performance indexes.

### 2. Backend (FastAPI on port `8000`)
```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000 --host 0.0.0.0
```
*(Or run `.\start-backend.bat` from the repository root on Windows.)*

### 3. Frontend (Vite on port `5173`)
```powershell
npm install
npm run dev
```
Vite proxies all `/api/*` requests to `http://localhost:8000` (configured in `vite.config.ts`).

---

## Testing & Verification

```powershell
# Frontend TypeScript check
npx tsc --noEmit

# Frontend unit & security tests (Vitest)
npm run test:run

# Frontend production build
npm run build
```

For load testing against a running backend:
```powershell
cd backend
.\.venv\Scripts\python.exe -m locust -f locustfile.py --host=http://localhost:8000
```
