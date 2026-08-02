# Render Deployment — Task Checklist

- [x] Analyze project structure and identify tech stack (FastAPI + React/Vite + PostgreSQL)
- [x] Create `render.yaml` blueprint at repo root (PostgreSQL + backend web service + frontend static site)
- [x] Add `backend/Procfile` (Alembic migrations + Uvicorn on `$PORT`)
- [x] Update `backend/Dockerfile` to bind `$PORT` and run Alembic migrations
- [x] Verify backend tests pass (11 passed) and frontend production build succeeds (tsc clean)
- [x] Add local diagnostic output files (`build_fp.txt`, `diag.txt`, `fp_test.txt`, `fp_test2.txt`, `pytest_out.txt`, `tsc.txt`, `tsc2.txt`) to `.gitignore`
- [x] Stage and commit all deployment/auth/README changes
- [x] Push repo to `origin/main` on GitHub (`60030c0`)
- [x] Fix Render "Dockerfile not found" error:
  - [x] Add root-level `Dockerfile` (builds backend from repo root)
  - [x] Add `.dockerignore` (root, backend/, frontend/) to keep build contexts lean
  - [x] Update `render.yaml` backend to `runtime: docker` with `rootDir: backend` + `dockerfilePath: ./Dockerfile`
  - [x] Push fix (`faafd65`)
- [ ] Deploy via Render "Blueprint" (dashboard action — see README/ARCHITECTURE or the comments in `render.yaml`)
- [ ] After first deploy, update `BACKEND_CORS_ORIGINS` and `VITE_API_BASE_URL` to real URLs if service names changed

