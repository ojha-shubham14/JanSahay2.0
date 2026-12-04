from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.category import Category
from app.schemas.category import CategoryOut

router = APIRouter()


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)) -> list[Category]:
    """Return all categories in display order."""
    categories = db.scalars(
        select(Category).order_by(Category.display_order, Category.id)
    ).all()
    return list(categories)
