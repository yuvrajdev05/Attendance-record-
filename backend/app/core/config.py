from functools import lru_cache
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment / .env."""

    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )

    # App
    APP_NAME: str = "AttendAI"
    API_V1_PREFIX: str = "/api/v1"
    DEBUG: bool = False

    # Security
    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    RESET_TOKEN_EXPIRE_MINUTES: int = 30

    # Database
    # Explicit connection URL. When unset, the app uses SQLite (local dev
    # without PostgreSQL). Production / Docker sets DATABASE_URL explicitly.
    DATABASE_URL: str | None = None
    POSTGRES_USER: str = "attendai"
    POSTGRES_PASSWORD: str = "attendai"
    POSTGRES_HOST: str = "localhost"
    POSTGRES_PORT: str = "5432"
    POSTGRES_DB: str = "attendai"

    # CORS
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
    ]

    # Defaults
    DEFAULT_THRESHOLD_PCT: int = 75

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, v):
        if isinstance(v, str):
            if v.lower() == "[]":
                return []
            if v.startswith("["):
                import json

                return json.loads(v)
            return [o.strip() for o in v.split(",")]
        return v

    @property
    def database_url(self) -> str:
        if self.DATABASE_URL:
            return self.DATABASE_URL
        # No explicit URL -> local-dev fallback so the app works without PostgreSQL.
        return "sqlite:///./attendai.db"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

