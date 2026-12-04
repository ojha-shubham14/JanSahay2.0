from sqlalchemy import CheckConstraint, DateTime, Integer, String, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB

from app.models.audit_log import AuditLog


def test_table_name() -> None:
    assert AuditLog.__tablename__ == "audit_log"


def test_columns_match_dbml() -> None:
    table = AuditLog.__table__
    assert list(table.columns.keys()) == [
        "id", "admin_id", "program_id", "action", "details_json", "created_at",
    ]


def test_primary_key() -> None:
    table = AuditLog.__table__
    assert [column.name for column in table.primary_key.columns] == ["id"]
    assert len(table.primary_key.columns) == 1


def test_column_types() -> None:
    table = AuditLog.__table__
    assert isinstance(table.columns["id"].type, Integer)
    assert isinstance(table.columns["admin_id"].type, Integer)
    assert isinstance(table.columns["program_id"].type, Integer)
    assert isinstance(table.columns["action"].type, String)
    assert table.columns["action"].type.length == 30
    assert isinstance(table.columns["details_json"].type, JSONB)
    assert isinstance(table.columns["created_at"].type, DateTime)
    assert table.columns["created_at"].type.timezone is False


def test_nullability() -> None:
    table = AuditLog.__table__
    for name in ("id", "admin_id", "action", "created_at"):
        assert table.columns[name].nullable is False
    for name in ("program_id", "details_json"):
        assert table.columns[name].nullable is True


def test_details_json_stores_none_as_null() -> None:
    assert AuditLog.__table__.columns["details_json"].type.none_as_null is True


def test_created_at_server_default_only() -> None:
    column = AuditLog.__table__.columns["created_at"]
    assert column.default is None
    assert column.server_default is not None
    assert column.server_default.arg.name == "now"


def test_no_other_defaults() -> None:
    table = AuditLog.__table__
    for name in ("id", "admin_id", "program_id", "action", "details_json"):
        assert table.columns[name].default is None
        assert table.columns[name].server_default is None


def test_admin_fk_restricts() -> None:
    foreign_keys = AuditLog.__table__.columns["admin_id"].foreign_keys
    assert len(foreign_keys) == 1
    fk = next(iter(foreign_keys))
    assert fk.target_fullname == "admin_users.id"
    assert fk.ondelete == "RESTRICT"


def test_program_fk_restricts() -> None:
    foreign_keys = AuditLog.__table__.columns["program_id"].foreign_keys
    assert len(foreign_keys) == 1
    fk = next(iter(foreign_keys))
    assert fk.target_fullname == "programs.id"
    assert fk.ondelete == "RESTRICT"


def test_single_index() -> None:
    table = AuditLog.__table__
    assert len(table.indexes) == 1
    index = next(iter(table.indexes))
    assert index.name == "ix_audit_log_program_id"
    assert [column.name for column in index.columns] == ["program_id"]
    assert index.unique is False


def test_no_unique_constraints() -> None:
    table = AuditLog.__table__
    assert not any(
        isinstance(constraint, UniqueConstraint)
        for constraint in table.constraints
    )
    assert not any(index.unique for index in table.indexes)


def test_no_check_constraints() -> None:
    assert not any(
        isinstance(constraint, CheckConstraint)
        for constraint in AuditLog.__table__.constraints
    )


def test_registered_in_metadata_after_importing_app_models() -> None:
    from app import models
    from app.models import Base

    assert "audit_log" in Base.metadata.tables
    assert models.AuditLog is AuditLog
