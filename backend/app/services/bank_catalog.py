"""Curated official bank lists and pure helpers for branch lookup.

Only banks listed on an official scheme source belong here. OpenStreetMap tags
are matched against these names and explicit aliases; unknown bank names never
match.
"""

from dataclasses import dataclass
import math
import re

EARTH_RADIUS_KM = 6371.0088

_BANK_TEXT_PATTERN = re.compile(r"[^a-z0-9]+")


@dataclass(frozen=True)
class CuratedBank:
    """One bank on an official scheme list, with pre-normalised aliases."""

    name: str
    aliases: tuple[str, ...]
    education_loan_url: str


@dataclass(frozen=True)
class SchemeBankList:
    """Official bank list and provenance for one scheme."""

    scheme_slug: str
    scheme_name: str
    banks: tuple[CuratedBank, ...]
    source_label: str
    source_url: str


def normalize_bank_text(value: str) -> str:
    """Lowercase, expand ``&`` and keep only ASCII words and numbers."""
    text = value.casefold().replace("&", " and ")
    return " ".join(_BANK_TEXT_PATTERN.sub(" ", text).split())


def _bank(
    name: str,
    education_loan_url: str,
    *aliases: str,
) -> CuratedBank:
    normalized: list[str] = []
    for value in (name, *aliases):
        alias = normalize_bank_text(value)
        if alias and alias not in normalized:
            normalized.append(alias)
    return CuratedBank(
        name=name,
        aliases=tuple(normalized),
        education_loan_url=education_loan_url,
    )


def match_curated_bank(
    value: str,
    scheme: SchemeBankList,
) -> CuratedBank | None:
    """Match a bank name or branch-name prefix against the curated list.

    Matching is word-boundary based: ``SBI Green Park Branch`` matches ``SBI``,
    but ``South Indian Bank`` does not match ``Indian Bank``.
    """
    normalized = normalize_bank_text(value)
    if not normalized:
        return None
    for bank in scheme.banks:
        for alias in bank.aliases:
            if normalized == alias or normalized.startswith(f"{alias} "):
                return bank
    return None


def haversine_km(
    latitude_a: float,
    longitude_a: float,
    latitude_b: float,
    longitude_b: float,
) -> float:
    """Great-circle distance in kilometres between two WGS84 points."""
    phi_a = math.radians(latitude_a)
    phi_b = math.radians(latitude_b)
    delta_phi = math.radians(latitude_b - latitude_a)
    delta_lambda = math.radians(longitude_b - longitude_a)
    haversine = (
        math.sin(delta_phi / 2) ** 2
        + math.cos(phi_a)
        * math.cos(phi_b)
        * math.sin(delta_lambda / 2) ** 2
    )
    haversine = min(1.0, max(0.0, haversine))
    return 2 * EARTH_RADIUS_KM * math.asin(math.sqrt(haversine))


def bank_lookup_disclaimer(scheme_name: str) -> str:
    return (
        "Branches come from OpenStreetMap and may be incomplete or out of date. "
        "Being listed here does not confirm that a branch offers or will accept "
        f"a {scheme_name} application. Confirm with the bank and the official "
        f"{scheme_name} portal before visiting."
    )


# PM-Vidyalaxmi portal home page bank list, captured from the official portal:
# https://web.archive.org/web/20250518032815/https://pmvidyalaxmi.co.in/Index.aspx
_PM_VIDYALAXMI = SchemeBankList(
    scheme_slug="pm-vidyalaxmi",
    scheme_name="PM-Vidyalaxmi",
    banks=(
        _bank(
            "State Bank of India",
            "https://sbi.co.in/web/personal-banking/loans/education-loans",
            "SBI",
            "SBI Bank",
        ),
        _bank(
            "Punjab National Bank",
            "https://www.pnbindia.in/education.html",
            "PNB",
            "PNB Bank",
        ),
        _bank(
            "Bank of Baroda",
            "https://www.bankofbaroda.in/personal-banking/loans/education-loan",
            "BOB",
        ),
        _bank(
            "Canara Bank",
            "https://canarabank.com/iba-model-education-loan-scheme",
        ),
        _bank(
            "Bank of India",
            "https://bankofindia.co.in/education-loan",
            "BOI",
        ),
        _bank(
            "Bank of Maharashtra",
            "https://bankofmaharashtra.in/educational-loans",
            "BOM",
        ),
        _bank(
            "Indian Bank",
            "https://www.indianbank.in/HI/departments/educational-loan-iba/",
        ),
        _bank(
            "Central Bank of India",
            "https://www.centralbankofindia.co.in/en/cent-education-loans",
            "Central Bank",
            "CBI Bank",
        ),
        _bank(
            "Indian Overseas Bank",
            "https://www.iob.in/Educational-Loan-IOB-Vidya-Shrest",
            "IOB",
        ),
        _bank(
            "Union Bank of India",
            "https://www.unionbankofindia.co.in/en/details/special-union-education-loan-schemes-for-premier-institute-abroad-studies",
            "Union Bank",
            "UBI",
        ),
        _bank(
            "UCO Bank",
            "https://ucobank.com/education-loan",
            "UCO",
        ),
        _bank(
            "Punjab & Sind Bank",
            "https://punjabandsindbank.co.in/content/education",
            "Punjab and Sind Bank",
            "Punjab Sind Bank",
            "PSB Bank",
        ),
        _bank(
            "HDFC Bank",
            "https://www.hdfcbank.com/personal/borrow/popular-loans/educational-loan/educational-loan-for-indian-education",
            "HDFC",
        ),
        _bank(
            "ICICI Bank",
            "https://www.icicibank.com/personal-banking/loans/education-loan",
            "ICICI",
        ),
        _bank(
            "Federal Bank",
            "https://www.federalbank.co.in/special-vidya-loan",
            "The Federal Bank",
            "Federal Bank Ltd",
        ),
        _bank(
            "Axis Bank",
            "https://www.axisbank.com/retail/loans/education-loan",
        ),
        _bank(
            "Jammu & Kashmir Bank",
            "https://www.jkbank.com/loans/personal/customerEducationalLoans.php",
            "J&K Bank",
            "Jammu and Kashmir Bank",
            "Jammu Kashmir Bank",
            "JK Bank",
        ),
        _bank(
            "Kerala Gramin Bank",
            "https://keralagbank.com/personal-banking/education-loan",
        ),
    ),
    source_label="PM-Vidyalaxmi portal bank list (Wayback Machine, 18 May 2025)",
    source_url="https://web.archive.org/web/20250518032815/https://pmvidyalaxmi.co.in/Index.aspx",
)

SCHEME_BANK_LISTS: dict[str, SchemeBankList] = {
    _PM_VIDYALAXMI.scheme_slug: _PM_VIDYALAXMI,
}
