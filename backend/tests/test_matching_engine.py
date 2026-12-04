"""Unit tests for the pure-Python matching engine.

No database, web or framework code is involved here.
"""

import pytest

from app.matching.engine import (
    PROGRAM_DOES_NOT_MATCH,
    PROGRAM_MATCHES,
    PROGRAM_UNKNOWN,
    STATUS_CLEAR,
    STATUS_EXCLUDED,
    STATUS_NEEDS_VERIFICATION,
    STATUS_NOT_APPLICABLE,
    STATUS_NOT_SATISFIED,
    STATUS_SATISFIED,
    RuleSpec,
    evaluate_program,
    evaluate_rule,
)


def _rule(**overrides) -> RuleSpec:
    defaults: dict = {
        "rule_id": 1,
        "question_code": "q",
        "operator": "eq",
        "value_json": True,
        "description": "Recorded condition.",
    }
    defaults.update(overrides)
    return RuleSpec(**defaults)


def _status(rule: RuleSpec, answers: dict) -> str:
    return evaluate_rule(rule, answers).status


def test_missing_answer_needs_verification() -> None:
    assert _status(_rule(), {}) == STATUS_NEEDS_VERIFICATION


def test_none_answer_needs_verification() -> None:
    assert _status(_rule(), {"q": None}) == STATUS_NEEDS_VERIFICATION


def test_prefer_not_to_say_is_unanswered() -> None:
    rule = _rule(question_code="social_category", operator="in", value_json=["sc"])
    assert (
        _status(rule, {"social_category": "prefer_not_to_say"})
        == STATUS_NEEDS_VERIFICATION
    )


def test_eq_and_neq() -> None:
    assert _status(_rule(operator="eq", value_json=True), {"q": True}) == (
        STATUS_SATISFIED
    )
    assert _status(_rule(operator="eq", value_json=True), {"q": False}) == (
        STATUS_NOT_SATISFIED
    )
    assert _status(_rule(operator="neq", value_json=True), {"q": False}) == (
        STATUS_SATISFIED
    )
    assert _status(_rule(operator="neq", value_json=True), {"q": True}) == (
        STATUS_NOT_SATISFIED
    )


def test_false_is_a_valid_answer() -> None:
    assert _status(_rule(operator="eq", value_json=False), {"q": False}) == (
        STATUS_SATISFIED
    )


def test_in_and_not_in() -> None:
    rule = _rule(operator="in", value_json=["a", "b"])
    assert _status(rule, {"q": "a"}) == STATUS_SATISFIED
    assert _status(rule, {"q": "c"}) == STATUS_NOT_SATISFIED
    rule = _rule(operator="not_in", value_json=["a", "b"])
    assert _status(rule, {"q": "c"}) == STATUS_SATISFIED
    assert _status(rule, {"q": "a"}) == STATUS_NOT_SATISFIED


def test_in_requires_list_value() -> None:
    assert (
        _status(_rule(operator="in", value_json="a"), {"q": "a"})
        == STATUS_NEEDS_VERIFICATION
    )


def test_in_on_list_answer_needs_verification() -> None:
    rule = _rule(operator="in", value_json=["a", "b"])
    assert (
        _status(rule, {"q": ["a", "b"]}) == STATUS_NEEDS_VERIFICATION
    )


@pytest.mark.parametrize(
    ("operator", "expected", "answer", "status"),
    [
        ("gt", 10, 11, STATUS_SATISFIED),
        ("gt", 10, 10, STATUS_NOT_SATISFIED),
        ("gte", 10, 10, STATUS_SATISFIED),
        ("gte", 10, 9, STATUS_NOT_SATISFIED),
        ("lt", 10, 9, STATUS_SATISFIED),
        ("lt", 10, 10, STATUS_NOT_SATISFIED),
        ("lte", 10, 10, STATUS_SATISFIED),
        ("lte", 10, 11, STATUS_NOT_SATISFIED),
    ],
)
def test_numeric_comparisons(operator, expected, answer, status) -> None:
    assert _status(_rule(operator=operator, value_json=expected), {"q": answer}) == (
        status
    )


def test_between_is_inclusive() -> None:
    rule = _rule(operator="between", value_json=[1, 5])
    assert _status(rule, {"q": 1}) == STATUS_SATISFIED
    assert _status(rule, {"q": 5}) == STATUS_SATISFIED
    assert _status(rule, {"q": 6}) == STATUS_NOT_SATISFIED


def test_malformed_between_needs_verification() -> None:
    rule = _rule(operator="between", value_json=[1])
    assert _status(rule, {"q": 2}) == STATUS_NEEDS_VERIFICATION


def test_bool_is_rejected_for_numeric_comparison() -> None:
    rule = _rule(operator="gte", value_json=1)
    assert _status(rule, {"q": True}) == STATUS_NEEDS_VERIFICATION


def test_is_true_and_is_false() -> None:
    assert _status(_rule(operator="is_true"), {"q": True}) == STATUS_SATISFIED
    assert _status(_rule(operator="is_true"), {"q": False}) == (
        STATUS_NOT_SATISFIED
    )
    assert _status(_rule(operator="is_false"), {"q": False}) == (
        STATUS_SATISFIED
    )
    assert _status(_rule(operator="is_false"), {"q": True}) == (
        STATUS_NOT_SATISFIED
    )
    assert _status(_rule(operator="is_true"), {"q": "yes"}) == (
        STATUS_NEEDS_VERIFICATION
    )


def test_unknown_operator_needs_verification() -> None:
    rule = _rule(operator="approximately", value_json=1)
    assert _status(rule, {"q": 1}) == STATUS_NEEDS_VERIFICATION


def test_eq_with_null_value_needs_verification() -> None:
    rule = _rule(operator="eq", value_json=None)
    assert _status(rule, {"q": "anything"}) == STATUS_NEEDS_VERIFICATION


def test_applies_when_null_applies() -> None:
    rule = _rule(applies_when_json=None)
    assert _status(rule, {"q": True}) == STATUS_SATISFIED


def test_applies_when_empty_dict_applies() -> None:
    rule = _rule(applies_when_json={})
    assert _status(rule, {"q": True}) == STATUS_SATISFIED


def test_applies_when_mismatch_is_not_applicable() -> None:
    rule = _rule(applies_when_json={"gate": "yes"})
    assert _status(rule, {"q": True, "gate": "no"}) == STATUS_NOT_APPLICABLE


def test_applies_when_list_match() -> None:
    rule = _rule(applies_when_json={"gate": ["yes", "maybe"]})
    assert _status(rule, {"q": True, "gate": "maybe"}) == STATUS_SATISFIED


def test_missing_gate_needs_verification() -> None:
    rule = _rule(applies_when_json={"gate": "yes"})
    assert _status(rule, {"q": True}) == STATUS_NEEDS_VERIFICATION


def test_optional_rule_with_missing_gate_is_not_applicable() -> None:
    rule = _rule(applies_when_json={"gate": "yes"}, is_mandatory=False)
    assert _status(rule, {"q": True}) == STATUS_NOT_APPLICABLE


def test_exclusion_true_excluded_false_clear() -> None:
    rule = _rule(
        operator="in",
        value_json=["yes"],
        is_exclusion=True,
    )
    assert _status(rule, {"q": "yes"}) == STATUS_EXCLUDED
    assert _status(rule, {"q": "no"}) == STATUS_CLEAR


def test_exclusion_missing_needs_verification() -> None:
    rule = _rule(operator="in", value_json=["yes"], is_exclusion=True)
    assert _status(rule, {}) == STATUS_NEEDS_VERIFICATION


def test_unverified_rule_needs_verification() -> None:
    rule = _rule(verification_status="unverified")
    assert _status(rule, {"q": True}) == STATUS_NEEDS_VERIFICATION


def test_program_with_no_rules_is_unknown() -> None:
    decision = evaluate_program([], {"q": True})
    assert decision.status == PROGRAM_UNKNOWN
    assert decision.rules_checked == 0
    assert decision.rule_results == ()
    assert "No recorded draft rules" in decision.reason


def test_program_mandatory_satisfied_matches() -> None:
    decision = evaluate_program([_rule()], {"q": True})
    assert decision.status == PROGRAM_MATCHES
    assert decision.rules_checked == 1
    assert "Checked 1 recorded draft rule." in decision.reason
    assert "Other official conditions are not checked here." in decision.reason


def test_program_mandatory_not_satisfied_does_not_match() -> None:
    decision = evaluate_program([_rule()], {"q": False})
    assert decision.status == PROGRAM_DOES_NOT_MATCH


def test_program_exclusion_satisfied_does_not_match() -> None:
    exclusion = _rule(
        rule_id=2,
        question_code="owns",
        operator="in",
        value_json=["yes"],
        is_exclusion=True,
    )
    decision = evaluate_program([_rule(), exclusion], {"q": True, "owns": "yes"})
    assert decision.status == PROGRAM_DOES_NOT_MATCH
    assert decision.rule_results[1].status == STATUS_EXCLUDED


def test_program_exclusion_missing_is_unknown() -> None:
    exclusion = _rule(
        rule_id=2,
        question_code="owns",
        operator="in",
        value_json=["yes"],
        is_exclusion=True,
    )
    decision = evaluate_program([_rule(), exclusion], {"q": True})
    assert decision.status == PROGRAM_UNKNOWN
    assert "owns" in decision.unanswered_question_codes


def test_optional_needs_verification_does_not_block_match() -> None:
    mandatory = _rule()
    optional = _rule(
        rule_id=2,
        question_code="age",
        operator="gte",
        value_json=18,
        is_mandatory=False,
    )
    decision = evaluate_program([mandatory, optional], {"q": True})
    assert decision.status == PROGRAM_MATCHES
    assert decision.rule_results[1].status == STATUS_NEEDS_VERIFICATION


def test_only_optional_rules_is_unknown() -> None:
    optional = _rule(is_mandatory=False)
    decision = evaluate_program([optional], {"q": True})
    assert decision.status == PROGRAM_UNKNOWN


def test_all_rules_not_applicable_is_unknown() -> None:
    rule = _rule(applies_when_json={"gate": "yes"})
    decision = evaluate_program([rule], {"q": True, "gate": "no"})
    assert decision.status == PROGRAM_UNKNOWN
    assert decision.rules_checked == 0
    assert "None of the 1 recorded draft rule applies" in decision.reason


def test_rules_checked_excludes_not_applicable_rules() -> None:
    mandatory = _rule(rule_id=1)
    gated = _rule(
        rule_id=2,
        question_code="b",
        applies_when_json={"gate": "yes"},
    )
    decision = evaluate_program(
        [mandatory, gated], {"q": True, "gate": "no"}
    )
    assert decision.status == PROGRAM_MATCHES
    assert decision.rules_checked == 1
    assert len(decision.rule_results) == 2
    assert decision.rule_results[1].status == STATUS_NOT_APPLICABLE


def test_rules_checked_excludes_optional_gated_rule() -> None:
    mandatory = _rule(rule_id=1)
    optional = _rule(
        rule_id=2,
        question_code="b",
        applies_when_json={"gate": "yes"},
        is_mandatory=False,
    )
    decision = evaluate_program(
        [mandatory, optional], {"q": True, "gate": "no"}
    )
    assert decision.status == PROGRAM_MATCHES
    assert decision.rules_checked == 1


def test_rules_checked_counts_every_applicable_rule() -> None:
    rules = [
        _rule(rule_id=1),
        _rule(rule_id=2, question_code="b"),
        _rule(rule_id=3, question_code="c", is_mandatory=False),
    ]
    decision = evaluate_program(rules, {"q": True, "b": True})
    assert decision.rules_checked == 3
    assert len(decision.rule_results) == 3


def test_unanswered_codes_are_unique_and_ordered() -> None:
    rules = [
        _rule(rule_id=1, question_code="a", operator="gte", value_json=1),
        _rule(rule_id=2, question_code="a", operator="lte", value_json=5),
        _rule(rule_id=3, question_code="b", operator="gte", value_json=1),
    ]
    decision = evaluate_program(rules, {})
    assert decision.unanswered_question_codes == ("a", "b")
