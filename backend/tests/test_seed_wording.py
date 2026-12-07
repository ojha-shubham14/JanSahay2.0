"""Wording checks for seed text that reaches the user interface."""

import re

from sqlalchemy.orm import Session

from app.models.benefit_variant import BenefitVariant
from app.models.category import Category
from app.models.eligibility_rule import EligibilityRule
from app.models.program import Program
from app.models.question import Question
from scripts.seed import (
    BENEFIT_VARIANT_SEEDS,
    CATEGORY_QUESTION_SEEDS,
    ELIGIBILITY_RULE_SEEDS,
    PROGRAM_CATEGORY_CODES,
    PROGRAM_SEEDS,
    PROGRAM_SOURCE_SEEDS,
    QUALITY_INSTITUTION_LABEL,
    QUALITY_INSTITUTION_RULE_DESCRIPTION,
    QUESTION_SEEDS,
    SVANIDHI_BENEFIT_TEXT,
    VIDYALAXMI_LOAN_AMOUNT_TEXT,
    update_user_visible_wording,
)

FORBIDDEN_WORD = "eligible"

# The one allowed exception. It is a source locator and may be the exact
# heading of the official portal section; it points at where a fact came
# from instead of describing the program in our own words.
ALLOWED_SOURCE_SECTION = "Scheme Key Details, Eligible Institute/College"

OLD_LABEL = (
    "Have you got admission to a course at an institution on the "
    "PM-Vidyalaxmi list of eligible quality higher education institutions?"
)
OLD_SVANIDHI_BENEFIT = (
    "Collateral-free working capital loans with credit guarantee "
    "support; digital cashback up to Rs 1,600; UPI-linked RuPay "
    "Credit Card up to Rs 30,000 for eligible vendors."
)
OLD_VIDYALAXMI_AMOUNT = (
    "Collateral-free and guarantor-free education loan for "
    "students admitted to eligible quality higher education "
    "institutions. Loans up to Rs 7.5 lakh get a 75% government "
    "credit guarantee."
)
OLD_RULE_DESCRIPTION = (
    "You must have admission to an eligible quality higher "
    "education institution on the PM-Vidyalaxmi list in India."
)


def _visible_seed_texts() -> list[tuple[str, str]]:
    """Every seed string the UI renders, with a label for failure messages."""
    texts: list[tuple[str, str]] = []

    for field_key, _answer_type, label, why_we_ask, _order in QUESTION_SEEDS:
        texts.append((f"question {field_key} label", label))
        texts.append((f"question {field_key} why_we_ask", why_we_ask))

    for (
        field_key,
        _answer_type,
        label,
        why_we_ask,
        _order,
        _category,
    ) in CATEGORY_QUESTION_SEEDS:
        texts.append((f"question {field_key} label", label))
        texts.append((f"question {field_key} why_we_ask", why_we_ask))

    for program in PROGRAM_SEEDS:
        name = str(program["name"])
        for field in ("purpose", "summary", "benefit_text"):
            value = program.get(field)
            if isinstance(value, str):
                texts.append((f"program {name} {field}", value))

    for name, variants in BENEFIT_VARIANT_SEEDS.items():
        for variant in variants:
            value = variant.get("amount_text")
            if isinstance(value, str):
                texts.append((f"variant {name} amount_text", value))

    for name, sources in PROGRAM_SOURCE_SEEDS.items():
        for source in sources:
            for field in ("title", "section"):
                value = source.get(field)
                if isinstance(value, str):
                    texts.append((f"source {name} {field}", value))

    for name, rules in ELIGIBILITY_RULE_SEEDS.items():
        for rule in rules:
            value = rule.get("description")
            if isinstance(value, str):
                texts.append((f"rule {name} description", value))

    return texts


def test_user_visible_seed_text_avoids_forbidden_word() -> None:
    offenders: list[str] = []
    for where, text in _visible_seed_texts():
        if where.endswith(" section") and text == ALLOWED_SOURCE_SECTION:
            continue
        if FORBIDDEN_WORD in text.lower():
            offenders.append(f"{where}: {text}")
    assert offenders == []


def test_update_user_visible_wording_is_idempotent(db_session: Session) -> None:
    category = Category(code="education", name="Education", display_order=1)
    db_session.add(category)
    db_session.flush()

    question = Question(
        category_id=category.id,
        field_key="admitted_to_quality_institution",
        label=OLD_LABEL,
        answer_type="single_choice",
        display_order=9,
    )
    svanidhi = Program(
        category_id=category.id,
        name="PM SVANidhi",
        govt_level="central",
        primary_type="loan",
        benefit_text=OLD_SVANIDHI_BENEFIT,
    )
    vidyalaxmi = Program(
        category_id=category.id,
        name="PM-Vidyalaxmi",
        govt_level="central",
        primary_type="loan",
    )
    db_session.add_all([question, svanidhi, vidyalaxmi])
    db_session.flush()

    variant = BenefitVariant(
        program_id=vidyalaxmi.id,
        label="Education loan",
        amount_text=OLD_VIDYALAXMI_AMOUNT,
    )
    rule = EligibilityRule(
        program_id=vidyalaxmi.id,
        question_id=question.id,
        operator="in",
        value_json=["yes"],
        description=OLD_RULE_DESCRIPTION,
    )
    db_session.add_all([variant, rule])
    db_session.flush()

    assert update_user_visible_wording(db_session) == 4
    assert question.label == QUALITY_INSTITUTION_LABEL
    assert svanidhi.benefit_text == SVANIDHI_BENEFIT_TEXT
    assert variant.amount_text == VIDYALAXMI_LOAN_AMOUNT_TEXT
    assert rule.description == QUALITY_INSTITUTION_RULE_DESCRIPTION

    assert update_user_visible_wording(db_session) == 0
    assert question.label == QUALITY_INSTITUTION_LABEL
    assert svanidhi.benefit_text == SVANIDHI_BENEFIT_TEXT
    assert variant.amount_text == VIDYALAXMI_LOAN_AMOUNT_TEXT
    assert rule.description == QUALITY_INSTITUTION_RULE_DESCRIPTION


NEW_PROGRAM_NAMES: tuple[str, str, str] = (
    "Central Sector Scheme of Scholarship for College and University Students",
    "Top Class Education Scheme for SC Students",
    (
        "PM YASASVI Central Sector Scheme of Top Class Education in "
        "College for OBC, EBC and DNT Students"
    ),
)

FORBIDDEN_WORDS: tuple[str, ...] = (
    "eligible",
    "verified",
    "approved",
    "apply",
    "applications open",
    "deadline",
)

DATE_PATTERN = re.compile(
    r"\b(?:19|20)\d{2}\b|\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b"
)

EXPECTED_NEW_RULES: dict[str, list[tuple[str, str, object]]] = {
    NEW_PROGRAM_NAMES[0]: [("annual_family_income", "lte", 450000)],
    NEW_PROGRAM_NAMES[1]: [
        ("social_category", "in", ["sc"]),
        ("annual_family_income", "lte", 800000),
    ],
    NEW_PROGRAM_NAMES[2]: [("annual_family_income", "lte", 250000)],
}


def _program_seed(name: str) -> dict[str, object]:
    for program in PROGRAM_SEEDS:
        if program["name"] == name:
            return program
    raise AssertionError(f"program seed not found: {name}")


def _forbidden_hits(text: str) -> list[str]:
    lowered = text.lower()
    return [word for word in FORBIDDEN_WORDS if word in lowered]


def test_all_visible_seed_text_avoids_forbidden_words() -> None:
    offenders: list[str] = []
    for where, text in _visible_seed_texts():
        if where.endswith(" section") and text == ALLOWED_SOURCE_SECTION:
            continue
        for word in _forbidden_hits(text):
            offenders.append(f"{where}: {text!r} contains {word!r}")

    for program in PROGRAM_SEEDS:
        name = str(program["name"])
        for label, value in (
            ("program name", name),
            ("program abbreviation", program.get("abbreviation")),
        ):
            if isinstance(value, str):
                for word in _forbidden_hits(value):
                    offenders.append(f"{label}: {value!r} contains {word!r}")

    assert offenders == []


def test_new_education_summaries_note_unchecked_conditions() -> None:
    for name in NEW_PROGRAM_NAMES:
        summary = _program_seed(name).get("summary")
        assert isinstance(summary, str), f"{name} needs a summary"
        assert "not checked" in summary.lower(), (
            f"{name} summary must say that other conditions are not checked"
        )


def test_new_education_ui_text_has_no_dates() -> None:
    offenders: list[str] = []
    for name in NEW_PROGRAM_NAMES:
        program = _program_seed(name)
        for field in ("purpose", "summary", "benefit_text"):
            value = program.get(field)
            if isinstance(value, str) and DATE_PATTERN.search(value):
                offenders.append(f"program {name} {field}: {value!r}")

        for source in PROGRAM_SOURCE_SEEDS.get(name, []):
            for field in ("title", "section"):
                value = source.get(field)
                if isinstance(value, str) and DATE_PATTERN.search(value):
                    offenders.append(f"source {name} {field}: {value!r}")

        for rule in ELIGIBILITY_RULE_SEEDS.get(name, []):
            value = rule.get("description")
            if isinstance(value, str) and DATE_PATTERN.search(value):
                offenders.append(f"rule {name} description: {value!r}")

        for variant in BENEFIT_VARIANT_SEEDS.get(name, []):
            value = variant.get("amount_text")
            if isinstance(value, str) and DATE_PATTERN.search(value):
                offenders.append(f"variant {name} amount_text: {value!r}")

    assert offenders == []


def test_new_education_programs_are_draft_and_amountless() -> None:
    for name in NEW_PROGRAM_NAMES:
        program = _program_seed(name)
        assert program["status"] == "draft"
        assert program["last_verified_on"] is None
        assert program["amount_min"] is None
        assert program["amount_max"] is None
        assert program["primary_type"] == "scholarship"
        assert PROGRAM_CATEGORY_CODES[name] == "education"

    assert _program_seed(NEW_PROGRAM_NAMES[0])["operational_status"] == "active"
    assert _program_seed(NEW_PROGRAM_NAMES[1])["operational_status"] == "active"
    assert _program_seed(NEW_PROGRAM_NAMES[2])["operational_status"] == "unclear"

    for name, expected in EXPECTED_NEW_RULES.items():
        actual = [
            (rule["question_key"], rule["operator"], rule["value_json"])
            for rule in ELIGIBILITY_RULE_SEEDS[name]
        ]
        assert actual == expected, name


def test_eligibility_rule_verification_status_is_unchanged() -> None:
    """The engine blocks any rule not marked "verified" (engine.py:188)."""

    for name, rules in ELIGIBILITY_RULE_SEEDS.items():
        for rule in rules:
            assert "verification_status" not in rule, name
            assert rule.get("verification_status", "verified") == "verified"

