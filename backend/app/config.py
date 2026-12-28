from urllib.parse import urlsplit

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

PRODUCTION_FRONTEND_ORIGIN = "https://ojha-shubham14.github.io"
LOCAL_FRONTEND_ORIGINS = (
    "http://localhost:5173",
    "http://127.0.0.1:5173",
)


def _is_local_origin(origin: str) -> bool:
    try:
        host = (urlsplit(origin).hostname or "").lower()
    except ValueError:
        return False
    return host in {"localhost", "127.0.0.1", "::1"}


class Settings(BaseSettings):
    APP_ENV: str = "development"
    DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@localhost:5432/jansahay_dev"
    TEST_DATABASE_URL: str = (
        "postgresql+psycopg://postgres:postgres@localhost:5432/jansahay_test"
    )
    FRONTEND_ORIGIN: str = "http://localhost:5173"
    BANK_LOOKUP_OVERPASS_URLS: str = (
        "https://overpass-api.de/api/interpreter,"
        "https://ovp.dresel.systems/api-as/interpreter,"
        "https://maps.mail.ru/osm/tools/overpass/api/interpreter"
    )
    BANK_LOOKUP_TIMEOUT_SECONDS: float = Field(default=12.0, gt=0)
    MATCH_RATE_LIMIT_REQUESTS: int = Field(default=60, gt=0)
    BANK_RATE_LIMIT_REQUESTS: int = Field(default=30, gt=0)
    RATE_LIMIT_WINDOW_SECONDS: int = Field(default=60, gt=0)
    MAX_REQUEST_BODY_BYTES: int = Field(default=16 * 1024, gt=0)

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("DATABASE_URL", "TEST_DATABASE_URL")
    @classmethod
    def _normalize_psycopg_url(cls, value: str) -> str:
        """Accept Neon's postgresql:// URL while using the psycopg driver."""
        for prefix in ("postgres://", "postgresql://"):
            if value.startswith(prefix):
                return f"postgresql+psycopg://{value[len(prefix):]}"
        return value

    @property
    def allowed_cors_origins(self) -> list[str]:
        """Explicit browser origins; wildcards are never accepted."""
        is_production = self.APP_ENV.strip().lower() == "production"
        origins = [PRODUCTION_FRONTEND_ORIGIN]
        if not is_production:
            origins.extend(LOCAL_FRONTEND_ORIGINS)
        for raw in self.FRONTEND_ORIGIN.split(","):
            origin = raw.strip().rstrip("/")
            if (
                not origin
                or origin == "*"
                or origin in origins
                or not origin.startswith(("http://", "https://"))
            ):
                continue
            if is_production and _is_local_origin(origin):
                continue
            origins.append(origin)
        return origins


settings = Settings()
