"""add category groups

Revision ID: e7c2b9a4d1f3
Revises: d3a8f5c1e7b2
Create Date: 2026-12-04

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = 'e7c2b9a4d1f3'
down_revision: Union[str, Sequence[str], None] = 'd3a8f5c1e7b2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add category groups and link categories to them."""
    op.create_table(
        'category_groups',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('code', sa.String(length=40), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column(
            'display_order',
            sa.Integer(),
            server_default=sa.text('0'),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('code'),
    )
    op.add_column(
        'categories',
        sa.Column('category_group_id', sa.Integer(), nullable=True),
    )
    op.create_foreign_key(
        'fk_categories_category_group_id',
        'categories',
        'category_groups',
        ['category_group_id'],
        ['id'],
        ondelete='SET NULL',
    )
    op.create_index(
        'ix_categories_category_group_id',
        'categories',
        ['category_group_id'],
        unique=False,
    )

    # Reference data. Safe if categories are absent (fresh DB) and idempotent
    # because code is unique.
    op.execute(
        "INSERT INTO category_groups (code, name, display_order) VALUES "
        "('student', 'STUDENT', 1), "
        "('business', 'BUSINESS', 2), "
        "('agri', 'AGRI', 3) "
        "ON CONFLICT (code) DO NOTHING"
    )
    for category_code, group_code in (
        ('education', 'student'),
        ('business', 'business'),
        ('agriculture', 'agri'),
    ):
        op.execute(
            "UPDATE categories "
            "SET category_group_id = ("
            "SELECT id FROM category_groups WHERE code = '"
            + group_code
            + "'"
            ") "
            "WHERE code = '"
            + category_code
            + "' AND category_group_id IS NULL"
        )


def downgrade() -> None:
    """Remove category groups and the category link."""
    op.drop_index(
        'ix_categories_category_group_id',
        table_name='categories',
    )
    op.drop_constraint(
        'fk_categories_category_group_id',
        'categories',
        type_='foreignkey',
    )
    op.drop_column('categories', 'category_group_id')
    op.drop_table('category_groups')
