"""Pure-Python rule engine for comparing answers with recorded draft rules.

Nothing here imports web, database or framework code. A missing or unclear
answer is never treated as a match: it becomes ``needs_verification`` and the
program outcome becomes ``unknown``.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Any

# Rule statuses.
STATUS_SATISFIED = "satisfied"
STATUS_NOT_SATISFIED = "not_satisfied"
STATUS_NEEDS_VERIFICATION = "needs_verification"
STATUS_NOT_APPLICABLE = "not_applicable"
STATUS_EXCLUDED = "excluded"
STATUS_CLEAR = "clear"

# Program outcomes.
PROGRAM_MATCHES = "matches"
PROGRAM_DOES_NOT_MATCH = "does_not_match"
PROGRAM_UNKNOWN = "unknown"

PREFER_NOT_TO_SAY = "prefer_not_to_say"

_MISSING = object()


@dataclass(frozen=True)
class RuleSpec:
    """One eligibility rule, already detached from the database."""

    rule_id: int
    question_code: str
    operator: str
    value_json: Any
    description: str
    is_mandatory: bool = True
    is_exclusion: bool = False
    applies_when_json: Any = None
    verification_status: str = "verified"


@dataclass(frozen=True)
class RuleDecision:
    """The result of evaluating one rule against the answers."""

    rule_id: int
    question_code: str
    description: str
    status: str
    is_mandatory: bool
    is_exclusion: bool


@dataclass(frozen=True)
class ProgramDecision:
    """The combined result for one program."""

    status: str
    reason: str
    rules_checked: int
    rule_results: tuple[RuleDecision, ...]
    unanswered_question_codes: tuple[str, ...]


def _is_unanswered(value: object) -> bool:
    return value is _MISSING or value is None or value == PREFER_NOT_TO_SAY


def _json_equal(left: object, right: object) -> bool:
    """Compare JSON values without treating ``True`` and ``1`` as equal."""

    if isinstance(left, bool) or isinstance(right, bool):
        return (
            isinstance(left, bool)
            and isinstance(right, bool)
            and left == right
        )
    if isinstance(left, (int, float)) and isinstance(right, (int, float)):
        return left == right
    if type(left) is not type(right):
        return False
    return left == right


def _as_number(value: object) -> int | float | None:
    """Return a finite number, rejecting booleans, strings and NaN/Infinity."""

    if isinstance(value, bool):
        return None
    if isinstance(value, (int, float)) and math.isfinite(value):
        return value
    return None


def _evaluate_condition(
    operator: str,
    expected: Any,
    answer: object,
) -> bool | None:
    """Return True/False for the condition, or None when it cannot be decided."""

    if operator in {"gt", "gte", "lt", "lte", "between"}:
        actual_number = _as_number(answer)
        if actual_number is None:
            return None
        if operator == "between":
            if not isinstance(expected, list) or len(expected) != 2:
                return None
            low = _as_number(expected[0])
            high = _as_number(expected[1])
            if low is None or high is None:
                return None
            return low <= actual_number <= high
        expected_number = _as_number(expected)
        if expected_number is None:
            return None
        if operator == "gt":
            return actual_number > expected_number
        if operator == "gte":
            return actual_number >= expected_number
        if operator == "lt":
            return actual_number < expected_number
        return actual_number <= expected_number

    if operator == "is_true":
        return answer if isinstance(answer, bool) else None

    if operator == "is_false":
        return (not answer) if isinstance(answer, bool) else None

    if operator in {"eq", "neq"}:
        if expected is None:
            return None
        equal = _json_equal(answer, expected)
        return equal if operator == "eq" else not equal

    if operator in {"in", "not_in"}:
        if not isinstance(expected, list):
            return None
        if isinstance(answer, (list, dict)):
            # A list answer against a scalar ``in`` rule is not decided here.
            return None
        found = any(_json_equal(answer, option) for option in expected)
        return found if operator == "in" else not found

    # Unknown operator: never guess.
    return None


def _is_applicable(applies_when_json: Any, answers: dict[str, Any]) -> bool | None:
    """Return True/False, or None when an applicability gate cannot be read."""

    if applies_when_json is None or applies_when_json == {}:
        return True
    if not isinstance(applies_when_json, dict):
        return None
    for key, expected in applies_when_json.items():
        answer = answers.get(key, _MISSING)
        if _is_unanswered(answer):
            return None
        if isinstance(expected, list):
            if not any(_json_equal(answer, option) for option in expected):
                return False
        elif not _json_equal(answer, expected):
            return False
    return True


def evaluate_rule(rule: RuleSpec, answers: dict[str, Any]) -> RuleDecision:
    """Evaluate one rule. This function never raises on malformed data."""

    applicable = _is_applicable(rule.applies_when_json, answers)
    if applicable is False:
        status = STATUS_NOT_APPLICABLE
    elif applicable is None:
        # An unreadable gate is only blocking for rules that can block or
        # create a match. Optional rules simply do not apply.
        status = (
            STATUS_NEEDS_VERIFICATION
            if (rule.is_mandatory or rule.is_exclusion)
            else STATUS_NOT_APPLICABLE
        )
    elif rule.verification_status != "verified":
        status = STATUS_NEEDS_VERIFICATION
    else:
        answer = answers.get(rule.question_code, _MISSING)
        if _is_unanswered(answer):
            condition: bool | None = None
        else:
            condition = _evaluate_condition(
                rule.operator, rule.value_json, answer
            )
        if condition is None:
            status = STATUS_NEEDS_VERIFICATION
        elif rule.is_exclusion:
            # The condition describes the excluded situation.
            status = STATUS_EXCLUDED if condition else STATUS_CLEAR
        else:
            status = STATUS_SATISFIED if condition else STATUS_NOT_SATISFIED

    return RuleDecision(
        rule_id=rule.rule_id,
        question_code=rule.question_code,
        description=rule.description,
        status=status,
        is_mandatory=rule.is_mandatory,
        is_exclusion=rule.is_exclusion,
    )


def _unique_in_order(values: list[str]) -> tuple[str, ...]:
    seen: set[str] = set()
    ordered: list[str] = []
    for value in values:
        if value not in seen:
            seen.add(value)
            ordered.append(value)
    return tuple(ordered)


_MISSING_ANSWERS_DETAIL = "some answers are missing or unclear."


def _reason(
    status: str,
    rules_checked: int,
    total_rules: int,
    unknown_detail: str = _MISSING_ANSWERS_DETAIL,
) -> str:
    caveat = "Other official conditions are not checked here."
    if total_rules == 0:
        return (
            "No recorded draft rules are available for this program. "
            f"{caveat}"
        )
    if rules_checked == 0:
        noun = "rule" if total_rules == 1 else "rules"
        verb = "applies" if total_rules == 1 else "apply"
        return (
            f"None of the {total_rules} recorded draft {noun} {verb} to "
            f"your answers. {caveat}"
        )
    noun = "rule" if rules_checked == 1 else "rules"
    if status == PROGRAM_MATCHES:
        return (
            f"Checked {rules_checked} recorded draft {noun}. "
            f"All applicable mandatory rules were satisfied. {caveat}"
        )
    if status == PROGRAM_DOES_NOT_MATCH:
        return (
            f"Checked {rules_checked} recorded draft {noun}. "
            f"At least one recorded condition does not match. {caveat}"
        )
    if unknown_detail == _MISSING_ANSWERS_DETAIL:
        return (
            f"Found {rules_checked} applicable recorded draft {noun}, "
            f"but {_MISSING_ANSWERS_DETAIL} {caveat}"
        )
    return (
        f"Checked {rules_checked} recorded draft {noun}. "
        f"{unknown_detail} {caveat}"
    )


def evaluate_program(
    rules: list[RuleSpec], answers: dict[str, Any]
) -> ProgramDecision:
    """Combine rule decisions into one program outcome."""

    decisions = [evaluate_rule(rule, answers) for rule in rules]
    total_rules = len(decisions)
    applicable = [
        decision
        for decision in decisions
        if decision.status != STATUS_NOT_APPLICABLE
    ]
    rules_checked = len(applicable)
    unanswered = _unique_in_order(
        [
            decision.question_code
            for decision in decisions
            if decision.status == STATUS_NEEDS_VERIFICATION
        ]
    )

    unknown_detail = _MISSING_ANSWERS_DETAIL
    if not applicable:
        status = PROGRAM_UNKNOWN
        unknown_detail = "None of the recorded conditions apply to your answers."
    elif any(
        decision.status == STATUS_EXCLUDED for decision in applicable
    ):
        status = PROGRAM_DOES_NOT_MATCH
    elif any(
        decision.is_mandatory
        and not decision.is_exclusion
        and decision.status == STATUS_NOT_SATISFIED
        for decision in applicable
    ):
        status = PROGRAM_DOES_NOT_MATCH
    elif any(
        (decision.is_mandatory or decision.is_exclusion)
        and decision.status == STATUS_NEEDS_VERIFICATION
        for decision in applicable
    ):
        status = PROGRAM_UNKNOWN
    elif any(
        decision.is_mandatory
        and not decision.is_exclusion
        and decision.status == STATUS_SATISFIED
        for decision in applicable
    ):
        status = PROGRAM_MATCHES
    else:
        # Only optional rules were present, so they cannot create a match.
        status = PROGRAM_UNKNOWN
        unknown_detail = (
            "No mandatory recorded condition applies to your answers."
        )

    return ProgramDecision(
        status=status,
        reason=_reason(status, rules_checked, total_rules, unknown_detail),
        rules_checked=rules_checked,
        rule_results=tuple(decisions),
        unanswered_question_codes=unanswered,
    )
