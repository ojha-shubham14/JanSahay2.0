"""Seed reference data: categories, questions and the first scheme.

Re-runnable: rows are looked up by natural key and only missing rows are
inserted. Run from backend: .\\venv\\Scripts\\python.exe -m scripts.seed
"""

import sys
from datetime import date

from sqlalchemy import create_engine, select, text
from sqlalchemy.orm import Session

from app.config import settings
from app.models.benefit_variant import BenefitVariant
from app.models.category import Category
from app.models.eligibility_rule import EligibilityRule
from app.models.program import Program
from app.models.program_source import ProgramSource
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
    "business_sector": [
        {"value": "manufacturing", "label": "Manufacturing"},
        {"value": "trading", "label": "Trading"},
        {"value": "services", "label": "Services"},
        {
            "value": "agri_allied",
            "label": "Agriculture-allied (dairy, poultry, beekeeping)",
        },
    ],
}

CATEGORY_QUESTION_SEEDS: list[tuple[str, str, str, str, int, str]] = [
    (
        "business_sector",
        "single_choice",
        "What kind of business activity do you do or plan to do?",
        "Some schemes cover only certain kinds of activity.",
        4,
        "business",
    ),
    (
        "loan_amount_needed",
        "number",
        "How much loan do you need (in rupees)?",
        "Schemes have different loan limits.",
        5,
        "business",
    ),
]

PROGRAM_SEED: dict[str, object] = {
    "name": "Pradhan Mantri MUDRA Yojana",
    "abbreviation": "PMMY",
    "govt_level": "central",
    "state_code": None,
    "primary_type": "loan",
    "purpose": (
        "Collateral-free loans for micro enterprises in non-farm activities, "
        "including allied activities such as dairy, poultry and beekeeping."
    ),
    "benefit_text": (
        "Loans from banks and other member lending institutions in four "
        "categories: Shishu, Kishor, Tarun and Tarun Plus."
    ),
    "amount_min": None,
    "amount_max": 2000000,
    "interest_text": "Set by the lender; no single rate applies.",
    "tenure_text": "Set by the lender; no single tenure applies.",
    "implementing_authority": (
        "Department of Financial Services, Government of India, through "
        "member lending institutions"
    ),
    "operational_status": "active",
    "application_window_text": "Rolling (through lenders)",
    "scheme_version": None,
    "status": "draft",
    "last_verified_on": date(2026, 12, 3),
    "created_by": None,
}

PROGRAM_SOURCE_SEEDS: list[dict[str, object]] = [
    {
        "source_level": "O1",
        "title": (
            "Pradhan Mantri MUDRA Yojana - Department of Financial Services"
        ),
        "url": "https://financialservices.gov.in/node/3467",
        "section": "Loan categories and purpose",
        "date_accessed": date(2026, 12, 3),
    },
]

BENEFIT_VARIANT_SEEDS: list[dict[str, object]] = [
    {
        "label": "Shishu",
        "amount_text": "Up to Rs 50,000",
        "conditions_json": {"loan_amount_max": 50000},
    },
    {
        "label": "Kishor",
        "amount_text": "Above Rs 50,000, up to Rs 5 lakh",
        "conditions_json": {
            "loan_amount_min_exclusive": 50000,
            "loan_amount_max": 500000,
        },
    },
    {
        "label": "Tarun",
        "amount_text": "Above Rs 5 lakh, up to Rs 10 lakh",
        "conditions_json": {
            "loan_amount_min_exclusive": 500000,
            "loan_amount_max": 1000000,
        },
    },
    {
        "label": "Tarun Plus",
        "amount_text": (
            "Above Rs 10 lakh, up to Rs 20 lakh. Only for borrowers who "
            "took and successfully repaid an earlier Tarun loan."
        ),
        "conditions_json": {
            "loan_amount_min_exclusive": 1000000,
            "loan_amount_max": 2000000,
            "requires_repaid_tarun_loan": True,
        },
    },
]

ELIGIBILITY_RULE_SEEDS: list[dict[str, object]] = [
    {
        "question_key": "business_sector",
        "operator": "in",
        "value_json": ["manufacturing", "trading", "services", "agri_allied"],
        "description": (
            "Your business activity must be non-farm: manufacturing, "
            "trading, services, or allied activities such as dairy, poultry "
            "and beekeeping."
        ),
    },
    {
        "question_key": "loan_amount_needed",
        "operator": "lte",
        "value_json": 2000000,
        "description": "The loan you need must be up to Rs 20 lakh.",
    },
]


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


def _require_category_id(session: Session, code: str) -> int:
    """Return the category id for a code, raising if it is missing."""
    category_id = session.scalar(select(Category.id).where(Category.code == code))
    if category_id is None:
        raise RuntimeError(f"category '{code}' not found; seed categories first")
    return category_id


def _require_program_id(session: Session) -> int:
    """Return the seeded program id, raising if it is missing."""
    program_id = session.scalar(
        select(Program.id).where(Program.name == str(PROGRAM_SEED["name"]))
    )
    if program_id is None:
        raise RuntimeError("program not found after seeding")
    return program_id


def _require_question_id(session: Session, field_key: str) -> int:
    """Return the question id for a field key, raising if it is missing."""
    question_id = session.scalar(
        select(Question.id).where(Question.field_key == field_key)
    )
    if question_id is None:
        raise RuntimeError(
            f"question '{field_key}' not found; seed questions first"
        )
    return question_id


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
    seeds: list[tuple[str, str, str, str, int, str | None]] = [
        (field_key, answer_type, label, why_we_ask, display_order, None)
        for field_key, answer_type, label, why_we_ask, display_order
        in QUESTION_SEEDS
    ]
    seeds.extend(CATEGORY_QUESTION_SEEDS)
    for (
        field_key,
        answer_type,
        label,
        why_we_ask,
        display_order,
        category_code,
    ) in seeds:
        exists = session.scalar(
            select(Question.id).where(Question.field_key == field_key)
        )
        if exists is not None:
            skipped += 1
            continue
        session.add(
            Question(
                field_key=field_key,
                category_id=(
                    None
                    if category_code is None
                    else _require_category_id(session, category_code)
                ),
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


def seed_program(session: Session) -> tuple[int, int]:
    """Insert the scheme if missing; return (inserted, skipped)."""
    existing = session.scalar(
        select(Program.id).where(Program.name == str(PROGRAM_SEED["name"]))
    )
    if existing is not None:
        return 0, 1
    session.add(
        Program(
            category_id=_require_category_id(session, "business"),
            **PROGRAM_SEED,
        )
    )
    session.flush()
    return 1, 0


def seed_program_sources(session: Session, program_id: int) -> tuple[int, int]:
    """Insert missing sources for a program; return (inserted, skipped)."""
    inserted = 0
    skipped = 0
    for seed in PROGRAM_SOURCE_SEEDS:
        exists = session.scalar(
            select(ProgramSource.id).where(
                ProgramSource.program_id == program_id,
                ProgramSource.url == str(seed["url"]),
            )
        )
        if exists is not None:
            skipped += 1
            continue
        session.add(ProgramSource(program_id=program_id, **seed))
        inserted += 1
    session.flush()
    return inserted, skipped


def seed_benefit_variants(session: Session, program_id: int) -> tuple[int, int]:
    """Insert missing benefit variants; return (inserted, skipped)."""
    inserted = 0
    skipped = 0
    for seed in BENEFIT_VARIANT_SEEDS:
        exists = session.scalar(
            select(BenefitVariant.id).where(
                BenefitVariant.program_id == program_id,
                BenefitVariant.label == str(seed["label"]),
            )
        )
        if exists is not None:
            skipped += 1
            continue
        session.add(BenefitVariant(program_id=program_id, **seed))
        inserted += 1
    session.flush()
    return inserted, skipped


def seed_eligibility_rules(session: Session, program_id: int) -> tuple[int, int]:
    """Insert missing eligibility rules; return (inserted, skipped)."""
    inserted = 0
    skipped = 0
    for seed in ELIGIBILITY_RULE_SEEDS:
        question_id = _require_question_id(session, str(seed["question_key"]))
        exists = session.scalar(
            select(EligibilityRule.id).where(
                EligibilityRule.program_id == program_id,
                EligibilityRule.question_id == question_id,
            )
        )
        if exists is not None:
            skipped += 1
            continue
        session.add(
            EligibilityRule(
                program_id=program_id,
                question_id=question_id,
                operator=str(seed["operator"]),
                value_json=seed["value_json"],
                is_mandatory=True,
                is_exclusion=False,
                applies_when_json=None,
                description=str(seed["description"]),
                source_section="Loan categories and purpose",
                verification_status="verified",
            )
        )
        inserted += 1
    session.flush()
    return inserted, skipped


def main() -> None:
    """Seed categories, questions and the first scheme in one transaction."""
    engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)
    try:
        with Session(engine) as session:
            assert_dev_database(session)
            try:
                counts: dict[str, tuple[int, int]] = {
                    "categories": seed_categories(session),
                    "questions": seed_questions(session),
                    "programs": seed_program(session),
                }
                program_id = _require_program_id(session)
                counts["program_sources"] = seed_program_sources(
                    session, program_id
                )
                counts["benefit_variants"] = seed_benefit_variants(
                    session, program_id
                )
                counts["eligibility_rules"] = seed_eligibility_rules(
                    session, program_id
                )
                session.commit()
            except Exception:
                session.rollback()
                raise
    finally:
        engine.dispose()

    for table in (
        "categories",
        "questions",
        "programs",
        "program_sources",
        "benefit_variants",
        "eligibility_rules",
    ):
        inserted, skipped = counts[table]
        print(f"{table}: inserted {inserted}, skipped {skipped}")


if __name__ == "__main__":
    main()
