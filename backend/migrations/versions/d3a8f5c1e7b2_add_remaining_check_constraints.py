"""add remaining check constraints

Revision ID: d3a8f5c1e7b2
Revises: b7c41d9e2f30
Create Date: 2026-12-02

"""
from typing import Sequence, Union

from alembic import op

# revision identifiers, used by Alembic.
revision: str = 'd3a8f5c1e7b2'
down_revision: Union[str, Sequence[str], None] = 'b7c41d9e2f30'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_check_constraint(
        "ck_programs_govt_level",
        "programs",
        "govt_level IN ('central', 'state')",
    )
    op.create_check_constraint(
        "ck_programs_primary_type",
        "programs",
        "primary_type IN ('loan', 'subsidy', 'grant', 'scholarship', "
        "'guarantee', 'rental', 'recognition', 'other')",
    )
    op.create_check_constraint(
        "ck_programs_operational_status",
        "programs",
        "operational_status IN ('active', 'unclear', 'suspended', "
        "'discontinued')",
    )
    op.create_check_constraint(
        "ck_programs_status",
        "programs",
        "status IN ('draft', 'published', 'archived')",
    )
    op.create_check_constraint(
        "ck_questions_answer_type",
        "questions",
        "answer_type IN ('number', 'text', 'boolean', "
        "'single_choice', 'multi_choice')",
    )
    op.create_check_constraint(
        "ck_eligibility_rules_operator",
        "eligibility_rules",
        "operator IN ('eq', 'neq', 'in', 'not_in', 'gt', 'gte', 'lt', "
        "'lte', 'between', 'is_true', 'is_false')",
    )
    op.create_check_constraint(
        "ck_eligibility_rules_verification_status",
        "eligibility_rules",
        "verification_status IN ('verified', 'unverified')",
    )
    op.create_check_constraint(
        "ck_documents_requirement",
        "documents",
        "requirement IN ('mandatory', 'conditional', 'lender_specific')",
    )
    op.create_check_constraint(
        "ck_application_channels_channel_type",
        "application_channels",
        "channel_type IN ('portal', 'bank', 'agency', 'office', "
        "'list_based', 'project_based', 'lender_based', 'local_body')",
    )
    op.create_check_constraint(
        "ck_application_channels_verification_status",
        "application_channels",
        "verification_status IN ('verified', 'unverified')",
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_constraint(
        "ck_application_channels_verification_status",
        "application_channels",
        type_="check",
    )
    op.drop_constraint(
        "ck_application_channels_channel_type",
        "application_channels",
        type_="check",
    )
    op.drop_constraint("ck_documents_requirement", "documents", type_="check")
    op.drop_constraint(
        "ck_eligibility_rules_verification_status",
        "eligibility_rules",
        type_="check",
    )
    op.drop_constraint(
        "ck_eligibility_rules_operator",
        "eligibility_rules",
        type_="check",
    )
    op.drop_constraint("ck_questions_answer_type", "questions", type_="check")
    op.drop_constraint("ck_programs_status", "programs", type_="check")
    op.drop_constraint(
        "ck_programs_operational_status", "programs", type_="check"
    )
    op.drop_constraint("ck_programs_primary_type", "programs", type_="check")
    op.drop_constraint("ck_programs_govt_level", "programs", type_="check")
