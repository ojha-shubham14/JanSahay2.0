from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

PRODUCTION_FRONTEND_ORIGIN = "https://ojha-shubham14.github.io"
LOCAL_FRONTEND_ORIGINS = (
    "http://localhost:5173",
    "http://127.0.0.1:5173",
)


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

    @property
    def allowed_cors_origins(self) -> list[str]:
        """Explicit browser origins; wildcards are never accepted."""
        origins = [PRODUCTION_FRONTEND_ORIGIN, *LOCAL_FRONTEND_ORIGINS]
        for raw in self.FRONTEND_ORIGIN.split(","):
            origin = raw.strip().rstrip("/")
            if (
                not origin
                or origin == "*"
                or origin in origins
                or not origin.startswith(("http://", "https://"))
            ):
                continue
            origins.append(origin)
        return origins


settings = Settings()
