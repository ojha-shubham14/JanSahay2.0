import pytest
from pydantic import ValidationError

from app.models.category import Category
from app.models.question import Question
from app.schemas.category import CategoryOut
from app.schemas.question import QuestionOut


def test_category_out_reads_attributes_from_model() -> None:
    category = Category(
        id=1,
        code="education",
        name="Education",
        description="Schools, colleges and learning support.",
        display_order=1,
    )

    result = CategoryOut.model_validate(category)

    assert result.id == 1
    assert result.code == "education"
    assert result.name == "Education"
    assert result.description == "Schools, colleges and learning support."
    assert result.display_order == 1


def test_question_out_keeps_options_json_unchanged() -> None:
    question = Question(
        id=3,
        field_key="state",
        label="Which state or union territory do you live in?",
        why_we_ask="Some schemes are only available in certain states.",
        answer_type="single_choice",
        options_json=[
            {"value": "KA", "label": "Karnataka"},
            {"value": "MH", "label": "Maharashtra"},
        ],
        display_order=3,
    )

    result = QuestionOut.model_validate(question)

    assert result.category_id is None
    assert result.answer_type == "single_choice"
    assert result.options_json == [
        {"value": "KA", "label": "Karnataka"},
        {"value": "MH", "label": "Maharashtra"},
    ]


def test_question_out_rejects_unknown_answer_type() -> None:
    question = Question(
        id=4,
        field_key="income_source",
        label="What is your main source of income?",
        answer_type="dropdown",
        display_order=4,
    )

    with pytest.raises(ValidationError) as exc_info:
        QuestionOut.model_validate(question)

    assert "answer_type" in str(exc_info.value)


def test_question_out_rejects_missing_field_key() -> None:
    payload = {
        "id": 5,
        "label": "What is your age?",
        "answer_type": "number",
        "display_order": 1,
    }

    with pytest.raises(ValidationError) as exc_info:
        QuestionOut.model_validate(payload)

    assert ("field_key",) in {tuple(error["loc"]) for error in exc_info.value.errors()}
