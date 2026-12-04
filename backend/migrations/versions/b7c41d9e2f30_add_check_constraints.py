"""add check constraints

Revision ID: b7c41d9e2f30
Revises: 1f3d0efd0caa
Create Date: 2026-12-01

"""
from typing import Sequence, Union

from alembic import op

# revision identifiers, used by Alembic.
revision: str = 'b7c41d9e2f30'
down_revision: Union[str, Sequence[str], None] = '1f3d0efd0caa'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_check_constraint(
        "ck_categories_code",
        "categories",
        "code IN ('education', 'housing', 'business', 'agriculture', "
        "'skills', 'self_employment', 'other')",
    )
    op.create_check_constraint(
        "ck_program_sources_source_level",
        "program_sources",
        "source_level IN ('O1', 'O2', 'B', 'N', 'T')",
    )
    op.create_check_constraint(
        "ck_admin_users_role",
        "admin_users",
        "role IN ('admin')",
    )
    op.create_check_constraint(
        "ck_audit_log_action",
        "audit_log",
        "action IN ('create', 'edit', 'publish', 'archive', 'verify')",
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_constraint("ck_audit_log_action", "audit_log", type_="check")
    op.drop_constraint("ck_admin_users_role", "admin_users", type_="check")
    op.drop_constraint(
        "ck_program_sources_source_level", "program_sources", type_="check"
    )
    op.drop_constraint("ck_categories_code", "categories", type_="check")
