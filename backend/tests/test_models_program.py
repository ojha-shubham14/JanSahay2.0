from sqlalchemy import Date, DateTime, Numeric, String, Text, UniqueConstraint

from app.models.program import Program


def test_table_name() -> None:
    assert Program.__tablename__ == "programs"


def test_columns_match_dbml() -> None:
    table = Program.__table__
    assert list(table.columns.keys()) == [
        "id", "category_id", "created_by", "name", "abbreviation", "govt_level",
        "state_code", "primary_type", "purpose", "summary", "benefit_text",
        "amount_min", "amount_max", "interest_text", "tenure_text",
        "implementing_authority", "operational_status", "application_window_text",
        "scheme_version", "status", "last_verified_on", "created_at", "updated_at",
    ]
    assert [column.name for column in table.primary_key.columns] == ["id"]


def test_nullability() -> None:
    table = Program.__table__
    for name in (
        "id", "category_id", "name", "govt_level", "primary_type",
        "operational_status", "status", "created_at", "updated_at",
    ):
        assert table.columns[name].nullable is False
    for name in (
        "created_by", "abbreviation", "state_code", "purpose", "summary",
        "benefit_text", "amount_min", "amount_max", "interest_text",
        "tenure_text", "implementing_authority", "application_window_text",
        "scheme_version", "last_verified_on",
    ):
        assert table.columns[name].nullable is True


def test_column_types() -> None:
    table = Program.__table__
    for name, length in (
        ("name", 255),
        ("abbreviation", 40),
        ("govt_level", 10),
        ("state_code", 5),
        ("primary_type", 20),
        ("interest_text", 255),
        ("tenure_text", 255),
        ("implementing_authority", 255),
        ("operational_status", 20),
        ("application_window_text", 255),
        ("scheme_version", 40),
        ("status", 20),
    ):
        assert isinstance(table.columns[name].type, String)
        assert table.columns[name].type.length == length
    for name in ("purpose", "summary", "benefit_text"):
        assert isinstance(table.columns[name].type, Text)
    for name in ("amount_min", "amount_max"):
        assert isinstance(table.columns[name].type, Numeric)
        assert table.columns[name].type.precision == 14
        assert table.columns[name].type.scale == 2
    assert isinstance(table.columns["last_verified_on"].type, Date)
    assert isinstance(table.columns["created_at"].type, DateTime)
    assert table.columns["created_at"].type.timezone is False
    assert isinstance(table.columns["updated_at"].type, DateTime)
    assert table.columns["updated_at"].type.timezone is False


def test_status_defaults() -> None:
    table = Program.__table__
    operational_status = table.columns["operational_status"]
    assert operational_status.default.arg == "unclear"
    assert operational_status.server_default.arg == "unclear"
    status = table.columns["status"]
    assert status.default.arg == "draft"
    assert status.server_default.arg == "draft"


def test_timestamp_defaults() -> None:
    table = Program.__table__
    for name in ("created_at", "updated_at"):
        column = table.columns[name]
        assert str(column.server_default.arg) == "now()"
    assert table.columns["created_at"].onupdate is None
    assert str(table.columns["updated_at"].onupdate.arg) == "now()"


def test_category_fk_restricts() -> None:
    foreign_keys = Program.__table__.columns["category_id"].foreign_keys
    assert len(foreign_keys) == 1
    fk = next(iter(foreign_keys))
    assert fk.target_fullname == "categories.id"
    assert fk.ondelete == "RESTRICT"


def test_created_by_fk_restricts() -> None:
    foreign_keys = Program.__table__.columns["created_by"].foreign_keys
    assert len(foreign_keys) == 1
    fk = next(iter(foreign_keys))
    assert fk.target_fullname == "admin_users.id"
    assert fk.ondelete == "RESTRICT"


def test_single_composite_index() -> None:
    table = Program.__table__
    assert len(table.indexes) == 1
    index = next(iter(table.indexes))
    assert index.name == "ix_programs_status_category_govt_state"
    assert [column.name for column in index.columns] == [
        "status", "category_id", "govt_level", "state_code",
    ]


def test_no_unique_constraints() -> None:
    table = Program.__table__
    assert not any(
        isinstance(constraint, UniqueConstraint)
        for constraint in table.constraints
    )
    assert not any(index.unique for index in table.indexes)


def test_registered_in_metadata_after_importing_app_models() -> None:
    from app import models
    from app.models import Base

    assert "programs" in Base.metadata.tables
    assert models.Program is Program
