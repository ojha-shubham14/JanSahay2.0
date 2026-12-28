from pytest import MonkeyPatch
from sqlalchemy.engine import Engine, make_url
from sqlalchemy.orm import Session

from app.config import Settings, settings
from app.core.db import SessionLocal, engine, get_db


def test_engine_is_created_from_settings_url() -> None:
    expected = make_url(settings.DATABASE_URL)
    assert isinstance(engine, Engine)
    assert engine.url.drivername == expected.drivername
    assert engine.url.database == expected.database


def test_engine_uses_psycopg_driver() -> None:
    assert engine.url.drivername == "postgresql+psycopg"


def test_session_factory_is_bound_to_engine() -> None:
    assert SessionLocal.kw["bind"] is engine
    assert issubclass(SessionLocal.class_, Session)


def test_session_factory_does_not_open_a_connection() -> None:
    session = SessionLocal()
    try:
        assert session.get_bind() is engine
        assert engine.pool.checkedout() == 0
    finally:
        session.close()


def test_get_db_yields_exactly_one_session() -> None:
    dependency = get_db()
    session = next(dependency)
    assert isinstance(session, Session)
    try:
        next(dependency)
    except StopIteration:
        pass
    else:
        raise AssertionError("get_db should yield exactly once")


def test_default_settings_url_uses_psycopg_and_dev_database(
    monkeypatch: MonkeyPatch,
) -> None:
    monkeypatch.delenv("DATABASE_URL", raising=False)
    default_settings = Settings(_env_file=None)
    assert default_settings.DATABASE_URL.startswith("postgresql+psycopg://")
    assert default_settings.DATABASE_URL.endswith("/jansahay_dev")


def test_default_test_database_url_targets_jansahay_test(
    monkeypatch: MonkeyPatch,
) -> None:
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.delenv("TEST_DATABASE_URL", raising=False)
    default_settings = Settings(_env_file=None)
    assert default_settings.TEST_DATABASE_URL.endswith("/jansahay_test")
    assert default_settings.TEST_DATABASE_URL != default_settings.DATABASE_URL


def test_neon_style_database_url_uses_psycopg_driver() -> None:
    neon_url = (
        "postgresql://user:password@ep-example.ap-southeast-1.aws.neon.tech/"
        "jansahay_dev?sslmode=require&channel_binding=require"
    )
    configured = Settings(_env_file=None, DATABASE_URL=neon_url)

    assert configured.DATABASE_URL == neon_url.replace(
        "postgresql://", "postgresql+psycopg://", 1
    )
    assert "sslmode=require" in configured.DATABASE_URL
    assert "channel_binding=require" in configured.DATABASE_URL


def test_postgres_alias_database_url_uses_psycopg_driver() -> None:
    configured = Settings(
        _env_file=None,
        DATABASE_URL="postgres://user:password@example.test/jansahay_dev",
        TEST_DATABASE_URL="postgres://user:password@example.test/jansahay_test",
    )

    assert configured.DATABASE_URL.startswith("postgresql+psycopg://")
    assert configured.TEST_DATABASE_URL.startswith("postgresql+psycopg://")
