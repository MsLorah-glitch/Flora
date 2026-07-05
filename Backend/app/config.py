from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(ROOT_DIR / ".env", ROOT_DIR / "Backend" / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "SYSTEM WITNESS™"
    app_version: str = "1.0.0"
    debug: bool = False
    host: str = "0.0.0.0"
    port: int = 8000
    log_level: str = "INFO"
    log_file: str = ".data/witness.log"

    database_path: str = ".data/witness.db"
    evidence_dir: str = ".data/evidence"

    admin_api_key: str = "change-me-to-a-long-random-string"
    admin_notification_email: str = "florahgodfrey331@gmail.com"

    smtp_host: str | None = None
    smtp_port: int = 587
    smtp_user: str | None = None
    smtp_pass: str | None = None

    monitor_interval_seconds: float = 2.0
    history_points: int = 20
    freeze_cpu_stall_threshold: float = 95.0
    freeze_ram_threshold: float = 92.0
    freeze_stall_seconds: float = 8.0

    cors_origins: str = "http://localhost:5173,http://localhost:8888,http://127.0.0.1:5173"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def db_path(self) -> Path:
        path = Path(self.database_path)
        if not path.is_absolute():
            path = ROOT_DIR / path
        return path

    @property
    def evidence_path(self) -> Path:
        path = Path(self.evidence_dir)
        if not path.is_absolute():
            path = ROOT_DIR / path
        return path

    @property
    def log_path(self) -> Path:
        path = Path(self.log_file)
        if not path.is_absolute():
            path = ROOT_DIR / path
        return path

    @property
    def smtp_configured(self) -> bool:
        return bool(self.smtp_host and self.smtp_user and self.smtp_pass)


@lru_cache
def get_settings() -> Settings:
    return Settings()
