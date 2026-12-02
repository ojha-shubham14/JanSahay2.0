from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.question import Question
from app.schemas.question import QuestionOut

router = APIRouter()


@router.get("/questions", response_model=list[QuestionOut])
def list_questions(
    category_id: int | None = None,
    db: Session = Depends(get_db),
) -> list[Question]:
    """Return questions for one category plus the common ones, or all."""
    statement = select(Question)
    if category_id is not None:
        statement = statement.where(
            (Question.category_id == category_id)
            | (Question.category_id.is_(None))
        )
    statement = statement.order_by(Question.display_order, Question.id)
    return list(db.scalars(statement).all())
