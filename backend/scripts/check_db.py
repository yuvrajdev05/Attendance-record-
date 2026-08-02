"""Manual PostgreSQL connectivity check.

Usage:
    cd backend
    python scripts/check_db.py

Prints OK and exits 0 on success, prints the error and exits 1 on failure.
"""
import sys

from sqlalchemy import text

from app.core.config import settings
from app.db.session import engine


def main() -> int:
    # Mask the password in the printed URL for safety.
    url = settings.database_url.replace(
        settings.POSTGRES_PASSWORD, "****", 1
    ) if settings.POSTGRES_PASSWORD else settings.database_url
    print(f"Checking database: {url}")
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        print("OK: database connection successful")
        return 0
    except Exception as exc:  # pragma: no cover - depends on live DB
        print(f"FAILED: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())

