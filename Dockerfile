# =============================================================================
# Root Dockerfile — builds the AttendAI FastAPI backend.
# =============================================================================
# Purpose:
#   Render (and other PaaS) sometimes expect a Dockerfile at the repository
#   root. This file lets you deploy the backend from the repo root with:
#       Runtime: Docker
#       Root Directory: (repo root)
#   with no manual changes. It mirrors backend/Dockerfile but copies the
#   backend/ subfolder into the image.
#
#   The blueprint (render.yaml) builds the backend from backend/Dockerfile
#   directly; this root-level Dockerfile is a fallback so ANY deployment
#   flow (Blueprint or manual "New Web Service -> Docker") succeeds without
#   a "Dockerfile not found" error.
# =============================================================================

# ---- Build stage ----
FROM python:3.12-slim AS build
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

COPY backend/requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

# ---- Run stage ----
FROM python:3.12-slim
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

COPY --from=build /install /usr/local
COPY backend/ .

EXPOSE 8000
# Run Alembic migrations, then start Uvicorn on Render's $PORT
# (falls back to 8000 for local docker-compose, which overrides this command).
CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]

