"""Ensure ai_documents.total_tokens_used exists on databases migrated prior to its inclusion in 0004.

Revision ID: 0008_ai_documents_total_tokens_used
Revises: 0007_ml_forecasting_restructure
Create Date: 2026-12-04 13:20:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0008_ai_documents_total_tokens_used"
down_revision: Union[str, Sequence[str], None] = "0007_ml_forecasting_restructure"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _col_names(insp, table_name: str) -> set[str]:
    if not insp.has_table(table_name):
        return set()
    return {c["name"] for c in insp.get_columns(table_name)}


def upgrade() -> None:
    bind = op.get_bind()
    insp = sa.inspect(bind)
    cols = _col_names(insp, "ai_documents")
    if cols and "total_tokens_used" not in cols:
        op.add_column(
            "ai_documents",
            sa.Column("total_tokens_used", sa.Integer(), nullable=False, server_default="0"),
        )


def downgrade() -> None:
    bind = op.get_bind()
    insp = sa.inspect(bind)
    cols = _col_names(insp, "ai_documents")
    if "total_tokens_used" not in cols:
        return
    if bind.dialect.name == "sqlite":
        bind.execute(sa.text("DROP TABLE IF EXISTS _alembic_tmp_ai_documents"))
        with op.batch_alter_table("ai_documents") as batch_op:
            batch_op.drop_column("total_tokens_used")
    else:
        op.drop_column("ai_documents", "total_tokens_used")
