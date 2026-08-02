# AttendAI — Smart Student Attendance & Academic Assistant

> **Tagline:** Track. Predict. Improve.

**AttendAI** is a modern SaaS-style web application built exclusively for **students**. Students manually log whether they attended each lecture, and the system calculates real-time attendance percentages, tracks history, provides charts and analytics, generates downloadable reports (PDF/CSV), and warns about attendance shortages before they become critical.

---

## ✨ Features

- Real-time attendance percentage per subject
- Attendance history timeline & filters
- Charts, analytics & calendar views
- PDF / CSV report export
- Attendance risk warnings (default threshold: **75%**)
- *(Future)* AI-powered predictions, recovery suggestions & study planner

## 🔑 Demo Account

Try the app instantly with pre-seeded sample data (4 subjects, 2 months of attendance history, notifications):

```
Email:    demo@attendai.app
Password: demo1234
```

You can also use the **"Use demo account"** button on the login page to auto-fill these credentials.
To (re)seed the demo data:

```bash
cd backend
python scripts/seed_demo.py
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript, Tailwind CSS, Chart.js, Framer Motion |
| Backend | Python FastAPI, SQLAlchemy 2.0, Pydantic v2 |
| Database | PostgreSQL 16 |
| Auth | JWT (access + refresh token flow) |
| Deployment | Docker + Docker Compose, Nginx |

---

## 📁 Project Structure

```
attendai/
├── docs/
│   └── ARCHITECTURE.md          # Source-of-truth blueprint (Step 1 ✅)
├── frontend/                    # React + TypeScript SPA (Step 3)
├── backend/                     # FastAPI service (Step 4)
├── docker-compose.yml           # Built in Step 20
├── .env.example                 # Environment variable template
└── README.md                    # This file
```

> Folders are created **gradually** as modules are completed. See `docs/ARCHITECTURE.md` for the full roadmap.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- Python 3.12+
- PostgreSQL 16 (or Docker)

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

## 🚀 Deploy to Render (Blueprint)

This repo ships a [`render.yaml`](render.yaml) blueprint that provisions three
resources automatically: **PostgreSQL**, the **FastAPI backend** (Docker image
built from `backend/Dockerfile`), and the **React frontend** (static site).

1. Push this repo to GitHub.
2. In the [Render Dashboard](https://render.com) click **New +** → **Blueprint**.
3. Select the repo and confirm. Render reads `render.yaml` and provisions all
   services with the correct root directories and Dockerfiles automatically —
   no manual "Root Directory" or "Dockerfile" overrides needed.
4. After the first deploy, update the placeholder URLs in the Render dashboard:
   - Backend → **Environment** → `BACKEND_CORS_ORIGINS` → your real frontend URL.
   - Frontend → **Environment** → `VITE_API_BASE_URL` → your real backend URL + `/api/v1`.

**Fallback (manual "New Web Service → Docker"):** a root-level `Dockerfile` is
included so even a Docker deploy with the repo root as the build context works —
it builds the FastAPI backend and runs migrations + Uvicorn on `$PORT`.

---

## 📖 Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Full system architecture, API design, database schema, and module roadmap.

---

## 🗺 Roadmap

| # | Module | Status |
|---|---|---|
| 1 | Project Architecture | ✅ Done |
| 2 | Folder Structure | ✅ Done |
| 3 | React Setup | ✅ Done |
| 4 | FastAPI Setup | ✅ Done |
| 5 | PostgreSQL Configuration | ✅ Done |
| 6 | Auth Module (frontend + backend integration) | ✅ Done |
| — | Responsive Design (Phone + Desktop) | ✅ Done |
| 7 | Subject Module | — |
| ... | (remaining modules) | — |

