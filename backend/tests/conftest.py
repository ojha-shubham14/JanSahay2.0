"""Shared pytest fixtures.

Every database test runs against the test database only. The guard below
checks the database the connection is actually attached to and aborts the
whole run (pytest.exit) instead of silently skipping.
"""

from collections.abc import Generator

import pytest
from sqlalchemy import Engine, create_engine, inspect, text
from sqlalchemy.orm import Session

from app.config import settings

TEST_DATABASE_NAME: str = "jansahay_test"

_APPLY_SCHEMA_COMMAND: str = (
    '.\\venv\\Scripts\\python.exe -c "'
    "from app.config import settings; "
    "settings.DATABASE_URL = settings.TEST_DATABASE_URL; "
    "from alembic import command; from alembic.config import Config; "
    "command.upgrade(Config('alembic.ini'), 'head')"
    '"'
)


@pytest.fixture(scope="session")
def test_engine() -> Generator[Engine, None, None]:
    """Engine for the test database, verified against the live connection."""
    engine = create_engine(settings.TEST_DATABASE_URL, pool_pre_ping=True)
    with engine.connect() as connection:
        actual_name = connection.execute(text("SELECT current_database()")).scalar_one()
        if actual_name != TEST_DATABASE_NAME:
            engine.dispose()
            pytest.exit(
                "Refusing to run database tests: connected database is "
                f"'{actual_name}', expected '{TEST_DATABASE_NAME}'. "
                "Fix TEST_DATABASE_URL in backend/.env.",
                returncode=2,
            )
        if not inspect(connection).has_table("programs"):
            engine.dispose()
            pytest.exit(
                "Test database has no tables. Apply the schema with this "
                "in-process command from the backend directory:\n"
                f"  {_APPLY_SCHEMA_COMMAND}",
                returncode=2,
            )
    try:
        yield engine
    finally:
        engine.dispose()


@pytest.fixture()
def db_session(test_engine: Engine) -> Generator[Session, None, None]:
    """Session inside an outer transaction that is rolled back after the test."""
    with test_engine.connect() as connection:
        transaction = connection.begin()
        session = Session(bind=connection, join_transaction_mode="create_savepoint")
        try:
            yield session
        finally:
            session.close()
            transaction.rollback()
