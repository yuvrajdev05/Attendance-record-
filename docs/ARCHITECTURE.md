# AttendAI — Smart Student Attendance & Academic Assistant

> **Tagline:** Track. Predict. Improve.

---

## Step 1: Project Architecture

### 1. What We Are Building

**AttendAI** is a modern SaaS-style web application built exclusively for **students**. Students manually log whether they attended each lecture. The system then:

- Calculates real-time attendance percentages per subject
- Tracks attendance history over time
- Provides charts, analytics, and calendar views
- Generates downloadable Reports (PDF / CSV)
- Warns about attendance shortages before they become critical
- (Future) Predicts attendance risk and provides AI-powered academic recommendations

It is **not** for teachers or colleges. It is a personal, student-owned academic assistant.

### 2. Why This Architecture Is Needed

| Requirement | Architectural Solution |
|---|---|
| Multi-device, modern UX | React SPA (single page application) served over REST API |
| Fast, typed, maintainable frontend | React + TypeScript |
| Rapid, production-grade backend | Python FastAPI (async, OpenAPI auto-docs) |
| Structured data + relationships | PostgreSQL (relational: users → subjects → attendance) |
| Secure stateless auth | JWT access + refresh token flow |
| Clean, scalable code | **Clean Architecture** (Presentation → Service → Repository → Data) |
| Future AI features | Decoupled **AI Service Layer** with pluggable interface |
| One-command deployment | Docker + Docker Compose |
| Portfolio / final-year project credibility | Professional docs, tests, CI-ready structure |

### 3. Architectural Style — Clean Architecture (Layered)

We adopt a **layered Clean Architecture** so each responsibility is isolated, testable, and future-proof (AI can be added without touching core logic).

```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                       │
│   React SPA (UI, Components, Pages, Charts, Animations)     │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTPS / REST (JSON)
┌──────────────────────────▼──────────────────────────────────┐
│                       API LAYER (FastAPI)                   │
│   Routers ──► Pydantic Schemas ──► Middleware (Auth, CORS)  │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                      SERVICE LAYER                          │
│   Business logic: attendance calc, risk rules, analytics    │
│   (Pure Python — framework-agnostic, unit-testable)         │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                    REPOSITORY LAYER                         │
│   SQLAlchemy ORM — data access, queries, transactions       │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                        DATA LAYER                          │
│                PostgreSQL (primary database)                │
└─────────────────────────────────────────────────────────────┘

                     FUTURE / OPTIONAL
┌─────────────────────────────────────────────────────────────┐
│                      AI SERVICE LAYER                       │
│   Prediction / Risk / Study Planner / Assistant (pluggable) │
└─────────────────────────────────────────────────────────────┘
```

**Layer Rules:**
- UI layer may only talk to the API layer.
- API layer may only talk to the Service layer.
- Service layer contains **all** business rules (e.g., "attendance below 75% = at risk").
- Repository layer handles DB access only.
- AI layer is isolated behind an interface so it can be swapped (rule-based → ML → LLM).

### 4. High-Level Component Diagram

```
┌──────────────┐        ┌──────────────────┐        ┌──────────────┐
│   Browser    │ ◄────► │   FastAPI Backend │ ◄────► │  PostgreSQL  │
│  React SPA   │  REST  │   (Uvicorn)       │  ORM   │              │
│  :3000 (dev) │  JWT   │   :8000           │        │  :5432       │
└──────────────┘        └──────────────────┘        └──────────────┘
        │                        │
        │                        └──► (Future) AI Service
        ▼
   Nginx (production static hosting + reverse proxy)
```

### 5. Frontend Architecture (React + TypeScript)

- **Language:** TypeScript (strict mode)
- **UI Library:** React 18
- **Styling:** Tailwind CSS + Glassmorphism design system
- **Routing:** React Router v6
- **HTTP Client:** Axios (with JWT interceptors)
- **Charts:** Chart.js + react-chartjs-2
- **Animations:** Framer Motion
- **State:** React Context API for auth + settings; React Query (TanStack) for server state
- **Reports:** jsPDF / papaparse (CSV)

**Frontend feature-first folder structure (planned):**

```
frontend/
├── public/
├── src/
│   ├── api/                 # Axios instance, endpoint modules
│   ├── assets/              # images, icons
│   ├── components/          # reusable UI (Sidebar, GlassCard, Charts...)
│   ├── context/             # AuthContext, ThemeContext, NotificationContext
│   ├── hooks/               # custom hooks (useAuth, useAttendance...)
│   ├── layouts/             # DashboardLayout, AuthLayout
│   ├── pages/               # Dashboard, Subjects, Attendance, Reports, Settings...
│   ├── routes/              # router configuration + protected routes
│   ├── types/               # TypeScript interfaces (User, Subject, Attendance...)
│   ├── utils/               # helpers (date, calculations, formatters)
│   ├── App.tsx
│   └── main.tsx
├── Dockerfile
├── nginx.conf               # production serving + proxy
└── package.json
```

### 6. Backend Architecture (FastAPI)

- **Framework:** FastAPI (async)
- **ORM:** SQLAlchemy 2.0 (async or sync + psycopg)
- **Validation:** Pydantic v2 schemas
- **Auth:** JWT (python-jose) + Passlib (bcrypt), OAuth2PasswordBearer
- **Migrations:** Alembic
- **Server:** Uvicorn
- **Config:** pydantic-settings + `.env`

**Backend modular layout (planned):**

```
backend/
├── app/
│   ├── api/
│   │   ├── v1/
│   │   │   ├── endpoints/     # auth, users, subjects, attendance, analytics, reports...
│   │   │   └── router.py      # aggregate v1 router
│   ├── core/                  # config, security, deps, exceptions
│   ├── db/                    # engine, session, base, seed
│   ├── models/                # SQLAlchemy models (User, Subject, AttendanceRecord...)
│   ├── schemas/               # Pydantic schemas
│   ├── services/              # business logic (attendance_calc, analytics, risk)
│   ├── repositories/          # data-access layer
│   ├── ai/                    # FUTURE: pluggable AI services
│   └── main.py                # app factory
├── alembic/                   # migrations
├── tests/                     # pytest
├── requirements.txt
├── Dockerfile
└── .env.example
```

### 7. Database Architecture (PostgreSQL)

**Entities & Relationships:**

```
users (1) ──────< (N) subjects
subjects (1) ────< (N) attendance_records
users (1) ──────< (N) notifications
users (1) ──────1 (1) user_settings
users (1) ──────< (N) refresh_tokens
```

**Planned tables:**

| Table | Key Columns | Purpose |
|---|---|---|
| `users` | id, full_name, email, hashed_password, role, is_active, created_at | Student accounts |
| `subjects` | id, user_id, name, code, instructor, total_classes, color, created_at | Subjects owned by a student |
| `attendance_records` | id, user_id, subject_id, attended (bool), date, note | Per-lecture attendance log |
| `notifications` | id, user_id, title, message, type, is_read, created_at | Alerts (risk warnings, reminders) |
| `user_settings` | id, user_id, dark_mode, threshold_pct, notification_prefs | Preferences |
| `refresh_tokens` | id, user_id, token, expires_at, revoked | JWT refresh management |
| `ai_predictions` (future) | id, user_id, subject_id, predicted_value, model_used, created_at | AI outputs |

**Key business rule (service layer):** default attendance threshold = **75%** (configurable in Settings).

### 8. API Design (RESTful, versioned `/api/v1`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Create student account | Public |
| POST | `/api/v1/auth/login` | Issue JWT tokens | Public |
| POST | `/api/v1/auth/refresh` | Refresh access token | Refresh token |
| GET | `/api/v1/users/me` | Current profile | JWT |
| PATCH | `/api/v1/users/me` | Update profile | JWT |
| GET/POST | `/api/v1/subjects` | List / create subjects | JWT |
| GET/PATCH/DELETE | `/api/v1/subjects/{id}` | Subject detail ops | JWT |
| GET/POST | `/api/v1/attendance` | List / log attendance | JWT |
| PATCH/DELETE | `/api/v1/attendance/{id}` | Edit / delete record | JWT |
| GET | `/api/v1/analytics/summary` | Dashboard KPIs | JWT |
| GET | `/api/v1/analytics/subjects/{id}` | Subject-level analytics | JWT |
| GET | `/api/v1/attendance/calendar` | Calendar-view data | JWT |
| GET | `/api/v1/reports/export?format=pdf\|csv` | Reports download | JWT |
| GET/PATCH | `/api/v1/notifications` | List / mark read | JWT |
| GET/PATCH | `/api/v1/settings` | User settings | JWT |

Standard response envelope + proper HTTP status codes + validation errors.

### 9. Authentication & Authorization Flow

```
Register/Login
      │
      ▼
Validate credentials → verify bcrypt hash
      │
      ▼
Issue Access Token (JWT, 15 min) + Refresh Token (7 days)
      │
      ▼
Frontend stores tokens (httpOnly cookie or memory + refresh rotation)
      │
      ▼
Axios interceptor attaches `Authorization: Bearer <access_token>`
      │
      ▼
FastAPI dependency `get_current_user` validates JWT on protected routes
      │
      ▼
On 401 → call /refresh → retry request (silent re-auth)
```

### 10. Module Design (Feature Modules)

Each feature module is built independently (one per development step):

1. **Auth Module** — register, login, refresh, profile
2. **Dashboard Module** — aggregated KPIs, latest analytics
3. **Subject Module** — CRUD for subjects
4. **Attendance Module** — log & manage lecture attendance
5. **Calculator** — live attendance % + "how many classes to attend" logic
6. **History** — timeline of attendance events, filters
7. **Analytics & Charts** — trends, subject-wise breakdown
8. **Reports** — PDF / CSV export
9. **Notifications** — risk alerts & reminders
10. **Settings** — profile, theme, threshold, preferences

### 11. Future AI Integration (Pluggable by Design)

The AI layer is **isolated** behind a service interface so the app is ready for:

- **AI Attendance Predictor** — forecasts end-of-semester attendance
- **Risk Analysis** — flags subjects trending below threshold
- **Recovery Suggestions** — "attend X of next Y classes to reach 75%"
- **AI Study Planner** — schedule suggestions based on weak subjects
- **AI Academic Assistant** — natural-language Q&A over the student's data
- **Personalized Recommendations** — data-driven tips

Interface sketch (conceptual, implemented in a later step):

```
ai/
├── base.py          # AbstractAIService (interface)
├── attendance.py    # AttendancePredictorService
├── planner.py       # StudyPlannerService
├── assistant.py     # AcademicAssistantService
└── engine/          # rule-based / ML / LLM adapters (swappable)
```

### 12. Deployment Architecture

```
Production (Docker Compose)
┌───────────────────────────────────────────────┐
│  nginx        → serves frontend build + proxy │
│  backend      → uvicorn app (FastAPI)         │
│  postgres     → PostgreSQL 16 (volume-backed) │
└───────────────────────────────────────────────┘

Dev:
- Frontend: Vite dev server (:5173, proxies /api → :8000)
- Backend: uvicorn --reload (:8000)
- Database: local PostgreSQL or dockerized
```

- `.env` for secrets (never committed)
- Docker volumes for persistent DB data
- Healthchecks on all services
- Future: GitHub Actions CI (lint → test → build → push)

### 13. Security Architecture

- Passwords hashed with **bcrypt**
- **JWT** access (short-lived) + **refresh token** rotation
- **CORS** restricted to frontend origin
- Input **validation** via Pydantic on every endpoint
- SQL injection safe via **SQLAlchemy parameterized queries**
- Rate limiting on auth endpoints (future hardening)
- HTTPS behind Nginx in production
- `pyproject`/`requirements` pinned dependencies, no secrets in code

### 14. Technology Decision Log

| Decision | Choice | Why |
|---|---|---|
| Frontend framework | React + TypeScript | Large ecosystem, type safety, portfolio value |
| Styling | Tailwind CSS | Fast design system, dark/light theming, glassmorphism |
| Charts | Chart.js | Lightweight, flexible, popular |
| Animation | Framer Motion | Professional, declarative animations |
| Backend | FastAPI | Modern async Python, auto OpenAPI docs |
| ORM | SQLAlchemy 2.0 | Industry standard, clean repository mapping |
| Validation | Pydantic v2 | First-class FastAPI integration |
| DB | PostgreSQL | Relational integrity, advanced features, production-grade |
| Auth | JWT | Stateless, scalable, standard |
| Migrations | Alembic | Schema versioning |
| Deployment | Docker + Compose | One-command reproducible setup |

---

## Folder Structure (Deliverable of Step 1)

This is the **target** structure. Folders/files are created **gradually** as we complete each module — not all at once.

```
attendai/
├── docs/
│   └── ARCHITECTURE.md          ← this document
├── frontend/                    # React + TypeScript (built in Step 3)
├── backend/                     # FastAPI (built in Step 4)
├── docker-compose.yml           # built in Step 20
├── .env.example                 # environment template
└── README.md                    # project overview
```

> **Where to paste:** This document lives at the **project root** inside a `docs/` folder. It is the source of truth for every later step.

---

## How to Run (for this step)

No code runs yet. This step is a **blueprint**. Execution begins at Step 3 (React Setup).

---

## Summary — What's Next

| # | Module | Status |
|---|---|---|
| 1 | **Project Architecture** | ✅ Done (this document) |
| 2 | **Folder Structure** | ✅ Done |
| 3 | React Setup | ⏳ Next |
| 4 | FastAPI Setup | — |
| 5 | PostgreSQL Configuration | — |
| ... | (remaining modules) | — |

---

*Type **Next** when you're ready to proceed to Step 3: React Setup.*

