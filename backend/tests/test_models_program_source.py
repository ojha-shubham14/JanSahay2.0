from sqlalchemy import CheckConstraint, Date, Integer, String, UniqueConstraint

from app.models.program_source import ProgramSource


def test_table_name() -> None:
    assert ProgramSource.__tablename__ == "program_sources"


def test_columns_match_dbml() -> None:
    table = ProgramSource.__table__
    assert list(table.columns.keys()) == [
        "id", "program_id", "source_level", "title", "url",
        "section", "date_accessed",
    ]


def test_primary_key() -> None:
    table = ProgramSource.__table__
    assert [column.name for column in table.primary_key.columns] == ["id"]
    assert len(table.primary_key.columns) == 1


def test_column_types() -> None:
    table = ProgramSource.__table__
    assert isinstance(table.columns["id"].type, Integer)
    assert isinstance(table.columns["program_id"].type, Integer)
    for name, length in (
        ("source_level", 5),
        ("title", 255),
        ("url", 500),
        ("section", 255),
    ):
        assert isinstance(table.columns[name].type, String)
        assert table.columns[name].type.length == length
    assert isinstance(table.columns["date_accessed"].type, Date)


def test_nullability() -> None:
    table = ProgramSource.__table__
    for name in ("id", "program_id", "source_level", "title", "url", "date_accessed"):
        assert table.columns[name].nullable is False
    assert table.columns["section"].nullable is True


def test_no_defaults() -> None:
    table = ProgramSource.__table__
    for name in ("id", "program_id", "source_level", "title", "url", "section", "date_accessed"):
        assert table.columns[name].default is None
        assert table.columns[name].server_default is None


def test_program_fk_cascades() -> None:
    foreign_keys = ProgramSource.__table__.columns["program_id"].foreign_keys
    assert len(foreign_keys) == 1
    fk = next(iter(foreign_keys))
    assert fk.target_fullname == "programs.id"
    assert fk.ondelete == "CASCADE"


def test_single_index() -> None:
    table = ProgramSource.__table__
    assert len(table.indexes) == 1
    index = next(iter(table.indexes))
    assert index.name == "ix_program_sources_program_id"
    assert [column.name for column in index.columns] == ["program_id"]
    assert index.unique is False


def test_no_unique_constraints() -> None:
    table = ProgramSource.__table__
    assert not any(
        isinstance(constraint, UniqueConstraint)
        for constraint in table.constraints
    )
    assert not any(index.unique for index in table.indexes)


def test_no_check_constraints() -> None:
    assert not any(
        isinstance(constraint, CheckConstraint)
        for constraint in ProgramSource.__table__.constraints
    )


def test_registered_in_metadata_after_importing_app_models() -> None:
    from app import models
    from app.models import Base

    assert "program_sources" in Base.metadata.tables
    assert models.ProgramSource is ProgramSource
