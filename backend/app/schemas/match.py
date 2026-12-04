"""Request and response shapes for the matching endpoint."""

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict

from app.schemas.category_group import CategoryRef


class MatchRequest(BaseModel):
    """Answers keyed by question code (``field_key``)."""

    model_config = ConfigDict(extra="forbid")

    answers: dict[str, Any]


class RuleResultOut(BaseModel):
    """One recorded draft rule and how the answers compared with it."""

    rule_id: int
    question_code: str
    description: str
    status: str
    is_mandatory: bool
    is_exclusion: bool


class MatchResultOut(BaseModel):
    """One program's comparison result."""

    program_id: int
    program_name: str
    program_status: str
    outcome: Literal["matches", "does_not_match", "unknown"]
    outcome_label: str
    category: CategoryRef
    reason: str
    rules_checked: int
    rule_results: list[RuleResultOut]
    unanswered_question_codes: list[str]


class MatchResponse(BaseModel):
    """All program results for one request."""

    disclaimer: str
    results: list[MatchResultOut]
