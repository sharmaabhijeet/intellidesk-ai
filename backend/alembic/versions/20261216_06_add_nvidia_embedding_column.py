"""Add native 2048-dimensional NVIDIA embedding storage.

Revision ID: 20261216_06
Revises: 20261213_05
"""
from alembic import op
import sqlalchemy as sa
from pgvector.sqlalchemy import Vector

revision = "20261216_06"
down_revision = "20261213_05"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "document_chunks",
        sa.Column("embedding_nvidia", Vector(2048), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("document_chunks", "embedding_nvidia")
