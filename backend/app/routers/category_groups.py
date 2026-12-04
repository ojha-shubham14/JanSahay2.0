from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.db import get_db
from app.core.errors import ApiError
from app.models.category import Category
from app.models.category_group import CategoryGroup
from app.schemas.category_group import CategoryGroupOut, CategoryRef

router = APIRouter()


def _group_statement():
    return select(CategoryGroup).options(
        selectinload(CategoryGroup.categories)
    )


@router.get("/category-groups", response_model=list[CategoryGroupOut])
def list_category_groups(db: Session = Depends(get_db)) -> list[CategoryGroup]:
    """Return the three groups in display order, each with its categories."""
    statement = _group_statement().order_by(
        CategoryGroup.display_order, CategoryGroup.id
    )
    return list(db.scalars(statement).all())


@router.get(
    "/category-groups/unassigned",
    response_model=list[CategoryRef],
)
def list_unassigned_categories(db: Session = Depends(get_db)) -> list[Category]:
    """Categories that do not belong to any group."""
    statement = (
        select(Category)
        .where(Category.category_group_id.is_(None))
        .order_by(Category.display_order, Category.id)
    )
    return list(db.scalars(statement).all())


@router.get(
    "/category-groups/by-code/{code}",
    response_model=CategoryGroupOut,
)
def get_category_group_by_code(
    code: str,
    db: Session = Depends(get_db),
) -> CategoryGroup:
    """Return one group by its code."""
    group = db.scalar(
        _group_statement().where(CategoryGroup.code == code)
    )
    if group is None:
        raise ApiError(
            404,
            "category_group_not_found",
            f"Category group '{code}' was not found.",
            {"code": code},
        )
    return group


@router.get(
    "/category-groups/{group_id}",
    response_model=CategoryGroupOut,
)
def get_category_group(
    group_id: int,
    db: Session = Depends(get_db),
) -> CategoryGroup:
    """Return one group by its id."""
    group = db.scalar(
        _group_statement().where(CategoryGroup.id == group_id)
    )
    if group is None:
        raise ApiError(
            404,
            "category_group_not_found",
            f"Category group {group_id} was not found.",
            {"group_id": group_id},
        )
    return group
