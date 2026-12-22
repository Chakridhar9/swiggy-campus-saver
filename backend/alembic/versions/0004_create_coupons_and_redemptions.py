"""create coupons and coupon_redemptions tables

Revision ID: 0004_coupons_redemptions
Revises: 0003_budgets_expenses
Create Date: 2026-12-22 20:00:00

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = "0004_coupons_redemptions"
down_revision: Union[str, Sequence[str], None] = "0003_budgets_expenses"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "coupons",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("code", sa.String(length=50), nullable=False),
        sa.Column("title", sa.String(length=160), nullable=False),
        sa.Column("description", sa.String(length=500), nullable=True),
        sa.Column("discount_type", sa.String(length=20), nullable=False),
        sa.Column(
            "discount_value", sa.Numeric(precision=10, scale=2), nullable=False
        ),
        sa.Column(
            "max_discount_amount", sa.Numeric(precision=10, scale=2), nullable=True
        ),
        sa.Column(
            "min_order_amount",
            sa.Numeric(precision=10, scale=2),
            server_default=sa.text("0.00"),
            nullable=False,
        ),
        sa.Column("start_date", sa.DateTime(timezone=True), nullable=False),
        sa.Column("expiry_date", sa.DateTime(timezone=True), nullable=False),
        sa.Column(
            "is_active",
            sa.Boolean(),
            server_default=sa.text("true"),
            nullable=False,
        ),
        sa.Column(
            "applicable_restaurant_id", sa.String(length=120), nullable=True
        ),
        sa.Column(
            "applicable_user_id", postgresql.UUID(as_uuid=True), nullable=True
        ),
        sa.Column("usage_limit", sa.Integer(), nullable=True),
        sa.Column("per_user_usage_limit", sa.Integer(), nullable=True),
        sa.Column(
            "terms_and_restrictions",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
        ),
        sa.Column(
            "source",
            sa.String(length=32),
            server_default=sa.text("'database'"),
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
        sa.CheckConstraint(
            "discount_type IN ('PERCENTAGE', 'FIXED')",
            name="ck_coupons_valid_discount_type",
        ),
        sa.CheckConstraint(
            "discount_value > 0", name="ck_coupons_positive_discount_value"
        ),
        sa.CheckConstraint(
            "max_discount_amount IS NULL OR max_discount_amount > 0",
            name="ck_coupons_positive_max_discount",
        ),
        sa.CheckConstraint(
            "min_order_amount >= 0", name="ck_coupons_non_negative_min_order"
        ),
        sa.CheckConstraint(
            "usage_limit IS NULL OR usage_limit > 0",
            name="ck_coupons_positive_usage_limit",
        ),
        sa.CheckConstraint(
            "per_user_usage_limit IS NULL OR per_user_usage_limit > 0",
            name="ck_coupons_positive_per_user_limit",
        ),
        sa.CheckConstraint(
            "expiry_date >= start_date", name="ck_coupons_valid_date_window"
        ),
        sa.ForeignKeyConstraint(
            ["applicable_user_id"], ["users.id"], ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("code"),
    )
    op.create_index(op.f("ix_coupons_code"), "coupons", ["code"], unique=True)
    op.create_index(
        op.f("ix_coupons_applicable_restaurant_id"),
        "coupons",
        ["applicable_restaurant_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_coupons_applicable_user_id"),
        "coupons",
        ["applicable_user_id"],
        unique=False,
    )

    op.create_table(
        "coupon_redemptions",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("coupon_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("coupon_code", sa.String(length=50), nullable=False),
        sa.Column("restaurant_id", sa.String(length=120), nullable=True),
        sa.Column(
            "cart_subtotal", sa.Numeric(precision=10, scale=2), nullable=False
        ),
        sa.Column(
            "actual_discount", sa.Numeric(precision=10, scale=2), nullable=False
        ),
        sa.Column(
            "final_payable_amount",
            sa.Numeric(precision=10, scale=2),
            nullable=False,
        ),
        sa.Column(
            "status",
            sa.String(length=32),
            server_default=sa.text("'REDEEMED'"),
            nullable=False,
        ),
        sa.Column(
            "source",
            sa.String(length=32),
            server_default=sa.text("'database'"),
            nullable=False,
        ),
        sa.Column(
            "redeemed_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "cart_subtotal >= 0",
            name="ck_coupon_redemptions_non_negative_subtotal",
        ),
        sa.CheckConstraint(
            "actual_discount >= 0",
            name="ck_coupon_redemptions_non_negative_discount",
        ),
        sa.CheckConstraint(
            "final_payable_amount >= 0",
            name="ck_coupon_redemptions_non_negative_payable",
        ),
        sa.CheckConstraint(
            "actual_discount <= cart_subtotal",
            name="ck_coupon_redemptions_discount_lte_subtotal",
        ),
        sa.ForeignKeyConstraint(["coupon_id"], ["coupons.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_coupon_redemptions_user_id"),
        "coupon_redemptions",
        ["user_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_coupon_redemptions_coupon_id"),
        "coupon_redemptions",
        ["coupon_id"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index(
        op.f("ix_coupon_redemptions_coupon_id"), table_name="coupon_redemptions"
    )
    op.drop_index(
        op.f("ix_coupon_redemptions_user_id"), table_name="coupon_redemptions"
    )
    op.drop_table("coupon_redemptions")

    op.drop_index(op.f("ix_coupons_applicable_user_id"), table_name="coupons")
    op.drop_index(
        op.f("ix_coupons_applicable_restaurant_id"), table_name="coupons"
    )
    op.drop_index(op.f("ix_coupons_code"), table_name="coupons")
    op.drop_table("coupons")
