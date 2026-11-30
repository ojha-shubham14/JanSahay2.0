from sqlalchemy import Integer, String, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.sql.elements import TextClause

from app.models.question import Question


def test_table_name() -> None:
    assert Question.__tablename__ == "questions"


def test_columns_match_dbml() -> None:
    table = Question.__table__
    assert list(table.columns.keys()) == [
        "id", "category_id", "field_key", "label", "help_text", "why_we_ask",
        "answer_type", "options_json", "display_order", "depends_on_key",
        "depends_on_value",
    ]
    assert table.columns["id"].primary_key is True


def test_field_key_is_unique() -> None:
    table = Question.__table__
    assert table.columns["field_key"].unique is True
    constraint = next(
        c for c in table.constraints
        if isinstance(c, UniqueConstraint)
        and [column.name for column in c.columns] == ["field_key"]
    )
    assert [column.name for column in constraint.columns] == ["field_key"]


def test_nullability() -> None:
    table = Question.__table__
    for name in ("field_key", "label", "answer_type", "display_order"):
        assert table.columns[name].nullable is False
    for name in (
        "category_id", "help_text", "why_we_ask", "options_json",
        "depends_on_key", "depends_on_value",
    ):
        assert table.columns[name].nullable is True


def test_column_types() -> None:
    table = Question.__table__
    assert isinstance(table.columns["field_key"].type, String)
    assert table.columns["field_key"].type.length == 60
    assert isinstance(table.columns["label"].type, String)
    assert table.columns["label"].type.length == 255
    assert isinstance(table.columns["answer_type"].type, String)
    assert table.columns["answer_type"].type.length == 20
    assert isinstance(table.columns["depends_on_key"].type, String)
    assert table.columns["depends_on_key"].type.length == 60
    assert isinstance(table.columns["depends_on_value"].type, String)
    assert table.columns["depends_on_value"].type.length == 100
    assert isinstance(table.columns["help_text"].type, Text)
    assert isinstance(table.columns["why_we_ask"].type, Text)
    assert isinstance(table.columns["options_json"].type, JSONB)
    assert table.columns["options_json"].type.none_as_null is False
    assert isinstance(table.columns["display_order"].type, Integer)


def test_display_order_defaults() -> None:
    column = Question.__table__.columns["display_order"]
    assert column.default is not None
    assert column.default.arg == 0
    assert column.server_default is not None
    assert isinstance(column.server_default.arg, TextClause)
    assert str(column.server_default.arg) == "0"


def test_category_fk_restricts() -> None:
    foreign_keys = Question.__table__.columns["category_id"].foreign_keys
    assert len(foreign_keys) == 1
    fk = next(iter(foreign_keys))
    assert fk.target_fullname == "categories.id"
    assert fk.ondelete == "RESTRICT"


def test_single_composite_index() -> None:
    table = Question.__table__
    assert len(table.indexes) == 1
    index = next(iter(table.indexes))
    assert index.name == "ix_questions_category_id_display_order"
    assert [column.name for column in index.columns] == ["category_id", "display_order"]


def test_registered_in_metadata_after_importing_app_models() -> None:
    from app import models
    from app.models import Base

    assert "questions" in Base.metadata.tables
    assert models.Question is Question
