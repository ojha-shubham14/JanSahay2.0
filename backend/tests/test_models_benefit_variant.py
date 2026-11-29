from sqlalchemy import String
from sqlalchemy.dialects.postgresql import JSONB

from app.models.benefit_variant import BenefitVariant


def test_table_name() -> None:
    assert BenefitVariant.__tablename__ == "benefit_variants"


def test_columns_match_dbml() -> None:
    table = BenefitVariant.__table__
    assert list(table.columns.keys()) == [
        "id", "program_id", "label", "conditions_json", "amount_text",
    ]
    assert table.columns["id"].primary_key is True
    assert table.columns["program_id"].nullable is False
    assert table.columns["label"].nullable is False
    assert isinstance(table.columns["label"].type, String)
    assert table.columns["label"].type.length == 100
    assert table.columns["conditions_json"].nullable is True
    assert table.columns["amount_text"].nullable is True
    assert isinstance(table.columns["amount_text"].type, String)
    assert table.columns["amount_text"].type.length == 255


def test_program_fk_cascades() -> None:
    fk = next(iter(BenefitVariant.__table__.columns["program_id"].foreign_keys))
    assert fk.target_fullname == "programs.id"
    assert fk.ondelete == "CASCADE"


def test_conditions_json_is_jsonb() -> None:
    assert isinstance(BenefitVariant.__table__.columns["conditions_json"].type, JSONB)


def test_program_id_index() -> None:
    index = next(
        i for i in BenefitVariant.__table__.indexes
        if i.name == "ix_benefit_variants_program_id"
    )
    assert [column.name for column in index.columns] == ["program_id"]


def test_registered_in_metadata_after_importing_app_models() -> None:
    from app import models
    from app.models import Base

    assert "benefit_variants" in Base.metadata.tables
    assert models.BenefitVariant is BenefitVariant
