"""Add chunk index to persisted message sources.

Revision ID: 20261216_08
Revises: 20261216_07
"""
from alembic import op
import sqlalchemy as sa

revision = "20261216_08"
down_revision = "20261216_07"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "message_sources",
        sa.Column("chunk_index", sa.Integer(), nullable=False, server_default="0"),
    )


def downgrade() -> None:
    op.drop_column("message_sources", "chunk_index")
