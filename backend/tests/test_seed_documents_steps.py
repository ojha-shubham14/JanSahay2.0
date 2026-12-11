"""Seeding documents, steps and sources for the scholarship programs.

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
TOP_CLASS_NAME = "Top Class Education Scheme for SC Students"
YASASVI_NAME = (
    "PM YASASVI Central Sector Scheme of Top Class Education in "
    "College for OBC, EBC and DNT Students"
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

EXPECTED_TOP_CLASS_DOCUMENTS: list[tuple[str, str, str]] = [
    ("SC certificate", "Proves Scheduled Caste status", "mandatory"),
    (
        "Income certificate",
        "Shows family income is within the limit",
        "mandatory",
    ),
    ("Aadhaar", "Identity verification", "mandatory"),
    (
        "Aadhaar-seeded bank account details",
        "Scholarship is paid by DBT to this account",
        "mandatory",
    ),
    (
        "Admission details",
        "Proves admission to a notified institution",
        "mandatory",
    ),
    (
        "Admission rank",
        "Used to rank applicants within the institution's slots",
        "mandatory",
    ),
    (
        "Fee details",
        "Used to calculate the tuition fee support",
        "mandatory",
    ),
    (
        "Sibling affidavit",
        "Benefits are limited to two siblings",
        "mandatory",
    ),
]

EXPECTED_TOP_CLASS_STEPS: list[tuple[int, str]] = [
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
    (
        4,
        "Your institute verifies the application and forwards it on NSP.",
    ),
]

EXPECTED_TOP_CLASS_SOURCES: list[tuple[str, str, str | None, date]] = [
    (
        "O1",
        "https://scholarships.gov.in/public/schemeGuidelines/"
        "Top_Class_Education_Scheme_2018_FAQ.pdf",
        "Q9, Q14, Q15, Q17",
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


EXPECTED_YASASVI_DOCUMENTS: list[tuple[str, str, str]] = [
    (
        "Caste certificate",
        "Proves OBC, EBC or DNT status",
        "mandatory",
    ),
    (
        "Income certificate",
        "Shows family income is within the limit",
        "mandatory",
    ),
    (
        "Bank account details",
        "Scholarship is paid by DBT to this account",
        "mandatory",
    ),
    (
        "Admission rank",
        "Used to rank applicants within the institution's slots",
        "mandatory",
    ),
    (
        "Fee details",
        "Used to calculate the tuition fee support",
        "mandatory",
    ),
    (
        "Sibling affidavit",
        "Submitted to your institution; benefits are limited to two siblings",
        "mandatory",
    ),
]

EXPECTED_YASASVI_STEPS: list[tuple[int, str]] = [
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
    (
        4,
        "Your institute verifies the application on NSP and forwards it "
        "to the Ministry.",
    ),
]

EXPECTED_YASASVI_SOURCES: list[tuple[str, str, str | None, date]] = [
    (
        "O1",
        "https://dsel.education.gov.in/sites/default/files/update/"
        "PIB2030218.pdf",
        "OTR required for fresh applications",
        date(2026, 12, 11),
    ),
]


def _ensure_program(db_session: Session, name: str) -> int:
    category = db_session.scalar(
        select(Category).where(Category.code == "education")
    )
    if category is None:
        category = Category(
            code="education", name="Education", display_order=1
        )
        db_session.add(category)
        db_session.flush()

    existing = db_session.scalar(
        select(Program.id).where(Program.name == name)
    )
    if existing is not None:
        return existing

    program = Program(
        category_id=category.id,
        name=name,
        govt_level="central",
        primary_type="scholarship",
        status="draft",
    )
    db_session.add(program)
    db_session.flush()
    return program.id


def _add_programs(db_session: Session) -> dict[str, int]:
    return {
        PROGRAM_NAME: _ensure_program(db_session, PROGRAM_NAME),
        TOP_CLASS_NAME: _ensure_program(db_session, TOP_CLASS_NAME),
        YASASVI_NAME: _ensure_program(db_session, YASASVI_NAME),
    }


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


def _source_rows(name: str, expected: list[tuple]) -> list[tuple]:
    sources = seed.PROGRAM_SOURCE_SEEDS[name]
    return [
        (
            source["source_level"],
            source["url"],
            source["section"],
            source["date_accessed"],
        )
        for source in sources
        if source["url"] in {entry[1] for entry in expected}
    ]


def test_seeding_inserts_exactly_nineteen_documents_and_eleven_steps(
    db_session: Session,
) -> None:
    program_ids = _add_programs(db_session)
    for program_id in program_ids.values():
        _clear_children(db_session, program_id)

    document_counts = seed.seed_program_documents(db_session)
    step_counts = seed.seed_program_application_steps(db_session)

    assert document_counts == (19, 0)
    assert step_counts == (11, 0)
    program_id = program_ids[PROGRAM_NAME]
    assert _documents(db_session, program_id) == EXPECTED_DOCUMENTS
    assert _steps(db_session, program_id) == EXPECTED_STEPS


def test_seeding_inserts_exactly_eight_documents_and_four_steps_for_top_class(
    db_session: Session,
) -> None:
    program_ids = _add_programs(db_session)
    for program_id in program_ids.values():
        _clear_children(db_session, program_id)

    seed.seed_program_documents(db_session)
    seed.seed_program_application_steps(db_session)

    program_id = program_ids[TOP_CLASS_NAME]
    assert _documents(db_session, program_id) == (
        EXPECTED_TOP_CLASS_DOCUMENTS
    )
    assert _steps(db_session, program_id) == EXPECTED_TOP_CLASS_STEPS


def test_seeding_inserts_exactly_six_documents_and_four_steps_for_yasasvi(
    db_session: Session,
) -> None:
    program_ids = _add_programs(db_session)
    for program_id in program_ids.values():
        _clear_children(db_session, program_id)

    seed.seed_program_documents(db_session)
    seed.seed_program_application_steps(db_session)

    program_id = program_ids[YASASVI_NAME]
    assert _documents(db_session, program_id) == (
        EXPECTED_YASASVI_DOCUMENTS
    )
    assert _steps(db_session, program_id) == EXPECTED_YASASVI_STEPS


def test_csss_rows_are_unchanged_when_top_class_is_seeded(
    db_session: Session,
) -> None:
    program_ids = _add_programs(db_session)
    for program_id in program_ids.values():
        _clear_children(db_session, program_id)

    seed.seed_program_documents(db_session)
    seed.seed_program_application_steps(db_session)

    program_id = program_ids[PROGRAM_NAME]
    assert _documents(db_session, program_id) == EXPECTED_DOCUMENTS
    assert _steps(db_session, program_id) == EXPECTED_STEPS


def test_second_seed_run_changes_nothing(db_session: Session) -> None:
    program_ids = _add_programs(db_session)
    for program_id in program_ids.values():
        _clear_children(db_session, program_id)
    seed.seed_program_documents(db_session)
    seed.seed_program_application_steps(db_session)
    first_documents = {
        name: _documents(db_session, program_id)
        for name, program_id in program_ids.items()
    }
    first_steps = {
        name: _steps(db_session, program_id)
        for name, program_id in program_ids.items()
    }

    document_counts = seed.seed_program_documents(db_session)
    step_counts = seed.seed_program_application_steps(db_session)

    assert document_counts == (0, 19)
    assert step_counts == (0, 11)
    for name, program_id in program_ids.items():
        assert _documents(db_session, program_id) == first_documents[name]
        assert _steps(db_session, program_id) == first_steps[name]


def test_csss_source_seeds_hold_the_two_new_sources() -> None:
    assert _source_rows(PROGRAM_NAME, EXPECTED_SOURCES) == (
        EXPECTED_SOURCES
    )


def test_top_class_source_seeds_hold_the_two_new_sources() -> None:
    assert _source_rows(TOP_CLASS_NAME, EXPECTED_TOP_CLASS_SOURCES) == (
        EXPECTED_TOP_CLASS_SOURCES
    )


def test_yasasvi_source_seeds_hold_the_new_pib_source() -> None:
    assert _source_rows(YASASVI_NAME, EXPECTED_YASASVI_SOURCES) == (
        EXPECTED_YASASVI_SOURCES
    )
