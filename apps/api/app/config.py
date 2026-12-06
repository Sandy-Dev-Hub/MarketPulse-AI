from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    app_env: str = "development"
    log_level: str = "INFO"
    database_url: str = ""
    local_sqlite_path: str = "data/marketpulse.db"
    redis_url: str = "redis://localhost:6379/0"
    finnhub_api_key: str = ""
    newsapi_key: str = ""
    cors_origins: list[str] = ["http://localhost:3000"]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def sqlite_path(self) -> Path:
        base_dir = Path(__file__).resolve().parent.parent
        p = Path(self.local_sqlite_path)
        return p if p.is_absolute() else base_dir / p


@lru_cache
def get_settings() -> Settings:
    return Settings()
