from sqlalchemy import String
from sqlalchemy.dialects.postgresql import JSONB

from app.models.eligibility_rule import EligibilityRule


def test_table_name() -> None:
    assert EligibilityRule.__tablename__ == "eligibility_rules"


def test_columns_match_dbml() -> None:
    table = EligibilityRule.__table__
    assert list(table.columns.keys()) == [
        "id",
        "program_id",
        "question_id",
        "operator",
        "value_json",
        "is_mandatory",
        "is_exclusion",
        "applies_when_json",
        "description",
        "source_section",
        "verification_status",
    ]
    assert table.columns["id"].primary_key is True
    assert table.columns["program_id"].nullable is False
    assert table.columns["question_id"].nullable is False
    assert table.columns["operator"].nullable is False
    assert isinstance(table.columns["operator"].type, String)
    assert table.columns["operator"].type.length == 10
    assert table.columns["description"].nullable is False
    assert isinstance(table.columns["description"].type, String)
    assert table.columns["description"].type.length == 255
    assert table.columns["source_section"].nullable is True
    assert isinstance(table.columns["source_section"].type, String)
    assert table.columns["source_section"].type.length == 255
    assert table.columns["verification_status"].nullable is False
    assert isinstance(table.columns["verification_status"].type, String)
    assert table.columns["verification_status"].type.length == 20


def test_program_fk_cascades() -> None:
    fk = next(iter(EligibilityRule.__table__.columns["program_id"].foreign_keys))
    assert fk.target_fullname == "programs.id"
    assert fk.ondelete == "CASCADE"


def test_question_fk_restricts() -> None:
    fk = next(iter(EligibilityRule.__table__.columns["question_id"].foreign_keys))
    assert fk.target_fullname == "questions.id"
    assert fk.ondelete == "RESTRICT"


def test_json_columns_are_jsonb() -> None:
    table = EligibilityRule.__table__
    assert isinstance(table.columns["value_json"].type, JSONB)
    assert isinstance(table.columns["applies_when_json"].type, JSONB)
    assert table.columns["value_json"].nullable is True
    assert table.columns["applies_when_json"].nullable is True


def test_value_json_null_semantics() -> None:
    table = EligibilityRule.__table__
    assert table.columns["value_json"].nullable is True
    assert table.columns["value_json"].type.none_as_null is True
    assert table.columns["applies_when_json"].nullable is True
    assert table.columns["applies_when_json"].type.none_as_null is True


def test_boolean_and_string_defaults() -> None:
    table = EligibilityRule.__table__
    assert table.columns["is_mandatory"].nullable is False
    assert table.columns["is_mandatory"].default.arg is True
    assert table.columns["is_mandatory"].server_default.arg.text == "true"
    assert table.columns["is_exclusion"].nullable is False
    assert table.columns["is_exclusion"].default.arg is False
    assert table.columns["is_exclusion"].server_default.arg.text == "false"
    assert table.columns["verification_status"].default.arg == "unverified"
    assert table.columns["verification_status"].server_default.arg == "unverified"


def test_program_id_index() -> None:
    index = next(
        i for i in EligibilityRule.__table__.indexes
        if i.name == "ix_eligibility_rules_program_id"
    )
    assert [column.name for column in index.columns] == ["program_id"]


def test_registered_in_metadata_after_importing_app_models() -> None:
    from app import models
    from app.models import Base

    assert "eligibility_rules" in Base.metadata.tables
    assert models.EligibilityRule is EligibilityRule
