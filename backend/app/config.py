from pydantic_settings import BaseSettings, SettingsConfigDict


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
    BANK_LOOKUP_TIMEOUT_SECONDS: float = 12.0

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
