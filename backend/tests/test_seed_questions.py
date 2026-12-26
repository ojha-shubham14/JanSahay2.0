"""Checks for the seeded matching questions, including gender first."""

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.models.eligibility_rule import EligibilityRule
from app.models.question import Question
from scripts.seed import (
    QUESTION_OPTIONS,
    QUESTION_SEEDS,
    seed_categories,
    seed_questions,
    update_common_question_order,
)

COMMON_FIELD_KEYS = ["gender", "age", "annual_family_income", "state"]


def test_common_questions_start_with_gender_then_age() -> None:
    common = [
        (field_key, answer_type, display_order)
        for field_key, answer_type, _label, _why_we_ask, display_order in (
            QUESTION_SEEDS
        )
    ]
    assert common == [
        ("gender", "single_choice", 1),
        ("age", "number", 2),
        ("annual_family_income", "number", 3),
        ("state", "single_choice", 4),
    ]
    assert [key for key, *_rest in common] == COMMON_FIELD_KEYS


def test_gender_question_has_male_female_other_options() -> None:
    assert QUESTION_OPTIONS["gender"] == [
        {"value": "male", "label": "Male"},
        {"value": "female", "label": "Female"},
        {"value": "other", "label": "Other"},
    ]


def test_seed_questions_inserts_gender_and_keeps_common_order(
    db_session: Session,
) -> None:
    existing = db_session.scalar(
        select(Question).where(Question.field_key == "gender")
    )
    if existing is not None:
        db_session.execute(
            delete(EligibilityRule).where(
                EligibilityRule.question_id == existing.id
            )
        )
        db_session.delete(existing)
        db_session.flush()

    seed_categories(db_session)
    seed_questions(db_session)
    update_common_question_order(db_session)

    gender = db_session.scalar(
        select(Question).where(Question.field_key == "gender")
    )
    assert gender is not None
    assert gender.category_id is None
    assert gender.answer_type == "single_choice"
    assert gender.display_order == 1
    assert gender.label == "What is your gender?"
    assert gender.why_we_ask
    assert gender.options_json == QUESTION_OPTIONS["gender"]

    common = db_session.scalars(
        select(Question)
        .where(Question.category_id.is_(None))
        .order_by(Question.display_order, Question.id)
    ).all()
    seeded = [q for q in common if q.field_key in COMMON_FIELD_KEYS]
    assert [q.field_key for q in seeded] == COMMON_FIELD_KEYS
    assert [q.display_order for q in seeded] == [1, 2, 3, 4]


def test_update_common_question_order_is_idempotent(db_session: Session) -> None:
    for field_key, answer_type, label, why_we_ask, _order in QUESTION_SEEDS:
        question = db_session.scalar(
            select(Question).where(Question.field_key == field_key)
        )
        if question is None:
            question = Question(
                field_key=field_key,
                label=label,
                why_we_ask=why_we_ask,
                answer_type=answer_type,
                display_order=99,
            )
            db_session.add(question)
        else:
            question.display_order = 99
    db_session.flush()

    assert update_common_question_order(db_session) == len(QUESTION_SEEDS)

    rows = db_session.scalars(
        select(Question).where(Question.field_key.in_(COMMON_FIELD_KEYS))
    ).all()
    assert {row.field_key: row.display_order for row in rows} == {
        field_key: order
        for field_key, _answer_type, _label, _why, order in QUESTION_SEEDS
    }
    assert update_common_question_order(db_session) == 0
