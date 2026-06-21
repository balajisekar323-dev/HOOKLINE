"""
Centralized configuration for the AI Caption & Hook Generator backend.
All values are read from environment variables so the app stays
12-factor friendly and easy to deploy.
"""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent


def _bool(value: str | None, default: bool = False) -> bool:
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


class Config:
    # --- Gemini ---
    GEMINI_API_KEY: str = os.environ.get("GEMINI_API_KEY", "")
    # Default model: stable, fast, multimodal (handles video natively).
    # Override with a newer model (e.g. gemini-3.5-flash) via env if desired.
    GEMINI_MODEL: str = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")

    # --- Flask ---
    FLASK_ENV: str = os.environ.get("FLASK_ENV", "production")
    DEBUG: bool = _bool(os.environ.get("FLASK_DEBUG"), default=(FLASK_ENV == "development"))
    PORT: int = int(os.environ.get("PORT", "5000"))
    HOST: str = os.environ.get("HOST", "0.0.0.0")

    # --- CORS ---
    # Comma separated list of allowed origins, e.g. "http://localhost:5173,https://myapp.com"
    CORS_ORIGINS: str = os.environ.get("CORS_ORIGINS", "*")

    # --- Storage ---
    UPLOAD_DIR: Path = Path(os.environ.get("UPLOAD_DIR", BASE_DIR / "uploads"))
    DATA_DIR: Path = Path(os.environ.get("DATA_DIR", BASE_DIR / "data"))
    DATABASE_PATH: Path = DATA_DIR / "history.db"

    # --- Upload limits ---
    MAX_CONTENT_LENGTH_MB: int = int(os.environ.get("MAX_UPLOAD_MB", "300"))
    MAX_CONTENT_LENGTH: int = MAX_CONTENT_LENGTH_MB * 1024 * 1024

    ALLOWED_EXTENSIONS = {
        ".mp4", ".mov", ".webm", ".avi", ".mkv", ".m4v", ".mpeg", ".mpg", ".3gp",
    }
    ALLOWED_MIME_PREFIXES = ("video/",)

    # How many history entries to retain on disk before pruning oldest videos.
    MAX_HISTORY_VIDEOS: int = int(os.environ.get("MAX_HISTORY_VIDEOS", "50"))

    @classmethod
    def ensure_dirs(cls) -> None:
        cls.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
        cls.DATA_DIR.mkdir(parents=True, exist_ok=True)

    @classmethod
    def validate(cls) -> list[str]:
        """Returns a list of human-readable configuration problems, if any."""
        problems = []
        if not cls.GEMINI_API_KEY:
            problems.append(
                "GEMINI_API_KEY is not set. Create backend/.env from .env.example "
                "and add your Gemini API key."
            )
        return problems
