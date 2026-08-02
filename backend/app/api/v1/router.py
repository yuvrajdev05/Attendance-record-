from fastapi import APIRouter

from app.api.v1.endpoints import (
    analytics,
    attendance,
    auth,
    notifications,
    reports,
    settings,
    subjects,
    users,
)

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(subjects.router)
api_router.include_router(attendance.router)
api_router.include_router(analytics.router)
api_router.include_router(reports.router)
api_router.include_router(notifications.router)
api_router.include_router(settings.router)

