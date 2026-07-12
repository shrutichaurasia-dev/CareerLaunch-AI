"""
Settings — all external-service credentials are optional (default to empty string).
When they are missing/placeholder, dev-mode guards in security.py / gemini.py
will skip the real initialisation and fall back to mock behaviour.
"""
import secrets
from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import Optional


# Sentinel value used to detect "not configured" placeholders
_PLACEHOLDERS = {
    "", "mock-private-key", "YOUR_KEY_HERE",
    "your_gemini_api_key_here",
    "your_jsearch_rapidapi_key_here",
    "your_adzuna_app_id", "your_adzuna_app_key",
}


class Settings(BaseSettings):
    # App
    APP_NAME: str = "CareerLaunch AI"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    # SECRET_KEY has a secure default so the server always starts
    SECRET_KEY: str = secrets.token_hex(32)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Database — defaults to SQLite so zero config is needed locally
    DATABASE_URL: str = "sqlite:///./careerlaunch_dev.db"

    # Firebase — all optional; missing values enable MOCK mode
    FIREBASE_PROJECT_ID:    str = ""
    FIREBASE_PRIVATE_KEY_ID: str = ""
    FIREBASE_PRIVATE_KEY:   str = ""
    FIREBASE_CLIENT_EMAIL:  str = ""
    FIREBASE_CLIENT_ID:     str = ""
    FIREBASE_CLIENT_CERT_URL: str = ""

    # Job APIs — optional
    JSEARCH_API_KEY: str = ""
    ADZUNA_APP_ID:   str = ""
    ADZUNA_APP_KEY:  str = ""

    # Gemini AI — optional
    GEMINI_API_KEY: str = ""

    # Storage
    UPLOAD_DIR: str = "uploads"
    MAX_UPLOAD_SIZE_MB: int = 5

    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:5173"

    @property
    def origins(self) -> list[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",")]

    @property
    def firebase_ready(self) -> bool:
        """True only when real Firebase credentials are present."""
        return (
            bool(self.FIREBASE_PROJECT_ID)
            and self.FIREBASE_PRIVATE_KEY not in _PLACEHOLDERS
            and "@" in self.FIREBASE_CLIENT_EMAIL
        )

    @property
    def gemini_ready(self) -> bool:
        return bool(self.GEMINI_API_KEY) and self.GEMINI_API_KEY not in _PLACEHOLDERS

    @property
    def sqlite_mode(self) -> bool:
        return self.DATABASE_URL.startswith("sqlite")

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    return Settings()
