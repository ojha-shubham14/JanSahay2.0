from sqlalchemy import Integer, String, Text, UniqueConstraint
from sqlalchemy.sql.elements import TextClause

from app.models.category import Category


def test_table_name() -> None:
    assert Category.__tablename__ == "categories"


def test_columns_match_dbml() -> None:
    table = Category.__table__
    assert list(table.columns.keys()) == [
        "id", "code", "name", "description", "display_order",
        "category_group_id",
    ]
    assert table.columns["id"].primary_key is True
    assert table.columns["code"].nullable is False
    assert isinstance(table.columns["code"].type, String)
    assert table.columns["code"].type.length == 40
    assert table.columns["code"].unique is True
    assert table.columns["name"].nullable is False
    assert isinstance(table.columns["name"].type, String)
    assert table.columns["name"].type.length == 100
    assert table.columns["description"].nullable is True
    assert isinstance(table.columns["description"].type, Text)
    assert table.columns["display_order"].nullable is False
    assert isinstance(table.columns["display_order"].type, Integer)


def test_display_order_defaults() -> None:
    column = Category.__table__.columns["display_order"]
    assert column.default is not None
    assert column.default.arg == 0
    assert column.server_default is not None
    assert isinstance(column.server_default.arg, TextClause)
    assert str(column.server_default.arg) == "0"


def test_code_has_unique_constraint() -> None:
    constraint = next(
        c for c in Category.__table__.constraints
        if isinstance(c, UniqueConstraint)
        and [column.name for column in c.columns] == ["code"]
    )
    assert [column.name for column in constraint.columns] == ["code"]


def test_category_group_index() -> None:
    table = Category.__table__
    assert len(table.indexes) == 1
    index = next(iter(table.indexes))
    assert index.name == "ix_categories_category_group_id"
    assert [column.name for column in index.columns] == ["category_group_id"]


def test_category_group_fk_sets_null() -> None:
    foreign_keys = Category.__table__.columns["category_group_id"].foreign_keys
    assert len(foreign_keys) == 1
    fk = next(iter(foreign_keys))
    assert fk.target_fullname == "category_groups.id"
    assert fk.ondelete == "SET NULL"


def test_registered_in_metadata_after_importing_app_models() -> None:
    from app import models
    from app.models import Base

    assert "categories" in Base.metadata.tables
    assert models.Category is Category
