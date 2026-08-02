# TODO — Step 2: Folder Structure

- [x] 1. Create root `README.md` (project overview)
- [x] 2. Create `frontend/` skeleton (feature-first folders with `.gitkeep`)
- [x] 3. Create `backend/` skeleton (layered folders with `.gitkeep`)
- [x] 4. Create root `.env.example` (environment template)
- [x] 5. Update `docs/ARCHITECTURE.md` (mark Step 2 done, update What's Next)

---

# Step 3: React Setup ✅

- [x] Vite + React 18 + TypeScript scaffolding (`package.json`, `vite.config.ts`, `tsconfig`)
- [x] Tailwind CSS + glassmorphism design system (`tailwind.config.js`, `postcss.config.js`, `index.css`)
- [x] Routing (React Router v6): Auth + Dashboard layouts, protected routes, public/private pages
- [x] API layer: Axios client with JWT attach + silent refresh, typed modules per resource
- [x] Context: Auth, Theme (dark/light), Notifications
- [x] Hooks: `useAttendance`, `useLocalStorage`
- [x] Pages: Login, Register, Dashboard, Subjects, Attendance, Reports, Notifications, Settings
- [x] Components: GlassCard, Sidebar, StatCard, PageHeader, Spinner, EmptyState, Chart wrappers
- [x] Charts: Chart.js (line, bar, doughnut) with dark-mode support
- [x] Utils: attendance math (percentage, risk status, recovery calc), PDF/CSV export helpers
- [x] Dockerfile + Nginx (SPA fallback + API proxy)
- [x] Verified: `npm run build` produces production `dist/`

# Step 4: FastAPI Setup ✅

- [x] `requirements.txt` (FastAPI, SQLAlchemy 2, Pydantic v2, alembic, pytest, passlib/bcrypt)
- [x] App factory (`app/main.py`) + CORS
- [x] Core: settings (pydantic-settings), security (JWT + bcrypt), deps (get_current_user), exceptions
- [x] DB: SQLAlchemy engine/session/base
- [x] Models: User, Subject, AttendanceRecord, Notification, UserSettings
- [x] Schemas (Pydantic v2) for auth, subjects, attendance, analytics, notifications, settings
- [x] Repositories: user, subject, attendance, notification, settings
- [x] Services: attendance calc + risk rules, auth, analytics, reports (PDF/CSV)
- [x] Endpoints: auth, users, subjects, attendance (+calendar), analytics, reports, notifications, settings
- [x] Alembic migration scaffolding
- [x] Tests: security (JWT roundtrip) + attendance (risk boundary, math) — **11 passing**
- [x] Verified: app imports cleanly with **28 routes**

---

# Step 5: PostgreSQL Configuration

- [x] Initial Alembic migration (`0001_initial`) for all 6 tables: users, refresh_tokens, user_settings, subjects, attendance_records, notifications
- [x] PostgreSQL-native types (UUID pk, JSONB) with server defaults (`gen_random_uuid()`, `now()`)
- [x] Indexes on FK columns (user_id, subject_id), unique email + refresh token, unique user_settings.user_id
- [x] Complete `.env.example` template (app, security, DB, CORS, defaults)
- [x] DB connectivity check in `/health` endpoint (graceful when DB is down)
- [x] `backend/scripts/check_db.py` manual connectivity helper
- [x] Verified: offline `alembic upgrade head --sql` generates valid SQL (no DB required)
- [x] Verified: app imports with 28 routes; 11 tests pass
- [x] README + TODO roadmap updated

---

# What's Next

| # | Module | Status |
|---|---|---|
| 6 | Auth Module (frontend + backend integration) | 🔜 Next |
| 7 | Subject Module | — |
| 8 | Attendance Module | — |
| 9 | Analytics & Charts polish | — |
| 10 | Reports polish | — |
| 11 | Notifications | — |
| 12 | Settings | — |
| 13 | AI Prediction Layer (future) | — |
| 14 | CI/CD (GitHub Actions) | — |

