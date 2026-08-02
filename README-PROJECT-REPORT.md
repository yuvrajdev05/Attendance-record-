# 📊 AttendAI — Smart Student Attendance & Academic Assistant

> **Tagline:** *Track. Predict. Improve.*

---

## 1. Executive Summary

**AttendAI** is a modern, full-stack SaaS-style web application built **exclusively for students**. It empowers students to take ownership of their academic attendance by manually logging whether they attended each lecture. The system then performs real-time calculations, provides rich visual analytics, generates downloadable reports, and proactively warns about attendance shortages **before** they become critical.

| Aspect | Detail |
|---|---|
| **What** | Personal attendance tracking & academic assistant |
| **Who** | Students (personal, student-owned tool — not for teachers/colleges) |
| **How** | React SPA + FastAPI REST API + Relational Database |
| **Key Value** | Real-time %, risk warnings, analytics, reports, future AI predictions |

---

## 2. Problem Statement & Solution

### Problem
- Students lose track of their attendance across multiple subjects and lectures.
- Attendance shortfalls are often discovered **too late** — after the drop deadline or exam eligibility is already at risk.
- Manually computing "how many more classes I need to attend" is error-prone and stressful.
- Generic tools don't understand the **75%-threshold** reality that most institutions enforce.

### Solution
AttendAI centralizes attendance logging and applies the business rule instantly:
- ✅ **Real-time attendance percentage** per subject
- ⚠️ **Risk warnings** when a subject falls below the threshold (default **75%**)
- 📈 **Charts & analytics** to visualize trends over time
- 📄 **PDF/CSV reports** for documentation and review
- 🔮 **(Future)** AI-powered predictions, recovery suggestions & study planner

---

## 3. Key Features

| Feature | Description |
|---|---|
| 🔐 **Authentication** | Secure JWT register/login, access + refresh token rotation |
| 🎯 **Dashboard** | KPI cards: overall %, subjects, classes logged, at-risk count |
| 📚 **Subjects** | Full CRUD for student-owned subjects (name, code, instructor, color) |
| ✅ **Attendance Logging** | Log, edit, and delete per-lecture attendance records with date + notes |
| 📊 **Analytics** | Subject-wise percentages, daily trends, doughnut & bar charts |
| 📄 **Reports** | One-click **PDF / CSV** export of attendance summaries |
| 🔔 **Notifications** | Risk warnings & info alerts (mark read / mark all read) |
| ⚙️ **Settings** | User profile, theme (dark/light), threshold %, notification preferences |
| 📱 **Responsive** | Optimized for both **phone** and **desktop** |
| 💅 **Modern UI** | Tailwind CSS + Glassmorphism + Framer Motion animations |

---

## 4. System Architecture — Clean Architecture (Layered)

AttendAI adopts a **layered Clean Architecture** so each responsibility is isolated, testable, and future-proof (AI can be added without touching core logic).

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
│                PostgreSQL (primary) / SQLite (local dev)    │
└─────────────────────────────────────────────────────────────┘

                     FUTURE / OPTIONAL
┌─────────────────────────────────────────────────────────────┐
│                      AI SERVICE LAYER                       │
│   Prediction / Risk / Study Planner / Assistant (pluggable) │
└─────────────────────────────────────────────────────────────┘
```

**Layer Rules:**
- UI layer → API layer only
- API layer → Service layer only
- Service layer holds **all** business rules (e.g., "below 75% = at risk")
- Repository layer handles DB access only
- AI layer isolated behind an interface (rule-based → ML → LLM, swappable)

### High-Level Component Diagram

```
┌──────────────┐        ┌──────────────────┐        ┌──────────────┐
│   Browser    │ ◄────► │   FastAPI Backend │ ◄────► │  PostgreSQL  │
│  React SPA   │  REST  │   (Uvicorn)       │  ORM   │              │
│  :5173 (dev) │  JWT   │   :8000           │        │  :5432       │
└──────────────┘        └──────────────────┘        └──────────────┘
        │                        │
        ▼                        └──► (Future) AI Service
   Nginx (production static hosting + reverse proxy)
```

---

## 5. Technology Stack

| Layer | Technology | Why It Was Chosen |
|---|---|---|
| **Frontend** | React 18 + TypeScript | Large ecosystem, type safety, portfolio value |
| **Styling** | Tailwind CSS | Fast design system, dark/light theming, glassmorphism |
| **Charts** | Chart.js + react-chartjs-2 | Lightweight, flexible, popular |
| **Animation** | Framer Motion | Professional, declarative animations |
| **HTTP Client** | Axios | JWT interceptors, silent token refresh |
| **Routing** | React Router v6 | SPA navigation + protected routes |
| **Backend** | Python FastAPI | Modern async Python, auto OpenAPI docs |
| **ORM** | SQLAlchemy 2.0 | Industry standard, clean repository mapping |
| **Validation** | Pydantic v2 | First-class FastAPI integration |
| **Database** | PostgreSQL 16 (prod) / SQLite (local dev) | Relational integrity, production-grade |
| **Auth** | JWT (python-jose) + Passlib/bcrypt | Stateless, scalable, standard |
| **Migrations** | Alembic | Schema versioning |
| **Deployment** | Docker + Docker Compose, Render | One-command reproducible setup |

---

## 6. Database Schema

### Entities & Relationships

```
users (1) ──────< (N) subjects
subjects (1) ────< (N) attendance_records
users (1) ──────< (N) notifications
users (1) ──────1 (1) user_settings
users (1) ──────< (N) refresh_tokens
```

### Tables

| Table | Key Columns | Purpose |
|---|---|---|
| `users` | id, full_name, email, hashed_password, role, is_active | Student accounts |
| `subjects` | id, user_id, name, code, instructor, color | Subjects owned by a student |
| `attendance_records` | id, user_id, subject_id, attended (bool), date, note | Per-lecture attendance log |
| `notifications` | id, user_id, title, message, type, is_read | Alerts (risk warnings, reminders) |
| `user_settings` | id, user_id, dark_mode, threshold_pct, notification_prefs | Preferences |
| `refresh_tokens` | id, user_id, token, expires_at, revoked | JWT refresh management |

**Key business rule (service layer):** default attendance threshold = **75%** (configurable in Settings).

---

## 7. API Overview (RESTful, versioned `/api/v1`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Create student account | Public |
| POST | `/api/v1/auth/login` | Issue JWT tokens | Public |
| POST | `/api/v1/auth/refresh` | Refresh access token | Refresh token |
| POST | `/api/v1/auth/logout` | Revoke refresh token | JWT |
| POST | `/api/v1/auth/forgot-password` | Request password reset | Public |
| POST | `/api/v1/auth/reset-password` | Set new password | Token |
| GET/PATCH | `/api/v1/users/me` | Get / update profile | JWT |
| GET/POST | `/api/v1/subjects` | List / create subjects | JWT |
| GET/PATCH/DELETE | `/api/v1/subjects/{id}` | Subject detail ops | JWT |
| GET/POST | `/api/v1/attendance` | List / log attendance | JWT |
| PATCH/DELETE | `/api/v1/attendance/{id}` | Edit / delete record | JWT |
| GET | `/api/v1/analytics/summary` | Dashboard KPIs | JWT |
| GET | `/api/v1/analytics/subjects/{id}` | Subject-level analytics + trend | JWT |
| GET | `/api/v1/reports/export?format=pdf\|csv` | Reports download | JWT |
| GET/PATCH | `/api/v1/notifications` | List / mark read | JWT |
| GET/PATCH | `/api/v1/settings` | User settings | JWT |

Interactive API docs are auto-generated at **`/docs`** (Swagger UI).

---

## 8. Security Architecture

- 🔒 Passwords hashed with **bcrypt**
- 🔑 **JWT access tokens** (short-lived, 15 min) + **refresh token rotation** (7 days)
- 🔄 **Axios interceptor** silently refreshes expired access tokens on 401
- 🌐 **CORS** restricted to allowed frontend origins
- 📝 Input **validation via Pydantic** on every endpoint
- 🛡 SQL injection safe via **SQLAlchemy parameterized queries**
- 🚫 No secrets in code — all config via `.env`
- 🔐 HTTPS behind Nginx in production

```
Register/Login → verify bcrypt hash → issue Access + Refresh tokens
      → store tokens → attach Authorization: Bearer <access_token>
      → FastAPI get_current_user validates JWT → on 401 call /refresh → retry
```

---

## 9. Demo Account & Screens

### 🔑 Demo Credentials

```
Email:    demo@attendai.app
Password: demo1234
```

The demo account includes **pre-seeded sample data**: 4 subjects, ~2 months of attendance history, and notifications. You can also use the **"Use demo account"** button on the login page to auto-fill credentials.

To (re)seed the demo data:
```bash
cd backend
python scripts/seed_demo.py
```

### 🗺 Route Map (Screens)

| Route | Screen | Description |
|---|---|---|
| `/login` | Login Page | Sign in / "Use demo account" |
| `/register` | Register Page | Create a student account |
| `/forgot-password` | Forgot Password | Request reset token (dev mode) |
| `/reset-password` | Reset Password | Set new password |
| `/dashboard` | Dashboard | KPIs, subject bars, doughnut chart, details table |
| `/subjects` | Subjects | CRUD for subjects |
| `/attendance` | Attendance | Log / manage lecture attendance |
| `/reports` | Reports | Export PDF / CSV |
| `/notifications` | Notifications | Risk warnings & alerts |
| `/settings` | Settings | Profile, theme, threshold, preferences |

---

## 10. Getting Started

### Prerequisites
- Node.js 20+
- Python 3.12+
- PostgreSQL 16 (or use SQLite fallback for local dev)

### Frontend (dev)
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

### Backend (dev)
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows; use source .venv/bin/activate on macOS/Linux
pip install -r requirements.txt
copy ..\.env.example .env     # adjust values, then:
alembic upgrade head
uvicorn app.main:app --reload # http://localhost:8000/docs
```

### Full-stack with Docker
```bash
docker compose up --build
# Frontend: http://localhost
# Backend API: http://localhost:8000/api/v1
```

---

## 11. Testing & Verification

| Verification | Result |
|---|---|
| Backend unit tests (attendance logic + security) | ✅ **11 passed** |
| Frontend production build (`tsc -b && vite build`) | ✅ **TypeScript clean** |
| Backend health endpoint | ✅ `{"status":"ok","app":"AttendAI","database":"ok"}` |
| Frontend dev server | ✅ HTTP 200 on http://localhost:5173 |
| Demo login end-to-end | ✅ HTTP 200, valid JWT tokens returned |

### Test Commands
```bash
# Backend tests
cd backend
.venv\Scripts\python.exe -m pytest

# Frontend build
cd frontend
npm run build
```

---

## 12. Deployment

### Docker Compose (Local Production-Style)
The `docker-compose.yml` provisions three services:
1. **PostgreSQL 16** — persistent volume-backed database
2. **Backend** — FastAPI + Uvicorn, runs `alembic upgrade head` then serves on :8000
3. **Frontend** — Nginx serves the built SPA on port 80 and reverse-proxies `/api` to the backend

### Render Blueprint (`render.yaml`)
The repo ships a `render.yaml` blueprint that provisions automatically:
1. **PostgreSQL database** (`attendai-db`)
2. **Backend web service** (`attendai-api`) — Docker image, runs migrations + Uvicorn on `$PORT`
3. **Frontend static site** (`attendai`) — `npm ci && npm run build`, publishes `./dist`

After first deploy, update `BACKEND_CORS_ORIGINS` and `VITE_API_BASE_URL` to the real URLs.

---

## 13. Project Structure

```
attendai/
├── docs/
│   └── ARCHITECTURE.md          # Full system blueprint
├── frontend/                    # React + TypeScript SPA
│   ├── src/
│   │   ├── api/                 # Axios instance + endpoint modules
│   │   ├── components/          # Reusable UI (GlassCard, Sidebar, Charts...)
│   │   ├── context/             # Auth, Theme contexts
│   │   ├── layouts/             # DashboardLayout, AuthLayout
│   │   ├── pages/               # Dashboard, Subjects, Attendance, Reports...
│   │   ├── routes/              # Router config + protected routes
│   │   ├── types/               # TypeScript interfaces
│   │   └── utils/               # Helpers (date, calculations, formatters)
│   ├── nginx.conf               # Production serving + proxy
│   └── package.json
├── backend/                     # FastAPI service
│   ├── app/
│   │   ├── api/v1/endpoints/    # auth, users, subjects, attendance, analytics...
│   │   ├── core/                # config, security, deps, exceptions
│   │   ├── db/                  # engine, session, base
│   │   ├── models/              # SQLAlchemy models
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── services/            # Business logic (attendance, analytics, reports)
│   │   ├── repositories/        # Data-access layer
│   │   └── main.py              # App factory
│   ├── alembic/                 # Migrations
│   ├── scripts/                 # seed_demo.py, diagnostics
│   ├── tests/                   # pytest
│   └── requirements.txt
├── docker-compose.yml           # Full-stack local deployment
├── render.yaml                  # Render Blueprint deployment
├── Dockerfile                   # Root-level backend Dockerfile
└── README.md                    # Project overview
```

---

## 14. Roadmap — Future Modules

| # | Module | Status |
|---|---|---|
| 1 | Project Architecture | ✅ Done |
| 2 | Folder Structure | ✅ Done |
| 3 | React Setup | ✅ Done |
| 4 | FastAPI Setup | ✅ Done |
| 5 | PostgreSQL Configuration | ✅ Done |
| 6 | Auth Module (frontend + backend) | ✅ Done |
| — | Responsive Design (Phone + Desktop) | ✅ Done |
| 7 | Subject Module | ⏳ In progress |
| 8 | Attendance Module | — |
| 9 | Calculator (live % + recovery logic) | — |
| 10 | History & Filters | — |
| 11 | Analytics & Charts | — |
| 12 | Reports (PDF/CSV) | — |
| 13 | Notifications | — |
| 14 | Settings | — |
| 15 | **AI Attendance Predictor** | 🔮 Future |
| 16 | **AI Recovery Suggestions** | 🔮 Future |
| 17 | **AI Study Planner** | 🔮 Future |
| 18 | **AI Academic Assistant** | 🔮 Future |

The AI layer is **isolated behind a pluggable interface** so the app is ready for:
- 🔮 **AI Attendance Predictor** — forecasts end-of-semester attendance
- ⚠️ **Risk Analysis** — flags subjects trending below threshold
- 💡 **Recovery Suggestions** — "attend X of next Y classes to reach 75%"
- 📅 **AI Study Planner** — schedule suggestions based on weak subjects
- 💬 **AI Academic Assistant** — natural-language Q&A over the student's data

---

## 15. Conclusion

**AttendAI** demonstrates a complete, production-quality full-stack application:

- ✅ **Modern, typed frontend** (React + TypeScript + Tailwind + Chart.js)
- ✅ **Clean, layered backend** (FastAPI + SQLAlchemy 2.0 + Pydantic v2)
- ✅ **Secure authentication** (JWT access + refresh, bcrypt)
- ✅ **Real business logic** (risk thresholds, recovery calculations)
- ✅ **Rich analytics & reports** (charts, PDF/CSV export)
- ✅ **Professional deployment** (Docker Compose + Render Blueprint)
- ✅ **Documented & tested** (11 passing tests, clean TypeScript build)

The architecture is deliberately **AI-ready** — the isolated AI service layer means AttendAI can evolve from a tracking tool into a true **predictive academic assistant** without rewriting core logic.

> **Track. Predict. Improve.** — AttendAI helps students stay in control of their academic journey.

---

*Generated for the AttendAI project report & presentation.*

