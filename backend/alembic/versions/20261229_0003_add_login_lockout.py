"""add login lockout

Revision ID: 20261229_0003
Revises: 20261229_0002
"""
from alembic import op
import sqlalchemy as sa

revision = "20261229_0003"
down_revision = "20261229_0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("users", sa.Column("failed_logins", sa.Integer(), server_default="0", nullable=False))
    op.add_column("users", sa.Column("locked_until", sa.DateTime(timezone=True)))


def downgrade() -> None:
    with op.batch_alter_table("users") as batch:
        batch.drop_column("locked_until")
        batch.drop_column("failed_logins")
