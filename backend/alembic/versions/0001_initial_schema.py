"""Initial PostgreSQL schema for Sneha Family Restaurant

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-28
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("email", sa.String(255), nullable=False, unique=True),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("full_name", sa.String(120), nullable=False, server_default=""),
        sa.Column("role", sa.String(20), nullable=False, server_default="customer"),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("google_sub", sa.String(255), nullable=True, unique=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("role IN ('customer', 'owner', 'admin')", name="ck_users_role"),
    )
    op.create_index("ix_users_email", "users", ["email"])
    op.create_index("ix_users_role", "users", ["role"])

    op.create_table(
        "password_reset_tokens",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column(
            "user_id",
            sa.String(36),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("token_hash", sa.String(64), nullable=False, unique=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("used_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_password_reset_tokens_user_id", "password_reset_tokens", ["user_id"])
    op.create_index("ix_password_reset_tokens_token_hash", "password_reset_tokens", ["token_hash"])

    op.create_table(
        "bill_counters",
        sa.Column("series", sa.String(10), primary_key=True),
        sa.Column("last_value", sa.BigInteger(), nullable=False, server_default="0"),
    )

    op.create_table(
        "menu_categories",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("slug", sa.String(80), nullable=False, unique=True),
        sa.Column("name", sa.String(100), nullable=False, unique=True),
        sa.Column("image_url", sa.String(500), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
    )
    op.create_index("ix_menu_categories_slug", "menu_categories", ["slug"])

    op.create_table(
        "menu_items",
        sa.Column("id", sa.String(120), primary_key=True),
        sa.Column(
            "category_id",
            sa.Integer(),
            sa.ForeignKey("menu_categories.id", ondelete="RESTRICT"),
            nullable=False,
        ),
        sa.Column("name", sa.String(160), nullable=False),
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
        sa.Column("price", sa.Integer(), nullable=False),
        sa.Column("is_veg", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("image_url", sa.String(500), nullable=True),
        sa.Column("is_available", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("price >= 0", name="ck_menu_items_price_non_negative"),
    )
    op.create_index("ix_menu_items_category_id", "menu_items", ["category_id"])
    op.create_index("ix_menu_items_name", "menu_items", ["name"])
    op.create_index("ix_menu_items_is_veg", "menu_items", ["is_veg"])
    op.create_index("ix_menu_items_is_available", "menu_items", ["is_available"])

    op.create_table(
        "online_orders",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("bill_seq", sa.BigInteger(), nullable=False, unique=True),
        sa.Column("bill_reference", sa.String(32), nullable=False, unique=True),
        sa.Column("customer_name", sa.String(100), nullable=False),
        sa.Column("customer_phone", sa.String(24), nullable=False),
        sa.Column("notes", sa.Text(), nullable=False, server_default=""),
        sa.Column("order_type", sa.String(16), nullable=False, server_default="takeaway"),
        sa.Column("payment_method", sa.String(16), nullable=False, server_default="cash"),
        sa.Column("payment_status", sa.String(16), nullable=False, server_default="unpaid"),
        sa.Column("total_amount", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("order_type IN ('dine_in', 'takeaway')", name="ck_online_orders_type"),
        sa.CheckConstraint(
            "payment_method IN ('cash', 'upi', 'card')", name="ck_online_orders_payment"
        ),
        sa.CheckConstraint(
            "payment_status IN ('unpaid', 'paid')", name="ck_online_orders_pay_status"
        ),
        sa.CheckConstraint("total_amount >= 0", name="ck_online_orders_total"),
    )
    op.create_index("ix_online_orders_bill_seq", "online_orders", ["bill_seq"])
    op.create_index("ix_online_orders_bill_reference", "online_orders", ["bill_reference"])
    op.create_index("ix_online_orders_customer_phone", "online_orders", ["customer_phone"])
    op.create_index("ix_online_orders_completed_at", "online_orders", ["completed_at"])
    op.create_index("ix_online_orders_created_at", "online_orders", ["created_at"])

    op.create_table(
        "online_order_items",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column(
            "order_id",
            sa.String(36),
            sa.ForeignKey("online_orders.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "menu_item_id",
            sa.String(120),
            sa.ForeignKey("menu_items.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("item_name", sa.String(160), nullable=False),
        sa.Column("unit_price", sa.Integer(), nullable=False),
        sa.Column("quantity", sa.Integer(), nullable=False),
        sa.Column("line_total", sa.Integer(), nullable=False),
        sa.CheckConstraint("quantity > 0", name="ck_online_order_items_qty"),
        sa.CheckConstraint("unit_price >= 0", name="ck_online_order_items_price"),
    )
    op.create_index("ix_online_order_items_order_id", "online_order_items", ["order_id"])

    op.create_table(
        "counter_bills",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("bill_seq", sa.BigInteger(), nullable=False, unique=True),
        sa.Column("bill_reference", sa.String(32), nullable=False, unique=True),
        sa.Column("customer_name", sa.String(100), nullable=False, server_default="Walk-in"),
        sa.Column("customer_phone", sa.String(24), nullable=False, server_default=""),
        sa.Column("order_type", sa.String(16), nullable=False, server_default="dine_in"),
        sa.Column("payment_method", sa.String(16), nullable=False, server_default="cash"),
        sa.Column("notes", sa.Text(), nullable=False, server_default=""),
        sa.Column("total_amount", sa.Integer(), nullable=False, server_default="0"),
        sa.Column(
            "created_by",
            sa.String(36),
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint("order_type IN ('dine_in', 'takeaway')", name="ck_counter_bills_type"),
        sa.CheckConstraint(
            "payment_method IN ('cash', 'upi', 'card')", name="ck_counter_bills_payment"
        ),
        sa.CheckConstraint("total_amount >= 0", name="ck_counter_bills_total"),
    )
    op.create_index("ix_counter_bills_bill_seq", "counter_bills", ["bill_seq"])
    op.create_index("ix_counter_bills_bill_reference", "counter_bills", ["bill_reference"])
    op.create_index("ix_counter_bills_created_at", "counter_bills", ["created_at"])
    op.create_index(
        "ix_counter_bills_active_created", "counter_bills", ["deleted_at", "created_at"]
    )

    op.create_table(
        "counter_bill_items",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column(
            "bill_id",
            sa.String(36),
            sa.ForeignKey("counter_bills.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "menu_item_id",
            sa.String(120),
            sa.ForeignKey("menu_items.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("item_name", sa.String(160), nullable=False),
        sa.Column("unit_price", sa.Integer(), nullable=False),
        sa.Column("quantity", sa.Integer(), nullable=False),
        sa.Column("line_total", sa.Integer(), nullable=False),
        sa.CheckConstraint("quantity > 0", name="ck_counter_bill_items_qty"),
        sa.CheckConstraint("unit_price >= 0", name="ck_counter_bill_items_price"),
    )
    op.create_index("ix_counter_bill_items_bill_id", "counter_bill_items", ["bill_id"])

    op.create_table(
        "reservations",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("phone", sa.String(24), nullable=False),
        sa.Column("reservation_date", sa.Date(), nullable=False),
        sa.Column("reservation_time", sa.String(8), nullable=False),
        sa.Column("guests", sa.Integer(), nullable=False),
        sa.Column("notes", sa.Text(), nullable=False, server_default=""),
        sa.Column("booking_fee", sa.Integer(), nullable=False, server_default="100"),
        sa.Column("status", sa.String(20), nullable=False, server_default="new"),
        sa.Column(
            "updated_by",
            sa.String(36),
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("guests >= 1 AND guests <= 50", name="ck_reservations_guests"),
        sa.CheckConstraint(
            "status IN ('new', 'confirmed', 'declined')", name="ck_reservations_status"
        ),
    )
    op.create_index("ix_reservations_phone", "reservations", ["phone"])
    op.create_index("ix_reservations_reservation_date", "reservations", ["reservation_date"])
    op.create_index("ix_reservations_status", "reservations", ["status"])

    op.create_table(
        "catering_enquiries",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("phone", sa.String(24), nullable=False),
        sa.Column("event_type", sa.String(40), nullable=False),
        sa.Column("event_date", sa.Date(), nullable=False),
        sa.Column("guests", sa.Integer(), nullable=False),
        sa.Column("details", sa.Text(), nullable=False, server_default=""),
        sa.Column("agreed_menu_notes", sa.Text(), nullable=False, server_default=""),
        sa.Column("status", sa.String(20), nullable=False, server_default="new"),
        sa.Column(
            "updated_by",
            sa.String(36),
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("guests >= 10 AND guests <= 5000", name="ck_catering_guests"),
        sa.CheckConstraint(
            "status IN ('new', 'menu_agreed', 'rejected')", name="ck_catering_status"
        ),
    )
    op.create_index("ix_catering_enquiries_phone", "catering_enquiries", ["phone"])
    op.create_index("ix_catering_enquiries_event_date", "catering_enquiries", ["event_date"])
    op.create_index("ix_catering_enquiries_status", "catering_enquiries", ["status"])

    op.create_table(
        "owner_audit_logs",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column(
            "actor_id",
            sa.String(36),
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("action", sa.String(80), nullable=False),
        sa.Column("entity_type", sa.String(60), nullable=False),
        sa.Column("entity_id", sa.String(120), nullable=False),
        sa.Column("details", sa.JSON(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_owner_audit_logs_actor_id", "owner_audit_logs", ["actor_id"])
    op.create_index("ix_owner_audit_logs_action", "owner_audit_logs", ["action"])


def downgrade() -> None:
    op.drop_table("owner_audit_logs")
    op.drop_table("catering_enquiries")
    op.drop_table("reservations")
    op.drop_table("counter_bill_items")
    op.drop_table("counter_bills")
    op.drop_table("online_order_items")
    op.drop_table("online_orders")
    op.drop_table("menu_items")
    op.drop_table("menu_categories")
    op.drop_table("bill_counters")
    op.drop_table("password_reset_tokens")
    op.drop_table("users")
