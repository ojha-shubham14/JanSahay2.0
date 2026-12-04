from sqlalchemy import CheckConstraint, Integer, Text, UniqueConstraint

from app.models.application_step import ApplicationStep


def test_table_name() -> None:
    assert ApplicationStep.__tablename__ == "application_steps"


def test_columns_match_dbml() -> None:
    table = ApplicationStep.__table__
    assert list(table.columns.keys()) == [
        "id", "program_id", "step_no", "instruction",
    ]
    assert [column.name for column in table.primary_key.columns] == ["id"]


def test_nullability() -> None:
    table = ApplicationStep.__table__
    for name in ("id", "program_id", "step_no", "instruction"):
        assert table.columns[name].nullable is False


def test_column_types() -> None:
    table = ApplicationStep.__table__
    assert isinstance(table.columns["id"].type, Integer)
    assert isinstance(table.columns["program_id"].type, Integer)
    assert isinstance(table.columns["step_no"].type, Integer)
    assert isinstance(table.columns["instruction"].type, Text)


def test_no_defaults() -> None:
    table = ApplicationStep.__table__
    for name in ("id", "program_id", "step_no", "instruction"):
        assert table.columns[name].default is None
        assert table.columns[name].server_default is None


def test_program_fk_cascades() -> None:
    foreign_keys = ApplicationStep.__table__.columns["program_id"].foreign_keys
    assert len(foreign_keys) == 1
    fk = next(iter(foreign_keys))
    assert fk.target_fullname == "programs.id"
    assert fk.ondelete == "CASCADE"


def test_unique_program_id_step_no() -> None:
    constraints = [
        constraint
        for constraint in ApplicationStep.__table__.constraints
        if isinstance(constraint, UniqueConstraint)
    ]
    assert len(constraints) == 1
    constraint = constraints[0]
    assert constraint.name == "uq_application_steps_program_id_step_no"
    assert [column.name for column in constraint.columns] == ["program_id", "step_no"]


def test_no_indexes() -> None:
    assert ApplicationStep.__table__.indexes == set()


def test_no_check_constraints() -> None:
    assert not any(
        isinstance(constraint, CheckConstraint)
        for constraint in ApplicationStep.__table__.constraints
    )


def test_registered_in_metadata_after_importing_app_models() -> None:
    from app import models
    from app.models import Base

    assert "application_steps" in Base.metadata.tables
    assert models.ApplicationStep is ApplicationStep
