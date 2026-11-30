from sqlalchemy import CheckConstraint, String, UniqueConstraint

from app.models.document import Document

def test_no_check_constraints() -> None:
    table = Document.__table__
    assert not any(
        isinstance(constraint, CheckConstraint)
        for constraint in table.constraints
    )


def test_table_name() -> None:
    assert Document.__tablename__ == "documents"


def test_columns_match_dbml() -> None:
    table = Document.__table__
    assert list(table.columns.keys()) == [
        "id", "program_id", "name", "purpose", "requirement",
    ]
    assert [column.name for column in table.primary_key.columns] == ["id"]


def test_nullability() -> None:
    table = Document.__table__
    for name in ("id", "program_id", "name", "requirement"):
        assert table.columns[name].nullable is False
    for name in ("purpose",):
        assert table.columns[name].nullable is True


def test_column_types() -> None:
    table = Document.__table__
    assert isinstance(table.columns["name"].type, String)
    assert table.columns["name"].type.length == 255
    assert isinstance(table.columns["purpose"].type, String)
    assert table.columns["purpose"].type.length == 255
    assert isinstance(table.columns["requirement"].type, String)
    assert table.columns["requirement"].type.length == 20


def test_requirement_defaults() -> None:
    column = Document.__table__.columns["requirement"]
    assert column.default.arg == "mandatory"
    assert column.server_default is not None
    assert column.server_default.arg == "mandatory"


def test_program_fk_cascades() -> None:
    foreign_keys = Document.__table__.columns["program_id"].foreign_keys
    assert len(foreign_keys) == 1
    fk = next(iter(foreign_keys))
    assert fk.target_fullname == "programs.id"
    assert fk.ondelete == "CASCADE"


def test_single_index() -> None:
    table = Document.__table__
    assert len(table.indexes) == 1
    index = next(iter(table.indexes))
    assert index.name == "ix_documents_program_id"
    assert [column.name for column in index.columns] == ["program_id"]


def test_no_unique_constraints() -> None:
    table = Document.__table__
    assert not any(
        isinstance(constraint, UniqueConstraint)
        for constraint in table.constraints
    )
    assert not any(index.unique for index in table.indexes)


def test_registered_in_metadata_after_importing_app_models() -> None:
    from app import models
    from app.models import Base

    assert "documents" in Base.metadata.tables
    assert models.Document is Document
