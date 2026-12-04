from collections.abc import Generator
from datetime import date
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import event, select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.main import app
from app.models.benefit_variant import BenefitVariant
from app.models.category import Category
from app.models.category_group import CategoryGroup
from app.models.eligibility_rule import EligibilityRule
from app.models.program import Program
from app.models.program_source import ProgramSource
from app.models.question import Question

API_PREFIX = "/api/v1"

CATEGORY_NAMES = {
    "education": "Education",
    "housing": "Housing",
    "business": "Business",
    "agriculture": "Agriculture",
    "skills": "Skills and Training",
    "self_employment": "Self-Employment",
    "other": "Other",
}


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


def _group(db: Session, code: str) -> CategoryGroup:
    group = db.scalar(select(CategoryGroup).where(CategoryGroup.code == code))
    assert group is not None
    return group


def _category(
    db: Session,
    code: str,
    group: CategoryGroup | None,
    display_order: int = 1,
) -> Category:
    """Insert one of the seven fixed categories allowed by the CHECK."""
    category = Category(
        code=code,
        name=CATEGORY_NAMES[code],
        display_order=display_order,
        category_group_id=group.id if group is not None else None,
    )
    db.add(category)
    db.flush()
    return category


def _program(
    db: Session,
    category: Category,
    name: str,
    *,
    govt_level: str = "central",
    primary_type: str = "loan",
    status: str = "draft",
    state_code: str | None = None,
    amount_min: Decimal | None = None,
) -> Program:
    program = Program(
        category_id=category.id,
        name=name,
        govt_level=govt_level,
        primary_type=primary_type,
        status=status,
        state_code=state_code,
        amount_min=amount_min,
    )
    db.add(program)
    db.flush()
    return program


def test_list_returns_envelope_with_total_limit_offset(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session, "education", None)
    first = _program(db_session, category, "Program One")
    second = _program(db_session, category, "Program Two")

    response = client.get(f"{API_PREFIX}/programs")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"items", "total", "limit", "offset"}
    assert body["limit"] == 20
    assert body["offset"] == 0
    assert body["total"] >= 2
    ids = [item["id"] for item in body["items"]]
    assert ids == sorted(ids)
    assert ids.index(first.id) < ids.index(second.id)


def test_list_item_shape_has_no_nested_collections(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session, "education", None)
    _program(db_session, category, "Shape Program")

    response = client.get(f"{API_PREFIX}/programs")

    assert response.status_code == 200
    item = next(
        row
        for row in response.json()["items"]
        if row["name"] == "Shape Program"
    )
    assert set(item) == {
        "id", "name", "abbreviation", "category", "group", "govt_level",
        "state_code", "primary_type", "status", "operational_status",
        "summary", "amount_min", "amount_max", "last_verified_on",
    }
    assert set(item["category"]) == {"id", "code", "name"}
    assert item["group"] is None
    assert item["operational_status"] == "unclear"
    assert item["status"] == "draft"


def test_list_maps_category_and_group(
    client: TestClient, db_session: Session
) -> None:
    student = _group(db_session, "student")
    category = _category(db_session, "education", student)
    _program(db_session, category, "Grouped Program")

    response = client.get(f"{API_PREFIX}/programs")

    item = next(
        row
        for row in response.json()["items"]
        if row["name"] == "Grouped Program"
    )
    assert item["category"] == {
        "id": category.id,
        "code": "education",
        "name": "Education",
    }
    assert item["group"] == {
        "id": student.id,
        "code": "student",
        "name": "STUDENT",
    }


def test_list_converts_amounts_to_float(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session, "business", None)
    _program(
        db_session,
        category,
        "Amount Program",
        amount_min=Decimal("1000.50"),
    )

    response = client.get(f"{API_PREFIX}/programs")

    item = next(
        row
        for row in response.json()["items"]
        if row["name"] == "Amount Program"
    )
    assert item["amount_min"] == 1000.5
    assert item["amount_max"] is None


def test_filter_by_group(
    client: TestClient, db_session: Session
) -> None:
    student = _group(db_session, "student")
    agri = _group(db_session, "agri")
    student_cat = _category(db_session, "education", student)
    agri_cat = _category(db_session, "agriculture", agri, 2)
    _program(db_session, student_cat, "Student Program")
    _program(db_session, agri_cat, "Agri Program")

    response = client.get(f"{API_PREFIX}/programs", params={"group": "agri"})

    assert response.status_code == 200
    names = {item["name"] for item in response.json()["items"]}
    assert "Agri Program" in names
    assert "Student Program" not in names


def test_filter_by_unknown_group_returns_empty_page(
    client: TestClient,
) -> None:
    response = client.get(
        f"{API_PREFIX}/programs", params={"group": "no_such_group"}
    )

    assert response.status_code == 200
    body = response.json()
    assert body["items"] == []
    assert body["total"] == 0


def test_filter_by_category_id_and_code(
    client: TestClient, db_session: Session
) -> None:
    education = _category(db_session, "education", None)
    business = _category(db_session, "business", None, 2)
    _program(db_session, education, "Education Program")
    _program(db_session, business, "Business Program")

    by_id = client.get(
        f"{API_PREFIX}/programs", params={"category_id": education.id}
    )
    by_code = client.get(
        f"{API_PREFIX}/programs", params={"category_code": "education"}
    )

    assert by_id.status_code == 200
    assert by_code.status_code == 200
    assert {i["name"] for i in by_id.json()["items"]} == {
        "Education Program",
    }
    assert {i["name"] for i in by_code.json()["items"]} == {
        "Education Program",
    }


def test_filter_by_government_level_and_status(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session, "education", None)
    _program(
        db_session,
        category,
        "State Draft Program",
        govt_level="state",
        state_code="KA",
        status="draft",
    )
    _program(
        db_session,
        category,
        "Central Published Program",
        govt_level="central",
        status="published",
    )

    response = client.get(
        f"{API_PREFIX}/programs",
        params={
            "government_level": "state",
            "status": "draft",
            "category_code": "education",
        },
    )

    assert response.status_code == 200
    items = response.json()["items"]
    assert [i["name"] for i in items] == ["State Draft Program"]
    assert items[0]["state_code"] == "KA"


def test_invalid_government_level_returns_422(client: TestClient) -> None:
    response = client.get(
        f"{API_PREFIX}/programs", params={"government_level": "district"}
    )

    assert response.status_code == 422
    body = response.json()
    assert set(body) == {"error"}
    assert body["error"]["code"] == "validation_error"
    assert body["error"]["message"] == "Request validation failed"
    assert set(body["error"]["fields"]) == {"government_level"}
    assert body["error"]["fields"]["government_level"]
    assert "district" not in response.text


def test_invalid_status_returns_422(client: TestClient) -> None:
    response = client.get(
        f"{API_PREFIX}/programs", params={"status": "open"}
    )

    assert response.status_code == 422
    body = response.json()
    assert set(body) == {"error"}
    assert body["error"]["code"] == "validation_error"
    assert body["error"]["message"] == "Request validation failed"
    assert set(body["error"]["fields"]) == {"status"}
    assert body["error"]["fields"]["status"]
    assert "open" not in response.text


def test_pagination_limit_and_offset(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session, "education", None)
    for index in range(3):
        _program(db_session, category, f"Paged Program {index}")

    first_page = client.get(
        f"{API_PREFIX}/programs",
        params={"category_code": "education", "limit": 2, "offset": 0},
    )
    second_page = client.get(
        f"{API_PREFIX}/programs",
        params={"category_code": "education", "limit": 2, "offset": 2},
    )

    assert first_page.status_code == 200
    assert second_page.status_code == 200
    first = first_page.json()
    second = second_page.json()
    assert first["total"] == 3
    assert second["total"] == 3
    assert first["limit"] == 2
    assert second["offset"] == 2
    assert len(first["items"]) == 2
    assert len(second["items"]) == 1
    assert first["items"][0]["id"] < second["items"][0]["id"]


def test_limit_above_maximum_returns_422(client: TestClient) -> None:
    response = client.get(f"{API_PREFIX}/programs", params={"limit": 101})

    assert response.status_code == 422
    body = response.json()
    assert set(body) == {"error"}
    assert body["error"]["code"] == "validation_error"
    assert set(body["error"]["fields"]) == {"limit"}
    assert body["error"]["fields"]["limit"]
    assert "101" not in response.text


def test_detail_includes_variants_sources_and_rules(
    client: TestClient, db_session: Session
) -> None:
    business = _group(db_session, "business")
    category = _category(db_session, "business", business)
    program = _program(
        db_session,
        category,
        "Detail Program",
        govt_level="state",
        state_code="KA",
        amount_min=Decimal("500.00"),
    )
    question = Question(
        field_key="programs_detail_question",
        label="Detail question?",
        answer_type="boolean",
    )
    db_session.add(question)
    db_session.flush()
    db_session.add_all(
        [
            BenefitVariant(
                program_id=program.id,
                label="Default",
                conditions_json={"sector": "any"},
                amount_text="Up to 500",
            ),
            ProgramSource(
                program_id=program.id,
                source_level="B",
                title="Source Title",
                url="https://example.gov.in/source",
                section="Section 1",
                date_accessed=date(2026, 12, 4),
            ),
            EligibilityRule(
                program_id=program.id,
                question_id=question.id,
                operator="eq",
                value_json=True,
                is_mandatory=True,
                is_exclusion=False,
                applies_when_json=None,
                description="Must answer yes.",
                source_section=None,
                verification_status="verified",
            ),
        ]
    )
    db_session.flush()

    response = client.get(f"{API_PREFIX}/programs/{program.id}")

    assert response.status_code == 200
    body = response.json()
    assert body["id"] == program.id
    assert body["name"] == "Detail Program"
    assert body["category"]["code"] == "business"
    assert body["group"]["code"] == "business"
    assert body["group"]["name"] == "BUSINESS"
    assert body["govt_level"] == "state"
    assert body["state_code"] == "KA"
    assert body["amount_min"] == 500.0
    assert body["status"] == "draft"
    assert body["benefit_variants"] == [
        {
            "id": body["benefit_variants"][0]["id"],
            "label": "Default",
            "conditions_json": {"sector": "any"},
            "amount_text": "Up to 500",
        }
    ]
    assert body["sources"][0]["source_level"] == "B"
    assert body["sources"][0]["title"] == "Source Title"
    assert body["sources"][0]["url"] == "https://example.gov.in/source"
    assert body["sources"][0]["date_accessed"] == "2026-12-04"
    assert body["eligibility_rules"][0]["operator"] == "eq"
    assert body["eligibility_rules"][0]["value_json"] is True
    assert body["eligibility_rules"][0]["question_id"] == question.id
    assert body["eligibility_rules"][0]["source_section"] is None


def test_detail_empty_collections_are_lists(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session, "housing", None)
    program = _program(db_session, category, "Empty Program")

    response = client.get(f"{API_PREFIX}/programs/{program.id}")

    assert response.status_code == 200
    body = response.json()
    assert body["benefit_variants"] == []
    assert body["sources"] == []
    assert body["eligibility_rules"] == []
    assert body["group"] is None


def test_detail_missing_returns_standard_error(client: TestClient) -> None:
    response = client.get(f"{API_PREFIX}/programs/999999")

    assert response.status_code == 404
    assert response.json() == {
        "error": {
            "code": "program_not_found",
            "message": "Program 999999 was not found.",
            "fields": {"program_id": 999999},
        }
    }


def _capture_statements(engine, call):
    """Run ``call`` and return (list of executed SQL, response)."""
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


def test_list_statement_count_is_constant(
    client: TestClient, db_session: Session, test_engine
) -> None:
    """Listing 10 rows must not cost more statements than listing 2 rows."""
    category = _category(db_session, "education", None)
    for index in range(2):
        _program(db_session, category, f"Constant Small {index}")

    small_statements, small_response = _capture_statements(
        test_engine,
        lambda: client.get(
            f"{API_PREFIX}/programs", params={"category_code": "education"}
        ),
    )

    for index in range(8):
        _program(db_session, category, f"Constant Large {index}")

    large_statements, large_response = _capture_statements(
        test_engine,
        lambda: client.get(
            f"{API_PREFIX}/programs", params={"category_code": "education"}
        ),
    )

    assert small_response.status_code == 200
    assert large_response.status_code == 200
    assert small_response.json()["total"] == 2
    assert large_response.json()["total"] == 10
    assert len(small_statements) == len(large_statements) == 2
    assert (
        sum("count(" in statement.lower() for statement in small_statements)
        == 1
    )
    row_statement = next(
        statement
        for statement in small_statements
        if "count(" not in statement.lower()
    )
    assert "category_groups" in row_statement.lower()


def test_non_integer_category_id_returns_422(client: TestClient) -> None:
    response = client.get(
        f"{API_PREFIX}/programs", params={"category_id": "abc"}
    )

    assert response.status_code == 422
    body = response.json()
    assert set(body) == {"error"}
    assert body["error"]["code"] == "validation_error"
    assert body["error"]["message"] == "Request validation failed"
    assert set(body["error"]["fields"]) == {"category_id"}
    assert body["error"]["fields"]["category_id"]
    assert "abc" not in response.text


def test_non_integer_program_id_returns_validation_error(
    client: TestClient,
) -> None:
    response = client.get(f"{API_PREFIX}/programs/abc")

    assert response.status_code == 422
    body = response.json()
    assert set(body) == {"error"}
    assert body["error"]["code"] == "validation_error"
    assert set(body["error"]["fields"]) == {"program_id"}
    assert body["error"]["fields"]["program_id"]
    assert "abc" not in response.text


def test_enum_validation_errors_use_documented_body(
    client: TestClient,
) -> None:
    for params, field in (
        ({"status": "open"}, "status"),
        ({"government_level": "district"}, "government_level"),
    ):
        response = client.get(f"{API_PREFIX}/programs", params=params)

        assert response.status_code == 422
        body = response.json()
        assert set(body) == {"error"}
        assert body["error"]["code"] == "validation_error"
        assert set(body["error"]["fields"]) == {field}
        assert body["error"]["fields"][field]


def test_total_matches_group_and_category_combined_filter(
    client: TestClient, db_session: Session
) -> None:
    student = _group(db_session, "student")
    education = _category(db_session, "education", student, 1)
    business = _category(db_session, "business", None, 3)
    _program(db_session, education, "Combined A")
    _program(db_session, education, "Combined B")
    _program(db_session, business, "Combined Other")

    response = client.get(
        f"{API_PREFIX}/programs",
        params={"group": "student", "category_code": "education"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 2
    assert len(body["items"]) == 2
    assert {item["name"] for item in body["items"]} == {
        "Combined A",
        "Combined B",
    }


def test_total_beyond_last_page_keeps_full_count(
    client: TestClient, db_session: Session
) -> None:
    category = _category(db_session, "education", None)
    _program(db_session, category, "Beyond A")
    _program(db_session, category, "Beyond B")

    response = client.get(
        f"{API_PREFIX}/programs",
        params={
            "category_code": "education",
            "limit": 1,
            "offset": 100,
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 2
    assert body["items"] == []
    assert body["limit"] == 1
    assert body["offset"] == 100
