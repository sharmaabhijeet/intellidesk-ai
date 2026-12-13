"""Merge the identity and document migration branches.

Revision ID: 20261213_04
Revises: 20261213_03, 915314cdd1a7
"""
from alembic import op

revision = "20261213_04"
down_revision = ("20261213_03", "915314cdd1a7")
branch_labels = None
depends_on = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
