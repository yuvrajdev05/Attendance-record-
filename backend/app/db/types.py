"""Cross-dialect column types.

PostgreSQL is the production database, but local development without a
running PostgreSQL server falls back to SQLite. These type aliases render
native PostgreSQL types when connected to PostgreSQL and portable types
otherwise (e.g. SQLite).
"""
from sqlalchemy import JSON, Uuid
from sqlalchemy.dialects.postgresql import JSONB, UUID as PG_UUID

# UUID: native PostgreSQL UUID on Postgres, portable CHAR(32) on SQLite.
UUID = PG_UUID(as_uuid=True).with_variant(Uuid(as_uuid=True), "sqlite")

# JSONB on PostgreSQL, JSON everywhere else (SQLite).
JSONType = JSON().with_variant(JSONB, "postgresql")

