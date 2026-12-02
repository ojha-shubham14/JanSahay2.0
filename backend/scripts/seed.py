"""Seed reference data: categories and common questions.

Re-runnable: rows are looked up by natural key and only missing rows are
inserted. Run from backend: .\\venv\\Scripts\\python.exe -m scripts.seed
"""

import sys

from sqlalchemy import create_engine, select, text
from sqlalchemy.orm import Session

from app.config import settings
from app.models.category import Category
from app.models.question import Question

DEV_DATABASE_NAME: str = "jansahay_dev"

CATEGORY_SEEDS: list[tuple[str, str, int]] = [
    ("education", "Education", 1),
    ("housing", "Housing", 2),
    ("business", "Business", 3),
    ("agriculture", "Agriculture", 4),
    ("skills", "Skills and Training", 5),
    ("self_employment", "Self-Employment", 6),
    ("other", "Other", 7),
]

STATE_OPTIONS: list[dict[str, str]] = [
    {"value": "AN", "label": "Andaman and Nicobar Islands"},
    {"value": "AP", "label": "Andhra Pradesh"},
    {"value": "AR", "label": "Arunachal Pradesh"},
    {"value": "AS", "label": "Assam"},
    {"value": "BR", "label": "Bihar"},
    {"value": "CH", "label": "Chandigarh"},
    {"value": "CG", "label": "Chhattisgarh"},
    {"value": "DH", "label": "Dadra and Nagar Haveli and Daman and Diu"},
    {"value": "DL", "label": "Delhi"},
    {"value": "GA", "label": "Goa"},
    {"value": "GJ", "label": "Gujarat"},
    {"value": "HR", "label": "Haryana"},
    {"value": "HP", "label": "Himachal Pradesh"},
    {"value": "JK", "label": "Jammu and Kashmir"},
    {"value": "JH", "label": "Jharkhand"},
    {"value": "KA", "label": "Karnataka"},
    {"value": "KL", "label": "Kerala"},
    {"value": "LA", "label": "Ladakh"},
    {"value": "LD", "label": "Lakshadweep"},
    {"value": "MP", "label": "Madhya Pradesh"},
    {"value": "MH", "label": "Maharashtra"},
    {"value": "MN", "label": "Manipur"},
    {"value": "ML", "label": "Meghalaya"},
    {"value": "MZ", "label": "Mizoram"},
    {"value": "NL", "label": "Nagaland"},
    {"value": "OD", "label": "Odisha"},
    {"value": "PY", "label": "Puducherry"},
    {"value": "PB", "label": "Punjab"},
    {"value": "RJ", "label": "Rajasthan"},
    {"value": "SK", "label": "Sikkim"},
    {"value": "TN", "label": "Tamil Nadu"},
    {"value": "TS", "label": "Telangana"},
    {"value": "TR", "label": "Tripura"},
    {"value": "UP", "label": "Uttar Pradesh"},
    {"value": "UK", "label": "Uttarakhand"},
    {"value": "WB", "label": "West Bengal"},
]

QUESTION_SEEDS: list[tuple[str, str, str, str, int]] = [
    (
        "age",
        "number",
        "What is your age?",
        "Many schemes have a minimum and maximum age.",
        1,
    ),
    (
        "annual_family_income",
        "number",
        "What is your total annual family income (in rupees)?",
        "Many schemes are only for families below an income limit.",
        2,
    ),
    (
        "state",
        "single_choice",
        "Which state or union territory do you live in?",
        "Some schemes are only available in certain states.",
        3,
    ),
]

QUESTION_OPTIONS: dict[str, list[dict[str, str]]] = {
    "state": STATE_OPTIONS,
}


def assert_dev_database(session: Session) -> None:
    """Exit with code 2 unless the session is connected to jansahay_dev."""
    actual_name = session.execute(text("SELECT current_database()")).scalar_one()
    if actual_name != DEV_DATABASE_NAME:
        print(
            f"Refusing to seed: connected database is '{actual_name}', "
            f"expected '{DEV_DATABASE_NAME}'.",
            file=sys.stderr,
        )
        sys.exit(2)


def seed_categories(session: Session) -> tuple[int, int]:
    """Insert missing categories; return (inserted, skipped)."""
    inserted = 0
    skipped = 0
    for code, name, display_order in CATEGORY_SEEDS:
        exists = session.scalar(select(Category.id).where(Category.code == code))
        if exists is not None:
            skipped += 1
            continue
        session.add(Category(code=code, name=name, display_order=display_order))
        inserted += 1
    session.flush()
    return inserted, skipped


def seed_questions(session: Session) -> tuple[int, int]:
    """Insert missing questions; return (inserted, skipped)."""
    inserted = 0
    skipped = 0
    for field_key, answer_type, label, why_we_ask, display_order in QUESTION_SEEDS:
        exists = session.scalar(
            select(Question.id).where(Question.field_key == field_key)
        )
        if exists is not None:
            skipped += 1
            continue
        session.add(
            Question(
                field_key=field_key,
                label=label,
                why_we_ask=why_we_ask,
                answer_type=answer_type,
                options_json=QUESTION_OPTIONS.get(field_key),
                display_order=display_order,
            )
        )
        inserted += 1
    session.flush()
    return inserted, skipped


def main() -> None:
    """Seed categories and questions in one transaction."""
    engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)
    try:
        with Session(engine) as session:
            assert_dev_database(session)
            try:
                categories_inserted, categories_skipped = seed_categories(session)
                questions_inserted, questions_skipped = seed_questions(session)
                session.commit()
            except Exception:
                session.rollback()
                raise
    finally:
        engine.dispose()

    print(
        f"categories: inserted {categories_inserted}, skipped {categories_skipped}"
    )
    print(f"questions: inserted {questions_inserted}, skipped {questions_skipped}")


if __name__ == "__main__":
    main()
