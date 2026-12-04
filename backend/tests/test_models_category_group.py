from sqlalchemy import Integer, String, UniqueConstraint
from sqlalchemy.sql.elements import TextClause

from app.models.category import Category
from app.models.category_group import CategoryGroup


def test_table_name() -> None:
    assert CategoryGroup.__tablename__ == "category_groups"


def test_columns_match_schema() -> None:
    table = CategoryGroup.__table__
    assert list(table.columns.keys()) == [
        "id", "code", "name", "display_order",
    ]
    assert table.columns["id"].primary_key is True
    assert table.columns["code"].nullable is False
    assert isinstance(table.columns["code"].type, String)
    assert table.columns["code"].type.length == 40
    assert table.columns["code"].unique is True
    assert table.columns["name"].nullable is False
    assert isinstance(table.columns["name"].type, String)
    assert table.columns["name"].type.length == 100
    assert table.columns["display_order"].nullable is False
    assert isinstance(table.columns["display_order"].type, Integer)


def test_display_order_defaults() -> None:
    column = CategoryGroup.__table__.columns["display_order"]
    assert column.default is not None
    assert column.default.arg == 0
    assert column.server_default is not None
    assert isinstance(column.server_default.arg, TextClause)
    assert str(column.server_default.arg) == "0"


def test_code_has_unique_constraint() -> None:
    constraint = next(
        c for c in CategoryGroup.__table__.constraints
        if isinstance(c, UniqueConstraint)
        and [column.name for column in c.columns] == ["code"]
    )
    assert [column.name for column in constraint.columns] == ["code"]


def test_relationship_to_categories() -> None:
    relationship = CategoryGroup.__mapper__.relationships["categories"]
    assert relationship.mapper.class_ is Category
    assert relationship.back_populates == "group"


def test_category_relationship_to_group() -> None:
    relationship = Category.__mapper__.relationships["group"]
    assert relationship.mapper.class_ is CategoryGroup
    assert relationship.back_populates == "categories"


def test_registered_in_metadata() -> None:
    from app import models
    from app.models import Base

    assert "category_groups" in Base.metadata.tables
    assert models.CategoryGroup is CategoryGroup
