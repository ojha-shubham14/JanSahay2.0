from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.main import app
from app.models.category import Category
from app.models.category_group import CategoryGroup

API_PREFIX = "/api/v1"

EXPECTED_GROUPS = [
    ("student", "STUDENT", 1),
    ("business", "BUSINESS", 2),
    ("agri", "AGRI", 3),
]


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
    display_order: int,
    group: CategoryGroup | None = None,
) -> Category:
    category = Category(
        code=code,
        name=code.replace("_", " ").title(),
        display_order=display_order,
        category_group_id=group.id if group is not None else None,
    )
    db.add(category)
    db.flush()
    return category


def test_exactly_three_groups_in_display_order(client: TestClient) -> None:
    response = client.get(f"{API_PREFIX}/category-groups")

    assert response.status_code == 200
    rows = response.json()
    assert [
        (row["code"], row["name"], row["display_order"]) for row in rows
    ] == EXPECTED_GROUPS
    for row in rows:
        assert set(row) == {
            "id", "code", "name", "display_order", "categories",
        }


def test_group_mappings(
    client: TestClient, db_session: Session
) -> None:
    student = _group(db_session, "student")
    business = _group(db_session, "business")
    agri = _group(db_session, "agri")
    _category(db_session, "education", 1, student)
    _category(db_session, "business", 3, business)
    _category(db_session, "agriculture", 4, agri)

    response = client.get(f"{API_PREFIX}/category-groups")

    assert response.status_code == 200
    by_code = {row["code"]: row for row in response.json()}
    assert [c["code"] for c in by_code["student"]["categories"]] == [
        "education",
    ]
    assert [c["code"] for c in by_code["business"]["categories"]] == [
        "business",
    ]
    assert [c["code"] for c in by_code["agri"]["categories"]] == [
        "agriculture",
    ]
    assert set(by_code["student"]["categories"][0]) == {
        "id", "code", "name",
    }


def test_unassigned_categories(
    client: TestClient, db_session: Session
) -> None:
    for order, code in enumerate(
        ("housing", "skills", "self_employment", "other"), start=1
    ):
        _category(db_session, code, order)

    response = client.get(f"{API_PREFIX}/category-groups/unassigned")

    assert response.status_code == 200
    assert {row["code"] for row in response.json()} == {
        "housing", "skills", "self_employment", "other",
    }


def test_get_group_by_id_and_code(
    client: TestClient, db_session: Session
) -> None:
    group = _group(db_session, "student")
    by_id = client.get(f"{API_PREFIX}/category-groups/{group.id}")
    by_code = client.get(f"{API_PREFIX}/category-groups/by-code/student")

    assert by_id.status_code == 200
    assert by_code.status_code == 200
    assert by_id.json()["code"] == "student"
    assert by_code.json()["id"] == group.id


def test_missing_group_returns_standard_error(client: TestClient) -> None:
    response = client.get(f"{API_PREFIX}/category-groups/999999")

    assert response.status_code == 404
    assert response.json() == {
        "error": {
            "code": "category_group_not_found",
            "message": "Category group 999999 was not found.",
            "fields": {"group_id": 999999},
        }
    }


def test_missing_group_code_returns_standard_error(
    client: TestClient,
) -> None:
    response = client.get(f"{API_PREFIX}/category-groups/by-code/nope")

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "category_group_not_found"


def test_existing_category_endpoint_shape_is_unchanged(
    client: TestClient, db_session: Session
) -> None:
    _category(db_session, "education", 1)

    response = client.get(f"{API_PREFIX}/categories")

    assert response.status_code == 200
    row = next(
        row for row in response.json() if row["code"] == "education"
    )
    assert set(row) == {
        "id", "code", "name", "description", "display_order",
    }
    assert "group" not in row
