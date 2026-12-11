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
VIDYALAXMI_NAME = "PM-Vidyalaxmi"
MUDRA_NAME = "Pradhan Mantri MUDRA Yojana"
SVANIDHI_NAME = "PM SVANidhi"
KCC_NAME = "Kisan Credit Card (KCC)"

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


EXPECTED_VIDYALAXMI_DOCUMENTS: list[tuple[str, str, str]] = [
    (
        "Aadhaar",
        "Identity (KYC) for the interest subvention stage.",
        "mandatory",
    ),
    (
        "PAN card",
        "KYC for the interest subvention stage.",
        "mandatory",
    ),
    (
        "Address proof",
        "KYC for the interest subvention stage.",
        "mandatory",
    ),
    (
        "Previous qualifying mark sheets (self-attested)",
        "Academic record for the interest subvention stage.",
        "mandatory",
    ),
    (
        "Entrance exam result",
        "Shows admission through an entrance exam or merit.",
        "mandatory",
    ),
    (
        "Offer letter from the institution with fee structure",
        "Shows admission and the course fees.",
        "mandatory",
    ),
    (
        "Income certificate from the designated state authority",
        (
            "Proof of annual family income for interest subvention. "
            "Not needed if the institution's certificate already covers it."
        ),
        "conditional",
    ),
    (
        "Certificate from the institution (Annexure 6 format)",
        (
            "Only if the institution already accepted some documents at "
            "admission; then only the remaining documents are submitted."
        ),
        "conditional",
    ),
    (
        "Self-declaration of no other scholarship or interest subvention "
        "(Annexure 7 format)",
        "Student's own declaration for the interest subvention stage.",
        "mandatory",
    ),
]

EXPECTED_VIDYALAXMI_STEPS: list[tuple[int, str]] = [
    (
        1,
        "Sign up on the PM-Vidyalaxmi portal (pmvidyalaxmi.co.in) and "
        "create a login.",
    ),
    (
        2,
        "Fill the education loan application form on the portal and "
        "declare your annual family income. No income certificate is "
        "uploaded at this stage.",
    ),
    (
        3,
        "If the Department of Higher Education informs you after your "
        "loan is sanctioned, apply for interest subvention on the same "
        "portal using your login and upload the documents listed above.",
    ),
]

EXPECTED_VIDYALAXMI_SOURCES: list[tuple[str, str, str | None, date]] = [
    (
        "O1",
        "https://education.gov.in/sites/upload_files/mhrd/files/"
        "document-reports/PM_Vidyalaxmi_Scheme_Guidelines.pdf",
        "paras 10.4, 13.1, 17.6, 25.1, 25.2, 26.2",
        date(2026, 12, 11),
    ),
]


EXPECTED_MUDRA_DOCUMENTS: list[tuple[str, str, str]] = [
    (
        "Proof of identity (self-attested)",
        "Voter ID, driving licence, PAN card, Aadhaar or passport.",
        "mandatory",
    ),
    (
        "Proof of residence",
        (
            "Recent telephone, electricity or property tax receipt (not "
            "older than 2 months), Voter ID, Aadhaar or passport."
        ),
        "mandatory",
    ),
    (
        "Two recent colour photographs",
        "Not older than 6 months.",
        "mandatory",
    ),
    (
        "Proof of identity and address of the business",
        (
            "Licences, registration certificates or other ownership "
            "documents. Needed for Kishore and Tarun; for Shishu, only "
            "if the business has them."
        ),
        "conditional",
    ),
    (
        "Quotation and supplier details of machinery or items to be bought",
        "For Shishu loans: supplier name, machinery details and price.",
        "conditional",
    ),
    (
        "Bank account statement for the last six months",
        "For Kishore and Tarun loans, from the existing banker if any.",
        "conditional",
    ),
    (
        "Last two years' balance sheets with income tax or sales tax returns",
        "For Kishore and Tarun loans of Rs. 2 lakh and above.",
        "conditional",
    ),
    (
        "Projected balance sheets",
        (
            "For Kishore and Tarun loans of Rs. 2 lakh and above: one "
            "year for working capital, or the loan period for a term loan."
        ),
        "conditional",
    ),
    (
        "Sales in the current financial year",
        "For Kishore and Tarun loans, up to the date of the application.",
        "conditional",
    ),
    (
        "Project report",
        (
            "For Kishore and Tarun loans: technical and economic "
            "viability of the proposed project."
        ),
        "conditional",
    ),
    (
        "Memorandum and Articles of Association or Partnership Deed",
        "For companies or partnership firms.",
        "conditional",
    ),
    (
        "Asset and liability statement",
        (
            "The lender may ask for it when there is no third-party "
            "guarantee."
        ),
        "lender_specific",
    ),
    (
        "Other documents asked by the lender",
        (
            "Each lending institution advises its own document list "
            "under its internal policies."
        ),
        "lender_specific",
    ),
]

EXPECTED_MUDRA_STEPS: list[tuple[int, str]] = [
    (
        1,
        "Approach a branch of a lending institution (bank, small finance "
        "bank, NBFC or microfinance institution) and fill its application "
        "form for your loan category.",
    ),
    (
        2,
        "Submit the form with the documents listed above. Loan terms "
        "follow the lending institution's own policies.",
    ),
]

EXPECTED_MUDRA_SOURCES: list[tuple[str, str, str | None, date]] = [
    (
        "O1",
        "https://www.myscheme.gov.in/schemes/pmmy",
        "Documents Required; Frequently Asked Questions",
        date(2026, 12, 11),
    ),
]


EXPECTED_SVANIDHI_DOCUMENTS: list[tuple[str, str, str]] = [
    (
        "Certificate of Vending, Identity Card or Letter of Recommendation",
        (
            "Any one. Issued by the urban local body or Town Vending "
            "Committee; in census towns and peri-urban areas, a Letter of "
            "Recommendation approved by the Block Development Officer."
        ),
        "mandatory",
    ),
    (
        "Aadhaar card",
        (
            "Identity document. Vendors from Assam and Meghalaya without "
            "Aadhaar may use a Voter Identity Card."
        ),
        "mandatory",
    ),
    (
        "Voter Identity Card",
        (
            "Only for vendors from Assam and Meghalaya who do not have "
            "Aadhaar."
        ),
        "conditional",
    ),
]

EXPECTED_SVANIDHI_STEPS: list[tuple[int, str]] = [
    (
        1,
        "Get a Certificate of Vending, Identity Card or Letter of "
        "Recommendation. In statutory towns the Town Vending Committee or "
        "urban local body issues it; in census towns and peri-urban areas "
        "the Block Development Office issues the Letter of Recommendation.",
    ),
]

EXPECTED_SVANIDHI_SOURCES: list[tuple[str, str, str | None, date]] = [
    (
        "O1",
        "https://pmsvanidhi.mohua.gov.in/Default/ViewFile/"
        "?id=Loan+Operations+Guidelines.pdf&path=MiscFiles",
        "4. Documents/ Information Required",
        date(2026, 12, 11),
    ),
    (
        "O1",
        "https://www.mohua.gov.in/static/uploads/2026/01/"
        "bde957bc3a87fb001c05ddd09484edda.pdf",
        "4. Eligibility Criteria of Beneficiaries; Annexure A",
        date(2026, 12, 11),
    ),
]


EXPECTED_KCC_DOCUMENTS: list[tuple[str, str, str]] = [
    (
        "Land record, tenancy certificate or equivalent certificate",
        (
            "Taken once at the time of a fresh loan application, as per "
            "the bank's credit policy."
        ),
        "mandatory",
    ),
    (
        "Certificate of crop cultivation",
        (
            "For sharecroppers and oral lessees: issued by the local "
            "administration or panchayati raj institution."
        ),
        "conditional",
    ),
    (
        "Affidavit of occupational status",
        (
            "For sharecroppers and oral lessees who have difficulty "
            "getting certification, for loans up to Rs. 50,000. Gives "
            "details of land tilled and crops grown."
        ),
        "conditional",
    ),
]

EXPECTED_KCC_SOURCES: list[tuple[str, str, str | None, date]] = [
    (
        "O1",
        "https://www.rbi.org.in/scripts/FS_Notification.aspx?Id=13522",
        "Paras 29-30; applies to loans sanctioned from 1 January 2027",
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
        VIDYALAXMI_NAME: _ensure_program(db_session, VIDYALAXMI_NAME),
        MUDRA_NAME: _ensure_program(db_session, MUDRA_NAME),
        SVANIDHI_NAME: _ensure_program(db_session, SVANIDHI_NAME),
        KCC_NAME: _ensure_program(db_session, KCC_NAME),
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


def test_seeding_inserts_exactly_forty_seven_documents_and_seventeen_steps(
    db_session: Session,
) -> None:
    program_ids = _add_programs(db_session)
    for program_id in program_ids.values():
        _clear_children(db_session, program_id)

    document_counts = seed.seed_program_documents(db_session)
    step_counts = seed.seed_program_application_steps(db_session)

    assert document_counts == (47, 0)
    assert step_counts == (17, 0)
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


def test_seeding_inserts_exactly_nine_documents_and_three_steps_for_vidyalaxmi(
    db_session: Session,
) -> None:
    program_ids = _add_programs(db_session)
    for program_id in program_ids.values():
        _clear_children(db_session, program_id)

    seed.seed_program_documents(db_session)
    seed.seed_program_application_steps(db_session)

    program_id = program_ids[VIDYALAXMI_NAME]
    assert _documents(db_session, program_id) == (
        EXPECTED_VIDYALAXMI_DOCUMENTS
    )
    assert _steps(db_session, program_id) == EXPECTED_VIDYALAXMI_STEPS


def test_seeding_inserts_exactly_thirteen_documents_and_two_steps_for_mudra(
    db_session: Session,
) -> None:
    program_ids = _add_programs(db_session)
    for program_id in program_ids.values():
        _clear_children(db_session, program_id)

    seed.seed_program_documents(db_session)
    seed.seed_program_application_steps(db_session)

    program_id = program_ids[MUDRA_NAME]
    assert _documents(db_session, program_id) == EXPECTED_MUDRA_DOCUMENTS
    assert _steps(db_session, program_id) == EXPECTED_MUDRA_STEPS


def test_seeding_inserts_exactly_three_documents_and_one_step_for_svanidhi(
    db_session: Session,
) -> None:
    program_ids = _add_programs(db_session)
    for program_id in program_ids.values():
        _clear_children(db_session, program_id)

    seed.seed_program_documents(db_session)
    seed.seed_program_application_steps(db_session)

    program_id = program_ids[SVANIDHI_NAME]
    assert _documents(db_session, program_id) == EXPECTED_SVANIDHI_DOCUMENTS
    assert _steps(db_session, program_id) == EXPECTED_SVANIDHI_STEPS


def test_seeding_inserts_exactly_three_documents_and_no_steps_for_kcc(
    db_session: Session,
) -> None:
    program_ids = _add_programs(db_session)
    for program_id in program_ids.values():
        _clear_children(db_session, program_id)

    seed.seed_program_documents(db_session)
    seed.seed_program_application_steps(db_session)

    program_id = program_ids[KCC_NAME]
    assert _documents(db_session, program_id) == EXPECTED_KCC_DOCUMENTS
    assert _steps(db_session, program_id) == []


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

    assert document_counts == (0, 47)
    assert step_counts == (0, 17)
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


def test_vidyalaxmi_source_seeds_hold_the_guidelines_source() -> None:
    assert _source_rows(VIDYALAXMI_NAME, EXPECTED_VIDYALAXMI_SOURCES) == (
        EXPECTED_VIDYALAXMI_SOURCES
    )


def test_mudra_source_seeds_hold_the_myscheme_source() -> None:
    assert _source_rows(MUDRA_NAME, EXPECTED_MUDRA_SOURCES) == (
        EXPECTED_MUDRA_SOURCES
    )


def test_svanidhi_source_seeds_hold_the_two_guideline_sources() -> None:
    assert _source_rows(SVANIDHI_NAME, EXPECTED_SVANIDHI_SOURCES) == (
        EXPECTED_SVANIDHI_SOURCES
    )


def test_kcc_source_seeds_hold_the_rbi_notification_source() -> None:
    assert _source_rows(KCC_NAME, EXPECTED_KCC_SOURCES) == (
        EXPECTED_KCC_SOURCES
    )
