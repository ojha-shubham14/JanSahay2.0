"""Route tests for POST /api/v1/match.

Every test inserts its own rows inside the rolled-back transaction from the
shared ``db_session`` fixture, so the endpoint reads data the test created.
"""

from collections.abc import Generator
from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import event
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.main import app
from app.models.category import Category
from app.models.eligibility_rule import EligibilityRule
from app.models.program import Program
from app.models.question import Question

API_PREFIX = "/api/v1"
FORBIDDEN_IN_ENGINE_TEXT = ("eligible", "approved", "verified", "confirmed")


@pytest.fixture()
def client(db_session: Session) -> Generator[TestClient, None, None]:
    def override_get_db() -> Generator[Session, None, None]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.pop(get_db, None)


def _category(db: Session) -> Category:
    category = Category(code="education", name="Education", display_order=1)
    db.add(category)
    db.flush()
    return category


def _program(db: Session, category: Category, name: str) -> Program:
    program = Program(
        category_id=category.id,
        name=name,
        govt_level="central",
        primary_type="loan",
        status="draft",
    )
    db.add(program)
    db.flush()
    return program


def _question(
    db: Session,
    key: str,
    answer_type: str,
    options: list[dict[str, Any]] | None = None,
) -> Question:
    question = Question(
        field_key=key,
        label=key.replace("_", " ").title(),
        answer_type=answer_type,
        options_json=options,
    )
    db.add(question)
    db.flush()
    return question


def _rule(
    db: Session,
    program: Program,
    question: Question,
    operator: str,
    value: Any,
    *,
    mandatory: bool = True,
    exclusion: bool = False,
    applies_when: Any = None,
    verification_status: str = "verified",
    description: str = "Recorded condition.",
) -> EligibilityRule:
    rule = EligibilityRule(
        program_id=program.id,
        question_id=question.id,
        operator=operator,
        value_json=value,
        is_mandatory=mandatory,
        is_exclusion=exclusion,
        applies_when_json=applies_when,
        description=description,
        source_section=None,
        verification_status=verification_status,
    )
    db.add(rule)
    db.flush()
    return rule


def _result_for(body: dict[str, Any], program: Program) -> dict[str, Any]:
    return next(
        result
        for result in body["results"]
        if result["program_id"] == program.id
    )


def _post(client: TestClient, answers: dict[str, Any]):
    return client.post(f"{API_PREFIX}/match", json={"answers": answers})


def test_matches_program_with_recorded_rule(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    program = _program(db_session, category, "Match Program")
    question = _question(
        db_session,
        "business_sector",
        "single_choice",
        [
            {"label": "Trading", "value": "trading"},
            {"label": "Services", "value": "services"},
        ],
    )
    _rule(db_session, program, question, "in", ["trading"])

    response = _post(client, {"business_sector": "trading"})

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"disclaimer", "results"}
    result = _result_for(body, program)
    assert result["program_status"] == "draft"
    assert result["outcome"] == "matches"
    assert result["outcome_label"] == "Match with recorded draft rules"
    assert "status" not in result
    assert result["rules_checked"] == 1
    assert result["category"] == {
        "id": category.id,
        "code": "education",
        "name": "Education",
    }
    assert result["rule_results"] == [
        {
            "rule_id": result["rule_results"][0]["rule_id"],
            "question_code": "business_sector",
            "description": "Recorded condition.",
            "status": "satisfied",
            "is_mandatory": True,
            "is_exclusion": False,
        }
    ]
    assert "Checked 1 recorded draft rule." in result["reason"]
    assert "Other official conditions are not checked here." in result["reason"]


def test_does_not_match_when_mandatory_rule_fails(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    program = _program(db_session, category, "Fail Program")
    question = _question(
        db_session,
        "business_sector",
        "single_choice",
        [
            {"label": "Trading", "value": "trading"},
            {"label": "Services", "value": "services"},
        ],
    )
    _rule(db_session, program, question, "in", ["trading"])

    response = _post(client, {"business_sector": "services"})

    assert response.status_code == 200
    result = _result_for(response.json(), program)
    assert result["outcome"] == "does_not_match"
    assert result["rule_results"][0]["status"] == "not_satisfied"


def test_program_without_rules_is_unknown(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    program = _program(db_session, category, "No Rules Program")

    response = _post(client, {})

    assert response.status_code == 200
    result = _result_for(response.json(), program)
    assert result["outcome"] == "unknown"
    assert result["rules_checked"] == 0
    assert result["rule_results"] == []
    assert "No recorded draft rules" in result["reason"]


def test_missing_answer_lists_unanswered_code(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    program = _program(db_session, category, "Age Program")
    question = _question(db_session, "age", "number")
    _rule(db_session, program, question, "gte", 18)

    response = _post(client, {})

    assert response.status_code == 200
    result = _result_for(response.json(), program)
    assert result["outcome"] == "unknown"
    assert result["unanswered_question_codes"] == ["age"]
    assert result["rule_results"][0]["status"] == "needs_verification"
    assert (
        "Found 1 applicable recorded draft rule, but some answers are "
        "missing or unclear."
    ) in result["reason"]
    assert "Other official conditions are not checked here." in result["reason"]


def test_program_status_and_outcome_codes_are_set(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    matching = _program(db_session, category, "Codes Match")
    _program(db_session, category, "Codes Unknown")
    question = _question(db_session, "age", "number")
    _rule(db_session, matching, question, "gte", 18)

    response = _post(client, {"age": 30})

    assert response.status_code == 200
    results = response.json()["results"]
    assert len(results) >= 2
    for result in results:
        assert result["program_status"] == "draft"
        assert result["outcome"] in {
            "matches",
            "does_not_match",
            "unknown",
        }
        assert result["outcome_label"]
        assert "status" not in result


def test_exclusion_true_blocks_and_false_passes(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    program = _program(db_session, category, "Exclusion Program")
    sector = _question(
        db_session,
        "business_sector",
        "single_choice",
        [{"label": "Trading", "value": "trading"}],
    )
    land = _question(
        db_session,
        "owns_agricultural_land",
        "single_choice",
        [
            {"label": "Yes", "value": "yes"},
            {"label": "No", "value": "no"},
        ],
    )
    _rule(db_session, program, sector, "in", ["trading"])
    _rule(db_session, program, land, "in", ["yes"], exclusion=True)

    excluded = _post(
        client, {"business_sector": "trading", "owns_agricultural_land": "yes"}
    )
    excluded_result = _result_for(excluded.json(), program)
    assert excluded_result["outcome"] == "does_not_match"
    assert excluded_result["rule_results"][1]["status"] == "excluded"

    passed = _post(
        client, {"business_sector": "trading", "owns_agricultural_land": "no"}
    )
    passed_result = _result_for(passed.json(), program)
    assert passed_result["outcome"] == "matches"
    assert passed_result["rule_results"][1]["status"] == "clear"


def test_optional_needs_verification_does_not_block_match(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    program = _program(db_session, category, "Optional Program")
    sector = _question(
        db_session,
        "business_sector",
        "single_choice",
        [{"label": "Trading", "value": "trading"}],
    )
    age = _question(db_session, "age", "number")
    _rule(db_session, program, sector, "in", ["trading"])
    _rule(db_session, program, age, "gte", 18, mandatory=False)

    response = _post(client, {"business_sector": "trading"})

    result = _result_for(response.json(), program)
    assert result["outcome"] == "matches"
    assert result["rules_checked"] == 2
    assert result["rule_results"][1]["status"] == "needs_verification"
    assert "age" in result["unanswered_question_codes"]


def test_rules_checked_counts_all_recorded_rules(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    program = _program(db_session, category, "Three Rules Program")
    sector = _question(
        db_session,
        "business_sector",
        "single_choice",
        [{"label": "Trading", "value": "trading"}],
    )
    age = _question(db_session, "age", "number")
    income = _question(db_session, "annual_family_income", "number")
    _rule(db_session, program, sector, "in", ["trading"])
    _rule(db_session, program, age, "gte", 18)
    _rule(db_session, program, income, "lte", 200000)

    response = _post(
        client,
        {
            "business_sector": "trading",
            "age": 30,
            "annual_family_income": 100000,
        },
    )

    result = _result_for(response.json(), program)
    assert result["outcome"] == "matches"
    assert result["rules_checked"] == 3
    assert len(result["rule_results"]) == 3


def test_prefer_not_to_say_is_treated_as_unanswered(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    program = _program(db_session, category, "Prefer Not To Say Program")
    question = _question(
        db_session,
        "social_category",
        "single_choice",
        [
            {"label": "SC", "value": "sc"},
            {"label": "Prefer not to say", "value": "prefer_not_to_say"},
        ],
    )
    _rule(db_session, program, question, "in", ["sc"])

    response = _post(client, {"social_category": "prefer_not_to_say"})

    assert response.status_code == 200
    result = _result_for(response.json(), program)
    assert result["outcome"] == "unknown"
    assert result["unanswered_question_codes"] == ["social_category"]
    assert result["rule_results"][0]["status"] == "needs_verification"


def test_prefer_not_to_say_on_number_question_returns_422(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    _program(db_session, category, "Number Prefer Program")
    _question(db_session, "age", "number")

    response = _post(client, {"age": "prefer_not_to_say"})

    assert response.status_code == 422
    body = response.json()
    assert body["error"]["code"] == "validation_error"
    assert body["error"]["message"] == "Request validation failed"
    assert set(body["error"]["fields"]) == {"age"}


def test_null_answer_is_treated_as_unanswered(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    program = _program(db_session, category, "Null Answer Program")
    question = _question(db_session, "age", "number")
    _rule(db_session, program, question, "gte", 18)

    response = _post(client, {"age": None})

    assert response.status_code == 200
    result = _result_for(response.json(), program)
    assert result["outcome"] == "unknown"
    assert result["unanswered_question_codes"] == ["age"]
    assert result["rule_results"][0]["status"] == "needs_verification"


def test_rules_checked_excludes_not_applicable_and_optional_gated_rules(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    program = _program(db_session, category, "Gated Program")
    sector = _question(
        db_session,
        "business_sector",
        "single_choice",
        [
            {"label": "Trading", "value": "trading"},
            {"label": "Services", "value": "services"},
        ],
    )
    amount = _question(db_session, "loan_amount_needed", "number")
    _rule(db_session, program, sector, "in", ["trading"])
    _rule(
        db_session,
        program,
        amount,
        "lte",
        1000,
        applies_when={"business_sector": "trading"},
    )
    _rule(
        db_session,
        program,
        amount,
        "lte",
        500,
        mandatory=False,
        applies_when={"business_sector": "services"},
    )

    trading = _post(
        client, {"business_sector": "trading", "loan_amount_needed": 500}
    )
    trading_result = _result_for(trading.json(), program)
    assert trading_result["outcome"] == "matches"
    assert trading_result["rules_checked"] == 2
    assert [row["status"] for row in trading_result["rule_results"]] == [
        "satisfied",
        "satisfied",
        "not_applicable",
    ]
    assert "Checked 2 recorded draft rules." in trading_result["reason"]

    services = _post(
        client, {"business_sector": "services", "loan_amount_needed": 500}
    )
    services_result = _result_for(services.json(), program)
    assert services_result["outcome"] == "does_not_match"
    assert services_result["rules_checked"] == 2
    assert [row["status"] for row in services_result["rule_results"]] == [
        "not_satisfied",
        "not_applicable",
        "satisfied",
    ]


def test_invalid_single_choice_option_returns_422(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    _program(db_session, category, "Choice Program")
    _question(
        db_session,
        "business_sector",
        "single_choice",
        [{"label": "Trading", "value": "trading"}],
    )

    response = _post(client, {"business_sector": "mining"})

    assert response.status_code == 422
    body = response.json()
    assert set(body) == {"error"}
    assert body["error"]["code"] == "validation_error"
    assert body["error"]["message"] == "Request validation failed"
    assert set(body["error"]["fields"]) == {"business_sector"}


def test_wrong_type_for_one_question_returns_422(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    _program(db_session, category, "Type Program")
    _question(db_session, "age", "number")

    response = _post(client, {"age": "not-a-number"})

    assert response.status_code == 422
    body = response.json()
    assert set(body) == {"error"}
    assert body["error"]["code"] == "validation_error"
    assert set(body["error"]["fields"]) == {"age"}


@pytest.mark.parametrize("value", [True, False])
def test_bool_is_rejected_for_number_question(
    client: TestClient, db_session: Session, value: bool
) -> None:
    category = _category(db_session)
    _program(db_session, category, "Bool Program")
    _question(db_session, "age", "number")

    response = _post(client, {"age": value})

    assert response.status_code == 422
    assert set(response.json()["error"]["fields"]) == {"age"}


@pytest.mark.parametrize("token", ["NaN", "Infinity", "-Infinity"])
def test_non_finite_number_returns_422(
    client: TestClient, db_session: Session, token: str
) -> None:
    category = _category(db_session)
    _program(db_session, category, "Finite Program")
    _question(db_session, "age", "number")

    # httpx refuses to serialize NaN/Infinity, so send the raw JSON text that
    # Python's json parser accepts and the server-side check must reject.
    response = client.post(
        f"{API_PREFIX}/match",
        content='{"answers": {"age": ' + token + "}}",
        headers={"content-type": "application/json"},
    )

    assert response.status_code == 422
    assert set(response.json()["error"]["fields"]) == {"age"}


def test_unknown_question_code_returns_422(client: TestClient) -> None:
    response = _post(client, {"no_such_question": 1})

    assert response.status_code == 422
    body = response.json()
    assert body["error"]["code"] == "validation_error"
    assert set(body["error"]["fields"]) == {"no_such_question"}


def test_extra_top_level_key_returns_422(client: TestClient) -> None:
    response = client.post(
        f"{API_PREFIX}/match",
        json={"answers": {}, "unexpected": 1},
    )

    assert response.status_code == 422
    body = response.json()
    assert body["error"]["code"] == "validation_error"
    assert set(body["error"]["fields"]) == {"unexpected"}


def test_answers_must_be_an_object(client: TestClient) -> None:
    response = client.post(f"{API_PREFIX}/match", json={"answers": []})

    assert response.status_code == 422
    body = response.json()
    assert body["error"]["code"] == "validation_error"
    assert set(body["error"]["fields"]) == {"answers"}


def test_unverified_rule_makes_program_unknown(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    program = _program(db_session, category, "Unverified Program")
    question = _question(
        db_session,
        "business_sector",
        "single_choice",
        [{"label": "Trading", "value": "trading"}],
    )
    _rule(
        db_session,
        program,
        question,
        "in",
        ["trading"],
        verification_status="unverified",
    )

    response = _post(client, {"business_sector": "trading"})

    result = _result_for(response.json(), program)
    assert result["outcome"] == "unknown"
    assert result["rule_results"][0]["status"] == "needs_verification"


def test_applies_when_mismatch_is_not_applicable(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session)
    program = _program(db_session, category, "Applies When Program")
    sector = _question(
        db_session,
        "business_sector",
        "single_choice",
        [
            {"label": "Trading", "value": "trading"},
            {"label": "Services", "value": "services"},
        ],
    )
    amount = _question(db_session, "loan_amount_needed", "number")
    _rule(
        db_session,
        program,
        amount,
        "lte",
        1000,
        applies_when={"business_sector": "trading"},
    )

    mismatch = _post(
        client, {"business_sector": "services", "loan_amount_needed": 500}
    )
    assert _result_for(mismatch.json(), program)["outcome"] == "unknown"
    assert (
        _result_for(mismatch.json(), program)["rule_results"][0]["status"]
        == "not_applicable"
    )

    match = _post(
        client, {"business_sector": "trading", "loan_amount_needed": 500}
    )
    result = _result_for(match.json(), program)
    assert result["outcome"] == "matches"
    assert sector.id  # the gate question exists and was used


def test_engine_text_avoids_forbidden_words(
    client: TestClient, db_session: Session
) -> None:
    from app.services.match_service import DISCLAIMER

    category = _category(db_session)
    program = _program(db_session, category, "Words Program")
    question = _question(
        db_session,
        "business_sector",
        "single_choice",
        [{"label": "Trading", "value": "trading"}],
    )
    _rule(
        db_session,
        program,
        question,
        "in",
        ["trading"],
        description="This draft claims the applicant is eligible and approved.",
    )

    response = _post(client, {"business_sector": "trading"})

    body = response.json()
    engine_text = [body["disclaimer"]]
    for result in body["results"]:
        engine_text.append(result["reason"])
        engine_text.append(result["outcome_label"])
    lowered = " ".join(engine_text).lower()
    for word in FORBIDDEN_IN_ENGINE_TEXT:
        assert word not in lowered
    assert DISCLAIMER in body["disclaimer"]


def _capture_statements(engine, call):
    statements: list[str] = []

    def before_cursor_execute(
        conn, cursor, statement, parameters, context, executemany
    ) -> None:
        statements.append(statement)

    event.listen(engine, "before_cursor_execute", before_cursor_execute)
    try:
        response = call()
    finally:
        event.remove(engine, "before_cursor_execute", before_cursor_execute)
    return statements, response


def test_match_statement_count_is_constant(
    client: TestClient, db_session: Session, test_engine
) -> None:
    category = _category(db_session)
    question = _question(
        db_session,
        "business_sector",
        "single_choice",
        [{"label": "Trading", "value": "trading"}],
    )
    first = _program(db_session, category, "Statement First")
    _rule(db_session, first, question, "in", ["trading"])

    small_statements, small_response = _capture_statements(
        test_engine,
        lambda: _post(client, {"business_sector": "trading"}),
    )

    for index in range(3):
        _program(db_session, category, f"Statement More {index}")

    large_statements, large_response = _capture_statements(
        test_engine,
        lambda: _post(client, {"business_sector": "trading"}),
    )

    assert small_response.status_code == 200
    assert large_response.status_code == 200
    assert len(small_statements) == len(large_statements) == 3
    lowered = " ".join(small_statements).lower()
    assert "questions" in lowered
    assert "programs" in lowered
    assert "eligibility_rules" in lowered
