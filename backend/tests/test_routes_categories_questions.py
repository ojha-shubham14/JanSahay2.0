from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.main import app
from app.models.category import Category
from app.models.question import Question

API_PREFIX = "/api/v1"


@pytest.fixture()
def client(db_session: Session) -> Generator[TestClient, None, None]:
    """TestClient whose request sessions are the rolled-back test session."""

    def override_get_db() -> Generator[Session, None, None]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.pop(get_db, None)


def test_list_categories_returns_rows_in_display_order(
    client: TestClient, db_session: Session
) -> None:
    later = Category(code="other", name="Other", display_order=9)
    earlier = Category(code="education", name="Education", display_order=1)
    db_session.add_all([later, earlier])
    db_session.flush()

    response = client.get(f"{API_PREFIX}/categories")

    assert response.status_code == 200
    rows = response.json()
    ours = {earlier.id, later.id}
    assert [row["id"] for row in rows if row["id"] in ours] == [
        earlier.id,
        later.id,
    ]
    assert set(rows[0]) == {
        "id", "code", "name", "description", "display_order",
    }
    assert rows[0]["code"] == "education"
    assert rows[0]["description"] is None


def test_list_questions_returns_all_questions_in_display_order(
    client: TestClient, db_session: Session
) -> None:
    later = Question(
        field_key="route_test_later",
        label="Later question?",
        answer_type="boolean",
        display_order=9,
    )
    earlier = Question(
        field_key="route_test_earlier",
        label="Earlier question?",
        answer_type="number",
        display_order=1,
    )
    db_session.add_all([later, earlier])
    db_session.flush()

    response = client.get(f"{API_PREFIX}/questions")

    assert response.status_code == 200
    rows = response.json()
    ours = {earlier.id, later.id}
    assert [row["id"] for row in rows if row["id"] in ours] == [
        earlier.id,
        later.id,
    ]
    assert set(rows[0]) == {
        "id", "category_id", "field_key", "label", "why_we_ask",
        "answer_type", "options_json", "display_order", "help_text",
        "depends_on_key", "depends_on_value",
    }
    assert rows[0]["category_id"] is None


def test_questions_for_category_include_common_questions_only(
    client: TestClient, db_session: Session
) -> None:
    category = Category(code="housing", name="Housing", display_order=2)
    other_category = Category(code="business", name="Business", display_order=3)
    db_session.add_all([category, other_category])
    db_session.flush()

    common = Question(
        field_key="route_test_common",
        label="Common question?",
        answer_type="boolean",
        display_order=1,
    )
    specific = Question(
        field_key="route_test_housing",
        label="Housing question?",
        answer_type="boolean",
        category_id=category.id,
        display_order=2,
    )
    foreign = Question(
        field_key="route_test_business",
        label="Business question?",
        answer_type="boolean",
        category_id=other_category.id,
        display_order=3,
    )
    db_session.add_all([common, specific, foreign])
    db_session.flush()

    response = client.get(
        f"{API_PREFIX}/questions", params={"category_id": category.id}
    )

    assert response.status_code == 200
    ours = {common.id, specific.id, foreign.id}
    ids = [row["id"] for row in response.json() if row["id"] in ours]
    assert ids == [common.id, specific.id]


def test_unknown_category_id_returns_common_questions_not_404(
    client: TestClient, db_session: Session
) -> None:
    common = Question(
        field_key="route_test_unknown_common",
        label="Common question?",
        answer_type="text",
        display_order=1,
    )
    db_session.add(common)
    db_session.flush()

    response = client.get(
        f"{API_PREFIX}/questions", params={"category_id": 999999}
    )

    assert response.status_code == 200
    ours = {common.id}
    ids = [row["id"] for row in response.json() if row["id"] in ours]
    assert ids == [common.id]


def test_non_integer_category_id_on_questions_returns_validation_error(
    client: TestClient,
) -> None:
    response = client.get(
        f"{API_PREFIX}/questions", params={"category_id": "abc"}
    )

    assert response.status_code == 422
    body = response.json()
    assert set(body) == {"error"}
    assert body["error"]["code"] == "validation_error"
    assert body["error"]["message"] == "Request validation failed"
    assert set(body["error"]["fields"]) == {"category_id"}
    assert body["error"]["fields"]["category_id"]
    assert "abc" not in response.text
