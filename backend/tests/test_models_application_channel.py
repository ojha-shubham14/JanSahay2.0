from sqlalchemy import CheckConstraint, Date, Integer, String, UniqueConstraint

from app.models.application_channel import ApplicationChannel


def test_table_name() -> None:
    assert ApplicationChannel.__tablename__ == "application_channels"


def test_columns_match_dbml() -> None:
    table = ApplicationChannel.__table__
    assert list(table.columns.keys()) == [
        "id", "program_id", "channel_type", "name", "url",
        "contact_info", "verification_status", "verified_on",
    ]


def test_primary_key() -> None:
    table = ApplicationChannel.__table__
    assert [column.name for column in table.primary_key.columns] == ["id"]
    assert len(table.primary_key.columns) == 1


def test_column_types() -> None:
    table = ApplicationChannel.__table__
    assert isinstance(table.columns["id"].type, Integer)
    assert isinstance(table.columns["program_id"].type, Integer)
    for name, length in (
        ("channel_type", 20),
        ("name", 255),
        ("url", 500),
        ("contact_info", 255),
        ("verification_status", 20),
    ):
        assert isinstance(table.columns[name].type, String)
        assert table.columns[name].type.length == length
    assert isinstance(table.columns["verified_on"].type, Date)


def test_nullability() -> None:
    table = ApplicationChannel.__table__
    for name in ("id", "program_id", "channel_type", "name", "verification_status"):
        assert table.columns[name].nullable is False
    for name in ("url", "contact_info", "verified_on"):
        assert table.columns[name].nullable is True


def test_program_fk_cascades() -> None:
    foreign_keys = ApplicationChannel.__table__.columns["program_id"].foreign_keys
    assert len(foreign_keys) == 1
    fk = next(iter(foreign_keys))
    assert fk.target_fullname == "programs.id"
    assert fk.ondelete == "CASCADE"


def test_verification_status_defaults() -> None:
    column = ApplicationChannel.__table__.columns["verification_status"]
    assert column.default.arg == "unverified"
    assert column.server_default is not None
    assert column.server_default.arg == "unverified"


def test_single_index() -> None:
    table = ApplicationChannel.__table__
    assert len(table.indexes) == 1
    index = next(iter(table.indexes))
    assert index.name == "ix_application_channels_program_id"
    assert [column.name for column in index.columns] == ["program_id"]
    assert index.unique is False


def test_no_unique_constraints() -> None:
    table = ApplicationChannel.__table__
    assert not any(
        isinstance(constraint, UniqueConstraint)
        for constraint in table.constraints
    )
    assert not any(index.unique for index in table.indexes)


def test_no_check_constraints() -> None:
    assert not any(
        isinstance(constraint, CheckConstraint)
        for constraint in ApplicationChannel.__table__.constraints
    )


def test_registered_in_metadata_after_importing_app_models() -> None:
    from app import models
    from app.models import Base

    assert "application_channels" in Base.metadata.tables
    assert models.ApplicationChannel is ApplicationChannel
