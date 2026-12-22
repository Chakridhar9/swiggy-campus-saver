"""Development-only script to seed sample demo coupons into PostgreSQL.

Usage:
    python -m app.scripts.seed_demo_coupons
"""

from datetime import datetime, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

from sqlalchemy import select

from app.core.config import get_settings
from app.db.session import SessionLocal
from app.models.coupon import Coupon


def seed_demo_coupons() -> int:
    settings = get_settings()
    if settings.APP_ENV.lower() == "production":
        raise RuntimeError("Demo coupon seeding is disabled in production.")

    tz = ZoneInfo(settings.APP_TIMEZONE)
    now = datetime.now(tz)
    start = now - timedelta(days=1)
    expiry = now + timedelta(days=30)

    demo_specs = [
        {
            "code": "DEMO_CAMPUS30",
            "title": "₹30 Off Campus Meals (Demo)",
            "description": "Flat ₹30 off on subtotal of ₹129 or more.",
            "discount_type": "FIXED",
            "discount_value": Decimal("30.00"),
            "max_discount_amount": None,
            "min_order_amount": Decimal("129.00"),
            "usage_limit": 500,
            "per_user_usage_limit": 3,
            "applicable_restaurant_id": None,
            "terms_and_restrictions": [
                "Development demo coupon only",
                "Minimum subtotal ₹129",
            ],
        },
        {
            "code": "DEMO_SAVE20",
            "title": "20% Off Up To ₹80 (Demo)",
            "description": "20% off subtotal up to ₹80 on orders ₹199+.",
            "discount_type": "PERCENTAGE",
            "discount_value": Decimal("20.00"),
            "max_discount_amount": Decimal("80.00"),
            "min_order_amount": Decimal("199.00"),
            "usage_limit": 500,
            "per_user_usage_limit": 2,
            "applicable_restaurant_id": None,
            "terms_and_restrictions": [
                "Development demo coupon only",
                "Maximum discount capped at ₹80",
            ],
        },
        {
            "code": "DEMO_BOWL45",
            "title": "₹45 Off Campus Bowl Kitchen (Demo)",
            "description": "Flat ₹45 off for Campus Bowl Kitchen orders above ₹149.",
            "discount_type": "FIXED",
            "discount_value": Decimal("45.00"),
            "max_discount_amount": None,
            "min_order_amount": Decimal("149.00"),
            "usage_limit": 200,
            "per_user_usage_limit": 2,
            "applicable_restaurant_id": "demo_rest_campus_bowl",
            "terms_and_restrictions": [
                "Development demo coupon only",
                "Valid only for demo_rest_campus_bowl",
            ],
        },
    ]

    inserted = 0
    with SessionLocal() as db:
        for spec in demo_specs:
            existing = db.scalar(select(Coupon).where(Coupon.code == spec["code"]))
            if existing is not None:
                continue
            db.add(
                Coupon(
                    code=spec["code"],
                    title=spec["title"],
                    description=spec["description"],
                    discount_type=spec["discount_type"],
                    discount_value=spec["discount_value"],
                    max_discount_amount=spec["max_discount_amount"],
                    min_order_amount=spec["min_order_amount"],
                    start_date=start,
                    expiry_date=expiry,
                    is_active=True,
                    applicable_restaurant_id=spec["applicable_restaurant_id"],
                    applicable_user_id=None,
                    usage_limit=spec["usage_limit"],
                    per_user_usage_limit=spec["per_user_usage_limit"],
                    terms_and_restrictions=spec["terms_and_restrictions"],
                    source="demo",
                )
            )
            inserted += 1
        db.commit()
    return inserted


if __name__ == "__main__":
    count = seed_demo_coupons()
    print(f"Seeded {count} demo coupon(s).")
