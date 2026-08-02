"""Seed the database with a demo user + realistic sample data.

Demo credentials:
    Email:    demo@attendai.app
    Password: demo1234

Usage:
    cd backend
    python scripts/seed_demo.py

Idempotent: if the demo user already exists, it is removed and re-created
(so re-running always gives a fresh, predictable dataset).
"""
import os
import random
import sys
from datetime import date, timedelta

# Ensure backend/ is importable as the `app` package when run as a script.
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import select

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.attendance import AttendanceRecord
from app.models.notification import Notification
from app.models.subject import Subject
from app.models.user import User, UserSettings

DEMO_EMAIL = "demo@attendai.app"
DEMO_PASSWORD = "demo1234"
DEMO_NAME = "Demo Student"

SUBJECTS = [
    {"name": "Data Structures", "code": "CS201", "instructor": "Dr. Patel", "color": "#6366f1"},
    {"name": "Linear Algebra", "code": "MA101", "instructor": "Prof. Kim", "color": "#f59e0b"},
    {"name": "Operating Systems", "code": "CS301", "instructor": "Dr. Nguyen", "color": "#10b981"},
    {"name": "Digital Logic", "code": "EC201", "instructor": "Prof. Silva", "color": "#ef4444"},
]

# Attendance probability per subject -> some above threshold (safe), one below (at risk).
ATTENDANCE_RATES = {"CS201": 0.85, "MA101": 0.72, "CS301": 0.90, "EC201": 0.93}

HISTORY_DAYS = 60  # generate ~2 months of lecture history


def seed() -> None:
    db = SessionLocal()
    try:
        # Remove existing demo user (cascades to subjects/attendance/notifications).
        existing = db.execute(
            select(User).where(User.email == DEMO_EMAIL)
        ).scalar_one_or_none()
        if existing:
            db.delete(existing)
            db.commit()

        user = User(
            full_name=DEMO_NAME,
            email=DEMO_EMAIL,
            hashed_password=hash_password(DEMO_PASSWORD),
            role="student",
            is_active=True,
        )
        user.settings = UserSettings(dark_mode=False, threshold_pct=75, notification_prefs={})
        db.add(user)
        db.flush()

        subjects = []
        for spec in SUBJECTS:
            subject = Subject(
                user_id=user.id,
                name=spec["name"],
                code=spec["code"],
                instructor=spec["instructor"],
                color=spec["color"],
            )
            db.add(subject)
            db.flush()
            subjects.append(subject)

        rng = random.Random(20240101)  # deterministic seed -> same data each run
        today = date.today()
        total_attended = 0
        total_held = 0
        for subject in subjects:
            rate = ATTENDANCE_RATES[subject.code]
            # ~2 lectures/week over HISTORY_DAYS
            for offset in range(HISTORY_DAYS):
                d = today - timedelta(days=offset)
                if d.weekday() >= 5:  # skip weekends
                    continue
                if rng.random() > 0.55:  # not every day has a lecture
                    continue
                attended = rng.random() < rate
                total_held += 1
                total_attended += int(attended)
                db.add(
                    AttendanceRecord(
                        user_id=user.id,
                        subject_id=subject.id,
                        attended=attended,
                        date=d,
                        note="",
                    )
                )

        # Seed a couple of notifications (risk warning + info).
        db.add(
            Notification(
                user_id=user.id,
                title="Attendance at risk",
                message="Linear Algebra (MA101) is below the 75% threshold. Attend 4 of the next 5 classes to recover.",
                type="warning",
                is_read=False,
            )
        )
        db.add(
            Notification(
                user_id=user.id,
                title="Welcome to AttendAI",
                message="Start logging your lectures every day to keep your attendance on track!",
                type="info",
                is_read=False,
            )
        )

        db.commit()

        overall_pct = round(100 * total_attended / total_held, 1) if total_held else 0
        print("Demo account seeded successfully.")
        print(f"  Email:    {DEMO_EMAIL}")
        print(f"  Password: {DEMO_PASSWORD}")
        print(f"  Subjects: {', '.join(s.code for s in subjects)}")
        print(f"  Records:  {total_held} lectures ({overall_pct}% overall attendance)")
        print("  Notifications: 2")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()

