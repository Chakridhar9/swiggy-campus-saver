"""create budgets and expenses tables

Revision ID: 0003_budgets_expenses
Revises: 0002_profile_prefs
Create Date: 2026-12-22 12:22:00

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = "0003_budgets_expenses"
down_revision: Union[str, Sequence[str], None] = "0002_profile_prefs"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "budgets",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column(
            "monthly_limit", sa.Numeric(precision=10, scale=2), nullable=False
        ),
        sa.Column(
            "daily_limit", sa.Numeric(precision=10, scale=2), nullable=True
        ),
        sa.Column(
            "weekly_limit", sa.Numeric(precision=10, scale=2), nullable=True
        ),
        sa.Column(
            "currency",
            sa.String(length=10),
            server_default=sa.text("'INR'"),
            nullable=False,
        ),
        sa.Column("start_date", sa.Date(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "monthly_limit > 0", name="ck_budgets_positive_monthly_limit"
        ),
        sa.CheckConstraint(
            "daily_limit IS NULL OR daily_limit > 0",
            name="ck_budgets_positive_daily_limit",
        ),
        sa.CheckConstraint(
            "weekly_limit IS NULL OR weekly_limit > 0",
            name="ck_budgets_positive_weekly_limit",
        ),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id"),
    )
    op.create_index(op.f("ix_budgets_user_id"), "budgets", ["user_id"], unique=True)

    op.create_table(
        "expenses",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("amount", sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column("category", sa.String(length=50), nullable=False),
        sa.Column("description", sa.String(length=500), nullable=True),
        sa.Column("merchant_name", sa.String(length=160), nullable=True),
        sa.Column("expense_date", sa.Date(), nullable=False),
        sa.Column("payment_method", sa.String(length=50), nullable=True),
        sa.Column(
            "source",
            sa.String(length=32),
            server_default=sa.text("'MANUAL'"),
            nullable=False,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint("amount > 0", name="ck_expenses_positive_amount"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_expenses_category"), "expenses", ["category"], unique=False
    )
    op.create_index(
        op.f("ix_expenses_expense_date"),
        "expenses",
        ["expense_date"],
        unique=False,
    )
    op.create_index(
        op.f("ix_expenses_user_id"), "expenses", ["user_id"], unique=False
    )
    op.create_index(
        "ix_expenses_user_date",
        "expenses",
        ["user_id", "expense_date"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index("ix_expenses_user_date", table_name="expenses")
    op.drop_index(op.f("ix_expenses_user_id"), table_name="expenses")
    op.drop_index(op.f("ix_expenses_expense_date"), table_name="expenses")
    op.drop_index(op.f("ix_expenses_category"), table_name="expenses")
    op.drop_table("expenses")
    op.drop_index(op.f("ix_budgets_user_id"), table_name="budgets")
    op.drop_table("budgets")
