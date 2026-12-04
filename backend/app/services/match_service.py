"""Load recorded rules from the database and compare them with answers.

The decision itself is made only by :mod:`app.matching.engine`. This module is
a thin database adapter: three queries, then pure-Python evaluation.
"""

import math
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.matching.engine import (
    PROGRAM_DOES_NOT_MATCH,
    PROGRAM_MATCHES,
    PROGRAM_UNKNOWN,
    PREFER_NOT_TO_SAY,
    ProgramDecision,
    RuleSpec,
    evaluate_program,
)
from app.models.category import Category
from app.models.eligibility_rule import EligibilityRule
from app.models.program import Program
from app.models.question import Question
from app.schemas.category_group import CategoryRef
from app.schemas.match import (
    MatchResponse,
    MatchResultOut,
    RuleResultOut,
)

DISCLAIMER = (
    "This compares your answers with recorded draft rules for each program. "
    "It is not an official decision, and other official conditions are not "
    "checked here."
)

_OUTCOMES = {
    PROGRAM_MATCHES: "Match with recorded draft rules",
    PROGRAM_DOES_NOT_MATCH: "Does not match recorded draft rules",
    PROGRAM_UNKNOWN: "Not enough information",
}


def _option_values(question: Question) -> list[Any]:
    options = question.options_json or []
    return [
        option["value"]
        for option in options
        if isinstance(option, dict) and "value" in option
    ]


def _raise_validation_error(fields: dict[str, str]) -> None:
    raise ApiError(
        422,
        "validation_error",
        "Request validation failed",
        fields,
    )


def _validate_answers(
    answers: dict[str, Any],
    question_by_key: dict[str, Question],
) -> None:
    fields: dict[str, str] = {}
    for code, value in answers.items():
        question = question_by_key.get(code)
        if question is None:
            fields[code] = "Unknown question code."
            continue
        # A null answer means "not answered"; it is not a validation error.
        if value is None:
            continue
        # "prefer not to say" is only valid where the question lists it as an
        # option. Elsewhere it is rejected like any other invalid value.
        if value == PREFER_NOT_TO_SAY:
            if PREFER_NOT_TO_SAY in _option_values(question):
                continue
            fields[code] = "Must be one of the allowed options."
            continue

        answer_type = question.answer_type
        if answer_type == "number":
            if (
                isinstance(value, bool)
                or not isinstance(value, (int, float))
                or not math.isfinite(value)
            ):
                fields[code] = "Must be a finite number."
        elif answer_type == "boolean":
            if not isinstance(value, bool):
                fields[code] = "Must be true or false."
        elif answer_type == "text":
            if not isinstance(value, str):
                fields[code] = "Must be text."
        elif answer_type == "single_choice":
            if not isinstance(value, str) or value not in _option_values(
                question
            ):
                fields[code] = "Must be one of the allowed options."
        elif answer_type == "multi_choice":
            if not isinstance(value, list) or not all(
                isinstance(item, str) for item in value
            ):
                fields[code] = "Must be a list of text options."
        else:
            fields[code] = "Unsupported answer type."

    if fields:
        _raise_validation_error(fields)


def _rule_specs_by_program(
    rule_rows: list[EligibilityRule],
    code_by_question_id: dict[int, str],
) -> dict[int, list[RuleSpec]]:
    specs: dict[int, list[RuleSpec]] = {}
    for rule in rule_rows:
        question_code = code_by_question_id.get(rule.question_id)
        if question_code is None:
            continue
        specs.setdefault(rule.program_id, []).append(
            RuleSpec(
                rule_id=rule.id,
                question_code=question_code,
                operator=rule.operator,
                value_json=rule.value_json,
                description=rule.description,
                is_mandatory=rule.is_mandatory,
                is_exclusion=rule.is_exclusion,
                applies_when_json=rule.applies_when_json,
                verification_status=rule.verification_status,
            )
        )
    return specs


def _result(
    program: Program,
    category: Category,
    decision: ProgramDecision,
) -> MatchResultOut:
    return MatchResultOut(
        program_id=program.id,
        program_name=program.name,
        program_status=program.status,
        outcome=decision.status,
        outcome_label=_OUTCOMES[decision.status],
        category=CategoryRef(
            id=category.id,
            code=category.code,
            name=category.name,
        ),
        reason=decision.reason,
        rules_checked=decision.rules_checked,
        rule_results=[
            RuleResultOut(
                rule_id=rule.rule_id,
                question_code=rule.question_code,
                description=rule.description,
                status=rule.status,
                is_mandatory=rule.is_mandatory,
                is_exclusion=rule.is_exclusion,
            )
            for rule in decision.rule_results
        ],
        unanswered_question_codes=list(decision.unanswered_question_codes),
    )


def build_match_response(
    db: Session, answers: dict[str, Any]
) -> MatchResponse:
    """Validate answers and compare them with all recorded programs."""

    questions = list(
        db.scalars(select(Question).order_by(Question.id)).all()
    )
    question_by_key = {question.field_key: question for question in questions}
    _validate_answers(answers, question_by_key)
    code_by_question_id = {
        question.id: question.field_key for question in questions
    }

    program_rows = db.execute(
        select(Program, Category)
        .join(Category, Program.category_id == Category.id)
        .order_by(Program.id)
    ).all()
    rule_rows = list(
        db.scalars(
            select(EligibilityRule).order_by(
                EligibilityRule.program_id, EligibilityRule.id
            )
        ).all()
    )
    specs_by_program = _rule_specs_by_program(
        rule_rows, code_by_question_id
    )

    results = [
        _result(
            program,
            category,
            evaluate_program(
                specs_by_program.get(program.id, []), answers
            ),
        )
        for program, category in program_rows
    ]
    return MatchResponse(disclaimer=DISCLAIMER, results=results)
