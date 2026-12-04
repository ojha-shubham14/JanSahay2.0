"""Unit tests for the category-group assignment step of the seeder.

``scripts.seed.main`` refuses to run outside ``jansahay_dev``, so these tests
call ``seed_category_groups`` directly with the test session. That exercises
the same code path without the guard.
"""

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.category_group import CategoryGroup
from scripts.seed import CATEGORY_GROUP_SEEDS, seed_category_groups

CATEGORY_NAMES = {
    "education": "Education",
    "housing": "Housing",
    "business": "Business",
    "agriculture": "Agriculture",
}

EXPECTED_MAPPING = {
    "education": "student",
    "business": "business",
    "agriculture": "agri",
}


def _add_categories_with_null_group(db: Session) -> None:
    for display_order, code in enumerate(CATEGORY_NAMES, start=1):
        db.add(
            Category(
                code=code,
                name=CATEGORY_NAMES[code],
                display_order=display_order,
                category_group_id=None,
            )
        )
    db.flush()


def _mapping(db: Session) -> dict[str, str]:
    rows = db.execute(
        select(Category.code, CategoryGroup.code).join(
            CategoryGroup, Category.category_group_id == CategoryGroup.id
        )
    ).all()
    return dict(rows)


def test_existing_groups_assign_categories_with_null_group(
    db_session: Session,
) -> None:
    """Groups already exist; only the NULL category links get filled."""
    _add_categories_with_null_group(db_session)

    inserted, skipped, assigned = seed_category_groups(db_session)

    assert (inserted, skipped, assigned) == (0, 3, 3)
    assert _mapping(db_session) == EXPECTED_MAPPING
    housing = db_session.scalar(
        select(Category).where(Category.code == "housing")
    )
    assert housing is not None
    assert housing.category_group_id is None


def test_second_run_does_not_reassign(db_session: Session) -> None:
    _add_categories_with_null_group(db_session)
    seed_category_groups(db_session)

    inserted, skipped, assigned = seed_category_groups(db_session)

    assert (inserted, skipped, assigned) == (0, 3, 0)
    assert _mapping(db_session) == EXPECTED_MAPPING


def test_missing_groups_are_created_then_assigned(
    db_session: Session,
) -> None:
    """On a database with no groups, the seeder creates and assigns them."""
    db_session.execute(delete(CategoryGroup))
    db_session.flush()
    _add_categories_with_null_group(db_session)

    inserted, skipped, assigned = seed_category_groups(db_session)

    assert (inserted, skipped, assigned) == (3, 0, 3)
    groups = db_session.scalars(
        select(CategoryGroup).order_by(CategoryGroup.display_order)
    ).all()
    assert [
        (group.code, group.name, group.display_order) for group in groups
    ] == CATEGORY_GROUP_SEEDS
    assert _mapping(db_session) == EXPECTED_MAPPING


def test_already_assigned_category_is_not_overwritten(
    db_session: Session,
) -> None:
    """A category already pointing at a different group is left alone."""
    agri = db_session.scalar(
        select(CategoryGroup).where(CategoryGroup.code == "agri")
    )
    assert agri is not None
    education = Category(
        code="education",
        name="Education",
        display_order=1,
        category_group_id=agri.id,
    )
    db_session.add(education)
    db_session.flush()

    inserted, skipped, assigned = seed_category_groups(db_session)

    assert (inserted, skipped, assigned) == (0, 3, 0)
    db_session.refresh(education)
    assert education.category_group_id == agri.id
