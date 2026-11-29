from sqlalchemy import String, Text

from app.models.benefit_component import BenefitComponent


def test_table_name() -> None:
    assert BenefitComponent.__tablename__ == "benefit_components"


def test_columns_match_dbml() -> None:
    table = BenefitComponent.__table__
    assert list(table.columns.keys()) == [
        "id", "program_id", "component_type", "description",
    ]
    assert table.columns["id"].primary_key is True
    assert table.columns["program_id"].nullable is False
    assert table.columns["component_type"].nullable is False
    assert isinstance(table.columns["component_type"].type, String)
    assert table.columns["component_type"].type.length == 30
    assert isinstance(table.columns["description"].type, Text)
    assert table.columns["description"].nullable is True


def test_program_fk_cascades() -> None:
    fk = next(iter(BenefitComponent.__table__.columns["program_id"].foreign_keys))
    assert fk.target_fullname == "programs.id"
    assert fk.ondelete == "CASCADE"


def test_program_id_index() -> None:
    index = next(
        i for i in BenefitComponent.__table__.indexes
        if i.name == "ix_benefit_components_program_id"
    )
    assert [column.name for column in index.columns] == ["program_id"]


def test_registered_in_metadata_after_importing_app_models() -> None:
    from app import models
    from app.models import Base

    assert "benefit_components" in Base.metadata.tables
    assert models.BenefitComponent is BenefitComponent
