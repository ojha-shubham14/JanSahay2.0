from datetime import date, datetime
from typing import TypeAlias

from pydantic import BaseModel, ConfigDict

from app.schemas.category_group import CategoryGroupRef, CategoryRef

JsonValue: TypeAlias = dict | list | int | float | str | bool | None


class BenefitVariantOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    label: str
    conditions_json: dict | None
    amount_text: str | None


class ProgramSourceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    source_level: str
    title: str
    url: str
    section: str | None
    date_accessed: date


class EligibilityRuleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    question_id: int
    operator: str
    value_json: JsonValue
    is_mandatory: bool
    is_exclusion: bool
    applies_when_json: JsonValue
    description: str
    source_section: str | None
    verification_status: str


class ProgramListItem(BaseModel):
    """Lighter shape for lists: no variants, sources or rules."""

    id: int
    name: str
    abbreviation: str | None
    category: CategoryRef
    group: CategoryGroupRef | None
    govt_level: str
    state_code: str | None
    primary_type: str
    status: str
    operational_status: str
    summary: str | None
    amount_min: float | None
    amount_max: float | None
    last_verified_on: date | None


class ProgramDetail(ProgramListItem):
    """Full shape for one program."""

    purpose: str | None
    benefit_text: str | None
    interest_text: str | None
    tenure_text: str | None
    implementing_authority: str | None
    application_window_text: str | None
    scheme_version: str | None
    created_at: datetime
    updated_at: datetime
    benefit_variants: list[BenefitVariantOut]
    sources: list[ProgramSourceOut]
    eligibility_rules: list[EligibilityRuleOut]


class ProgramListResponse(BaseModel):
    items: list[ProgramListItem]
    total: int
    limit: int
    offset: int
