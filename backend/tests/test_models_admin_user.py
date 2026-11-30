from sqlalchemy import Boolean, DateTime, String, UniqueConstraint
from sqlalchemy.sql.elements import TextClause
from sqlalchemy.sql.functions import now as sql_now

from app.models.admin_user import AdminUser


def test_table_name() -> None:
    assert AdminUser.__tablename__ == "admin_users"


def test_columns_match_dbml() -> None:
    table = AdminUser.__table__
    assert list(table.columns.keys()) == [
        "id", "email", "password_hash", "role", "is_active", "created_at",
    ]
    assert table.columns["id"].primary_key is True
    assert table.columns["email"].nullable is False
    assert isinstance(table.columns["email"].type, String)
    assert table.columns["email"].type.length == 255
    assert table.columns["email"].unique is True
    assert table.columns["password_hash"].nullable is False
    assert isinstance(table.columns["password_hash"].type, String)
    assert table.columns["password_hash"].type.length == 255
    assert table.columns["role"].nullable is False
    assert isinstance(table.columns["role"].type, String)
    assert table.columns["role"].type.length == 20
    assert table.columns["is_active"].nullable is False
    assert isinstance(table.columns["is_active"].type, Boolean)
    assert table.columns["created_at"].nullable is False
    assert isinstance(table.columns["created_at"].type, DateTime)
    assert table.columns["created_at"].type.timezone is False


def test_python_side_defaults() -> None:
    table = AdminUser.__table__
    assert table.columns["role"].default is not None
    assert table.columns["role"].default.arg == "admin"
    assert table.columns["is_active"].default is not None
    assert table.columns["is_active"].default.arg is True
    assert table.columns["created_at"].default is None


def test_server_defaults() -> None:
    table = AdminUser.__table__

    role = table.columns["role"].server_default
    assert role is not None
    assert role.arg == "admin"
    assert isinstance(role.arg, str)

    is_active = table.columns["is_active"].server_default
    assert is_active is not None
    assert isinstance(is_active.arg, TextClause)
    assert str(is_active.arg) == "true"

    created_at = table.columns["created_at"].server_default
    assert created_at is not None
    assert isinstance(created_at.arg, sql_now)


def test_email_has_unique_constraint() -> None:
    constraint = next(
        c for c in AdminUser.__table__.constraints
        if isinstance(c, UniqueConstraint)
        and [column.name for column in c.columns] == ["email"]
    )
    assert [column.name for column in constraint.columns] == ["email"]


def test_no_indexes() -> None:
    assert AdminUser.__table__.indexes == set()


def test_registered_in_metadata_after_importing_app_models() -> None:
    from app import models
    from app.models import Base

    assert "admin_users" in Base.metadata.tables
    assert models.AdminUser is AdminUser
