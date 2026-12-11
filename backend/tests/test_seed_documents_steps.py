"""Seeding documents and application steps for the CSSS scholarship.

The seeder's ``main`` refuses to run outside ``jansahay_dev``, so these tests
call the step functions directly with the test session, matching the pattern
already used for category groups.
"""

from datetime import date

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.models.application_step import ApplicationStep
from app.models.category import Category
from app.models.document import Document
from app.models.program import Program
from scripts import seed

PROGRAM_NAME = (
    "Central Sector Scheme of Scholarship for College and "
    "University Students"
)

EXPECTED_DOCUMENTS: list[tuple[str, str, str]] = [
    ("Bank passbook", "Bank account details for payment", "mandatory"),
    (
        "Aadhaar number",
        "Identity and payment to an Aadhaar-linked account",
        "mandatory",
    ),
    (
        "Parental income certificate",
        "Shows family income is within the limit",
        "mandatory",
    ),
    (
        "Caste certificate",
        "Only if claiming a reserved category",
        "conditional",
    ),
    (
        "Disability certificate",
        "Only if claiming disability reservation",
        "conditional",
    ),
]

EXPECTED_STEPS: list[tuple[int, str]] = [
    (
        1,
        "Complete One Time Registration (OTR) on the National "
        "Scholarship Portal, scholarships.gov.in.",
    ),
    (2, "Log in to NSP and start a fresh application for this scheme."),
    (
        3,
        "Fill in the form, upload the documents listed above, and submit.",
    ),
]

EXPECTED_SOURCES: list[tuple[str, str, str | None, date]] = [
    (
        "O1",
        "https://www.myscheme.gov.in/schemes/csss-cus",
        "Documents Required",
        date(2026, 12, 11),
    ),
    (
        "O1",
        "https://dsel.education.gov.in/sites/default/files/update/"
        "PIB2030218.pdf",
        "OTR required for fresh applications",
        date(2026, 12, 11),
    ),
]


def _add_program(db_session: Session) -> int:
    category = db_session.scalar(
        select(Category).where(Category.code == "education")
    )
    if category is None:
        category = Category(
            code="education", name="Education", display_order=1
        )
        db_session.add(category)
        db_session.flush()

    program = Program(
        category_id=category.id,
        name=PROGRAM_NAME,
        govt_level="central",
        primary_type="scholarship",
        status="draft",
    )
    db_session.add(program)
    db_session.flush()
    return program.id


def _clear_children(db_session: Session, program_id: int) -> None:
    db_session.execute(
        delete(Document).where(Document.program_id == program_id)
    )
    db_session.execute(
        delete(ApplicationStep).where(
            ApplicationStep.program_id == program_id
        )
    )
    db_session.flush()


def _documents(db_session: Session, program_id: int) -> list[tuple]:
    rows = db_session.scalars(
        select(Document)
        .where(Document.program_id == program_id)
        .order_by(Document.id)
    ).all()
    return [(row.name, row.purpose, row.requirement) for row in rows]


def _steps(db_session: Session, program_id: int) -> list[tuple]:
    rows = db_session.scalars(
        select(ApplicationStep)
        .where(ApplicationStep.program_id == program_id)
        .order_by(ApplicationStep.step_no)
    ).all()
    return [(row.step_no, row.instruction) for row in rows]


def test_seeding_inserts_exactly_five_documents_and_three_steps(
    db_session: Session,
) -> None:
    program_id = _add_program(db_session)
    _clear_children(db_session, program_id)

    document_counts = seed.seed_program_documents(db_session)
    step_counts = seed.seed_program_application_steps(db_session)

    assert document_counts == (5, 0)
    assert step_counts == (3, 0)
    assert _documents(db_session, program_id) == EXPECTED_DOCUMENTS
    assert _steps(db_session, program_id) == EXPECTED_STEPS


def test_second_seed_run_changes_nothing(db_session: Session) -> None:
    program_id = _add_program(db_session)
    _clear_children(db_session, program_id)
    seed.seed_program_documents(db_session)
    seed.seed_program_application_steps(db_session)
    first_documents = _documents(db_session, program_id)
    first_steps = _steps(db_session, program_id)

    document_counts = seed.seed_program_documents(db_session)
    step_counts = seed.seed_program_application_steps(db_session)

    assert document_counts == (0, 5)
    assert step_counts == (0, 3)
    assert _documents(db_session, program_id) == first_documents
    assert _steps(db_session, program_id) == first_steps


def test_csss_source_seeds_hold_the_two_new_sources() -> None:
    sources = seed.PROGRAM_SOURCE_SEEDS[PROGRAM_NAME]
    actual = [
        (
            source["source_level"],
            source["url"],
            source["section"],
            source["date_accessed"],
        )
        for source in sources
        if source["url"] in {entry[1] for entry in EXPECTED_SOURCES}
    ]
    assert actual == EXPECTED_SOURCES
