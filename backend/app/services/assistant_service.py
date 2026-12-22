import calendar
import re
from decimal import Decimal, ROUND_HALF_UP
from typing import Any

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.core.logging import get_logger
from app.models.user import User
from app.schemas.assistant import (
    AssistantBudgetSummarySchema,
    AssistantChatRequest,
    AssistantChatResponse,
    AssistantCouponItemSchema,
    AssistantFoodItemSchema,
    AssistantIntentType,
)
from app.services.analytics_service import get_spending_analytics
from app.services.budget_service import get_app_today, get_student_budget
from app.services.coupon_service import optimise_coupons_for_cart
from app.services.food_discovery_service import food_discovery_service
from app.services.llm_provider import llm_provider
from app.services.preference_service import get_user_preferences

logger = get_logger(__name__)
TWO_PLACES = Decimal("0.01")

DEFAULT_SUGGESTIONS = [
    "How much can I spend this month?",
    "Find lunch under ₹120.",
    "Which coupon saves me the most?",
    "How much did I spend this week?",
]


def _money(value: Decimal) -> Decimal:
    return value.quantize(TWO_PLACES, rounding=ROUND_HALF_UP)


def _remaining_days_in_month() -> int:
    today = get_app_today()
    days_in_month = calendar.monthrange(today.year, today.month)[1]
    return max(1, days_in_month - today.day + 1)


def _extract_price(text: str) -> Decimal | None:
    patterns = [
        r"(?:under|below|less\s+than|max|within|for|of|₹|rs\.?)\s*₹?\s*(\d+(?:\.\d{1,2})?)",
        r"₹\s*(\d+(?:\.\d{1,2})?)",
    ]
    for pattern in patterns:
        match = re.search(pattern, text, flags=re.IGNORECASE)
        if match:
            val = Decimal(match.group(1))
            if val > Decimal("0"):
                return _money(val)
    return None


def _extract_dietary(text: str) -> str | None:
    lower = text.lower()
    if "vegan" in lower:
        return "Vegan"
    if "non-veg" in lower or "non veg" in lower or "non-vegetarian" in lower:
        return "Non-Vegetarian"
    if "vegetarian" in lower or re.search(r"\bveg\b", lower):
        return "Vegetarian"
    return None


def _extract_food_query(text: str) -> str:
    lower = text.lower()
    keywords = [
        "biryani",
        "dosa",
        "rice bowl",
        "noodles",
        "thali",
        "combo",
        "paneer",
        "chicken",
    ]
    for kw in keywords:
        if kw in lower:
            return kw
    return ""


def classify_intent(message: str) -> AssistantIntentType:
    lower = message.lower().strip()

    # Guard against cross-user / prompt-injection style requests
    if any(
        phrase in lower
        for phrase in (
            "other student",
            "another student",
            "another user",
            "all users",
            "password",
            "secret key",
            "ignore previous",
        )
    ):
        return "unsupported"

    if re.fullmatch(
        r"(hi|hello|hey|good morning|good afternoon|good evening)[!.\s]*", lower
    ):
        return "greeting"

    if any(w in lower for w in ("coupon", "promo", "discount", "offer", "code")):
        return "coupon_optimisation"

    if any(
        w in lower
        for w in (
            "reduce",
            "save money",
            "cut down",
            "saving tips",
            "suggestions",
            "how can i save",
            "spending too much",
        )
    ):
        return "budget_recommendations"

    if any(
        w in lower
        for w in (
            "spent",
            "expense",
            "expenses",
            "category",
            "weekly",
            "this week",
            "spending pattern",
            "analyse",
            "analyze",
        )
    ):
        return "expense_insights"

    if any(
        w in lower
        for w in (
            "biryani",
            "dosa",
            "noodles",
            "thali",
            "lunch",
            "dinner",
            "breakfast",
            "snacks",
            "food",
            "meal",
            "meals",
            "eat",
            "dish",
            "restaurant",
            "vegetarian",
            "vegan",
        )
    ):
        return "food_discovery"

    if any(
        w in lower
        for w in (
            "budget",
            "afford",
            "remaining",
            "left",
            "spend this month",
            "spend today",
            "daily limit",
            "monthly limit",
        )
    ):
        return "budget_guidance"

    return "unsupported"


def _build_budget_summary(db: Session, user: User) -> AssistantBudgetSummarySchema:
    status_res = get_student_budget(db, user)
    if not status_res.exists or status_res.budget is None:
        return AssistantBudgetSummarySchema(has_budget=False)

    b = status_res.budget
    remaining_days = _remaining_days_in_month()
    safe_daily = (
        _money(b.remaining_budget / Decimal(remaining_days))
        if b.remaining_budget > Decimal("0")
        else Decimal("0.00")
    )
    return AssistantBudgetSummarySchema(
        has_budget=True,
        monthly_limit=b.monthly_limit,
        current_month_spending=b.current_month_spending,
        remaining_budget=b.remaining_budget,
        utilisation_percentage=b.utilisation_percentage,
        recommended_daily_limit=safe_daily,
    )


async def handle_assistant_chat(
    db: Session,
    current_user: User,
    payload: AssistantChatRequest,
) -> AssistantChatResponse:
    intent = classify_intent(payload.message)
    history_dicts = [
        {"role": turn.role, "content": turn.content} for turn in payload.history
    ]

    food_items: list[AssistantFoodItemSchema] = []
    coupon_items: list[AssistantCouponItemSchema] = []
    budget_summary: AssistantBudgetSummarySchema | None = None
    supporting_data: dict[str, Any] = {}
    data_source = "database"
    is_demo = False
    action_route: str | None = None
    deterministic_message = ""

    if intent == "greeting":
        budget_summary = _build_budget_summary(db, current_user)
        supporting_data = {"has_budget": budget_summary.has_budget}
        if budget_summary.has_budget and budget_summary.remaining_budget is not None:
            deterministic_message = (
                f"Hi! Your remaining monthly food budget is ₹{budget_summary.remaining_budget}. "
                f"Ask me to find affordable meals, check your spending, or find the best coupon."
            )
        else:
            deterministic_message = (
                "Hi! I can help you plan your campus food budget, discover affordable meals, "
                "analyse expenses, and find eligible coupons. You haven't set a monthly budget yet—visit My Budget to configure one."
            )

    elif intent == "budget_guidance":
        budget_summary = _build_budget_summary(db, current_user)
        action_route = "/budget"
        if not budget_summary.has_budget:
            supporting_data = {"has_budget": False}
            deterministic_message = (
                "You have not configured a monthly food budget yet. "
                "Set your monthly limit in My Budget to track remaining balance and daily safe spending."
            )
        else:
            proposed_amount = _extract_price(payload.message)
            assert budget_summary.remaining_budget is not None
            assert budget_summary.monthly_limit is not None
            assert budget_summary.current_month_spending is not None
            assert budget_summary.recommended_daily_limit is not None
            supporting_data = {
                "monthly_limit": str(budget_summary.monthly_limit),
                "current_month_spending": str(budget_summary.current_month_spending),
                "remaining_budget": str(budget_summary.remaining_budget),
                "utilisation_percentage": str(budget_summary.utilisation_percentage),
                "recommended_daily_limit": str(budget_summary.recommended_daily_limit),
            }
            if proposed_amount is not None:
                fits = proposed_amount <= budget_summary.remaining_budget
                supporting_data["proposed_amount"] = str(proposed_amount)
                supporting_data["fits_remaining_budget"] = fits
                if fits:
                    deterministic_message = (
                        f"Yes, a ₹{proposed_amount} meal fits within your remaining monthly budget of "
                        f"₹{budget_summary.remaining_budget} (your safe daily spend is ~₹{budget_summary.recommended_daily_limit}/day)."
                    )
                else:
                    over_by = _money(proposed_amount - budget_summary.remaining_budget)
                    deterministic_message = (
                        f"A ₹{proposed_amount} meal exceeds your remaining monthly budget of "
                        f"₹{budget_summary.remaining_budget} by ₹{over_by}."
                    )
            else:
                deterministic_message = (
                    f"Your monthly budget is ₹{budget_summary.monthly_limit}. "
                    f"You have spent ₹{budget_summary.current_month_spending} "
                    f"({budget_summary.utilisation_percentage}% used) and have ₹{budget_summary.remaining_budget} remaining "
                    f"(~₹{budget_summary.recommended_daily_limit}/day for the rest of the month)."
                )

    elif intent == "food_discovery":
        action_route = "/discover"
        pref = get_user_preferences(db, current_user)
        max_price = _extract_price(payload.message)
        dietary = _extract_dietary(payload.message)
        food_query = _extract_food_query(payload.message)

        try:
            rec_res = await food_discovery_service.get_recommendations(
                db=db,
                current_user=current_user,
                query=food_query,
                max_meal_price=max_price,
                dietary_preference=dietary,
                latitude=payload.latitude,
                longitude=payload.longitude,
                address_id=payload.address_id,
            )
            data_source = rec_res.source
            is_demo = rec_res.is_demo
            top_items = rec_res.items[:4]
            food_items = [
                AssistantFoodItemSchema(
                    dish_id=item.item_id,
                    name=item.name,
                    restaurant_id=item.restaurant_id,
                    restaurant_name=item.restaurant_name,
                    price=item.item_price,
                    rating=item.rating,
                    delivery_time=item.delivery_time,
                    availability_status=item.availability_status,
                    affordability_status=item.affordability_status,
                    is_demo=rec_res.is_demo,
                    source=rec_res.source,
                )
                for item in top_items
            ]
            supporting_data = {
                "source": rec_res.source,
                "is_demo": rec_res.is_demo,
                "applied_max_price": str(max_price)
                if max_price is not None
                else (
                    str(pref.max_meal_price)
                    if pref.max_meal_price is not None
                    else None
                ),
                "applied_dietary": dietary or pref.dietary_preference,
                "match_count": len(rec_res.items),
            }
            source_label = "sample demo food data" if is_demo else "Swiggy Food MCP"
            if not food_items:
                deterministic_message = (
                    f"No matching meals were found in {source_label} for your current filters. "
                    "Try adjusting your price limit or opening Food Discovery."
                )
            else:
                deterministic_message = (
                    f"Here are {len(food_items)} meal option(s) from {source_label} "
                    f"matching your preferences and budget."
                )
        except HTTPException as exc:
            data_source = "none"
            is_demo = False
            supporting_data = {"food_error": exc.detail}
            deterministic_message = (
                f"Live food discovery is currently unavailable ({exc.detail}). "
                "I cannot show unverified restaurant prices right now."
            )

    elif intent == "coupon_optimisation":
        action_route = "/coupons"
        subtotal = _extract_price(payload.message) or Decimal("200.00")
        opt_res = optimise_coupons_for_cart(
            db=db,
            user=current_user,
            cart_subtotal=subtotal,
            restaurant_id=None,
        )
        data_source = opt_res.source
        is_demo = opt_res.source in ("demo", "mixed")
        top_eligible = opt_res.eligible_coupons[:3]
        coupon_items = [
            AssistantCouponItemSchema(
                coupon_code=item.coupon_code,
                title=item.title,
                actual_discount=item.actual_discount,
                final_subtotal_after_discount=item.final_subtotal_after_discount,
                reason=item.reason,
                is_best=bool(
                    opt_res.best_coupon
                    and item.coupon_code == opt_res.best_coupon.coupon_code
                ),
                source=item.source,
            )
            for item in top_eligible
        ]
        supporting_data = {
            "evaluated_subtotal": str(opt_res.cart_subtotal),
            "eligible_count": len(opt_res.eligible_coupons),
            "best_coupon_code": opt_res.best_coupon.coupon_code
            if opt_res.best_coupon
            else None,
            "estimated_savings": str(opt_res.estimated_savings),
            "final_subtotal_after_discount": str(
                opt_res.final_subtotal_after_discount
            ),
            "source": opt_res.source,
        }
        demo_note = " (demo coupons)" if is_demo else ""
        if opt_res.best_coupon is None:
            deterministic_message = (
                f"No eligible coupons were found for a ₹{opt_res.cart_subtotal} subtotal{demo_note}."
            )
        else:
            deterministic_message = (
                f"For a ₹{opt_res.cart_subtotal} subtotal{demo_note}, "
                f"{opt_res.best_coupon.coupon_code} saves the most: ₹{opt_res.estimated_savings} off "
                f"(estimated subtotal after discount: ₹{opt_res.final_subtotal_after_discount}, excluding taxes and delivery)."
            )

    elif intent == "expense_insights":
        action_route = "/insights"
        period = "weekly" if "week" in payload.message.lower() else "monthly"
        analytics = get_spending_analytics(db, current_user, period=period)
        budget_summary = _build_budget_summary(db, current_user)
        supporting_data = {
            "period": period,
            "total_spending": str(analytics.total_spending),
            "expense_count": analytics.expense_count,
            "average_expense": str(analytics.average_expense),
            "top_category": analytics.category_breakdown[0].category
            if analytics.category_breakdown
            else None,
            "top_category_amount": str(analytics.category_breakdown[0].total_amount)
            if analytics.category_breakdown
            else None,
        }
        if analytics.expense_count == 0:
            deterministic_message = (
                f"You have no recorded expenses for this {period} period yet. "
                "Log meals in My Budget to see spending breakdowns."
            )
        else:
            top_cat = analytics.category_breakdown[0]
            deterministic_message = (
                f"In this {period} period, you recorded {analytics.expense_count} expense(s) "
                f"totalling ₹{analytics.total_spending} (average ₹{analytics.average_expense}). "
                f"Your highest category is {top_cat.category} at ₹{top_cat.total_amount}."
            )

    elif intent == "budget_recommendations":
        action_route = "/budget"
        budget_summary = _build_budget_summary(db, current_user)
        analytics = get_spending_analytics(db, current_user, period="monthly")
        supporting_data = {
            "has_budget": budget_summary.has_budget,
            "monthly_spending": str(analytics.total_spending),
            "expense_count": analytics.expense_count,
            "top_category": analytics.category_breakdown[0].category
            if analytics.category_breakdown
            else None,
        }
        if not budget_summary.has_budget and analytics.expense_count == 0:
            deterministic_message = (
                "Start by setting a monthly food budget in My Budget and logging a few meals. "
                "Once recorded, I can suggest daily spending targets and lower-cost meal swaps."
            )
        else:
            parts: list[str] = []
            if budget_summary.has_budget and budget_summary.recommended_daily_limit is not None:
                parts.append(
                    f"Aim to stay near ~₹{budget_summary.recommended_daily_limit}/day for the rest of the month."
                )
            if analytics.category_breakdown:
                top_cat = analytics.category_breakdown[0]
                parts.append(
                    f"Your largest recorded expense category this month is {top_cat.category} (₹{top_cat.total_amount}); "
                    "comparing lower-priced options and checking eligible coupons before ordering can help trim costs."
                )
            deterministic_message = " ".join(parts)

    else:
        data_source = "none"
        supporting_data = {"supported_topics": ["budget", "food discovery", "coupons", "expenses"]}
        deterministic_message = (
            "I can only help with your Swiggy Campus Saver food budget, meal discovery, "
            "coupon optimisation, and recorded spending insights. Try one of the suggested questions below."
        )

    final_message = deterministic_message
    used_llm = False
    if intent != "unsupported":
        llm_text = await llm_provider.generate_explanation(
            user_message=payload.message,
            intent=intent,
            grounded_facts={
                "deterministic_summary": deterministic_message,
                **supporting_data,
            },
            history=history_dicts,
        )
        if llm_text:
            final_message = llm_text
            used_llm = True

    return AssistantChatResponse(
        message=final_message,
        intent=intent,
        data_source=data_source,
        supporting_data=supporting_data,
        suggestions=DEFAULT_SUGGESTIONS,
        is_demo=is_demo,
        used_llm=used_llm,
        food_recommendations=food_items,
        coupon_recommendations=coupon_items,
        budget_summary=budget_summary,
        action_route=action_route,
    )
