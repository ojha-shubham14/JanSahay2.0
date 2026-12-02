"""Database tests for the db_session fixture: real connection, real rollback."""

from sqlalchemy import select, text
from sqlalchemy.orm import Session

from app.models.category import Category
from tests.conftest import TEST_DATABASE_NAME

ROLLBACK_CODE = "self_employment"
ROLLBACK_NAME = "db_session rollback probe"


def test_db_session_is_connected_to_the_test_database(db_session: Session) -> None:
    actual_name = db_session.execute(text("SELECT current_database()")).scalar_one()
    assert actual_name == TEST_DATABASE_NAME


def test_db_session_sees_its_own_insert(db_session: Session) -> None:
    db_session.add(Category(code=ROLLBACK_CODE, name=ROLLBACK_NAME))
    db_session.flush()

    found = db_session.scalar(select(Category).where(Category.name == ROLLBACK_NAME))
    assert found is not None
    assert found.code == ROLLBACK_CODE


def test_db_session_insert_was_rolled_back(db_session: Session) -> None:
    found = db_session.scalar(select(Category).where(Category.name == ROLLBACK_NAME))
    assert found is None
