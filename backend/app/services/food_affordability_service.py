from dataclasses import dataclass
from decimal import Decimal
from typing import Literal

from app.schemas.food import AffordabilityRecommendationItem


@dataclass(frozen=True)
class AffordabilityWeights:
    availability: float = 30.0
    price_fit: float = 30.0
    dietary_match: float = 15.0
    cuisine_match: float = 15.0
    rating_and_delivery: float = 10.0


@dataclass(frozen=True)
class RecommendationCandidate:
    item_id: str
    name: str
    restaurant_id: str
    restaurant_name: str
    availability_status: str
    cuisines: list[str]
    is_veg: bool | None
    item_price: Decimal | None
    cost_for_two: Decimal | None
    rating: float | None
    delivery_time: str | int | None


def _matches_dietary(is_veg: bool | None, dietary_preference: str) -> bool | None:
    pref = dietary_preference.strip().lower()
    if pref in ("", "no preference", "all"):
        return True
    if is_veg is None:
        return None
    if pref in ("vegetarian", "vegan"):
        return is_veg is True
    if pref in ("non-vegetarian", "non vegetarian"):
        return True
    return True


def score_and_rank_candidates(
    candidates: list[RecommendationCandidate],
    max_meal_price: Decimal | None,
    dietary_preference: str,
    favorite_cuisines: list[str],
    weights: AffordabilityWeights = AffordabilityWeights(),
) -> list[AffordabilityRecommendationItem]:
    normalized_cuisines = {c.strip().lower() for c in favorite_cuisines if c.strip()}
    results: list[AffordabilityRecommendationItem] = []

    for c in candidates:
        reasons: list[str] = []
        is_open = c.availability_status.upper() == "OPEN"
        avail_score = weights.availability if is_open else 0.0
        if is_open:
            reasons.append("Restaurant is currently OPEN.")
        else:
            reasons.append(f"Restaurant is {c.availability_status}.")

        affordability_status: Literal["affordable", "over_budget", "unknown"]
        if c.item_price is None:
            affordability_status = "unknown"
            price_score = weights.price_fit * 0.2
            reasons.append("Item price unavailable; affordability is unknown.")
        elif max_meal_price is None:
            affordability_status = "affordable"
            price_score = weights.price_fit * 0.7
            reasons.append(f"Menu price ₹{c.item_price}.")
        elif c.item_price <= max_meal_price:
            affordability_status = "affordable"
            price_score = weights.price_fit
            reasons.append(
                f"Menu price ₹{c.item_price} fits within your ₹{max_meal_price} limit."
            )
        else:
            affordability_status = "over_budget"
            price_score = 0.0
            reasons.append(
                f"Menu price ₹{c.item_price} exceeds your ₹{max_meal_price} limit."
            )

        diet_match = _matches_dietary(c.is_veg, dietary_preference)
        if diet_match is True:
            diet_score = weights.dietary_match
            if dietary_preference.lower() not in ("", "no preference", "all"):
                reasons.append(f"Matches {dietary_preference} preference.")
        elif diet_match is None:
            diet_score = weights.dietary_match * 0.4
        else:
            diet_score = 0.0

        candidate_cuisines = {x.strip().lower() for x in c.cuisines}
        if normalized_cuisines and candidate_cuisines.intersection(normalized_cuisines):
            cuisine_score = weights.cuisine_match
            reasons.append("Matches one of your favourite cuisines.")
        elif not normalized_cuisines:
            cuisine_score = weights.cuisine_match * 0.5
        else:
            cuisine_score = 0.0

        rating_part = (
            min(5.0, max(0.0, c.rating)) / 5.0 if c.rating is not None else 0.5
        )
        delivery_part = 0.5
        if isinstance(c.delivery_time, (int, float)):
            delivery_part = max(0.0, min(1.0, 1.0 - (c.delivery_time - 15) / 45.0))
        convenience_score = (
            (rating_part * 0.6 + delivery_part * 0.4) * weights.rating_and_delivery
        )

        total_score = round(
            avail_score + price_score + diet_score + cuisine_score + convenience_score,
            2,
        )

        results.append(
            AffordabilityRecommendationItem(
                item_id=c.item_id,
                name=c.name,
                restaurant_id=c.restaurant_id,
                restaurant_name=c.restaurant_name,
                availability_status=c.availability_status,
                cuisines=c.cuisines,
                is_veg=c.is_veg,
                item_price=c.item_price,
                cost_for_two=c.cost_for_two,
                rating=c.rating,
                delivery_time=c.delivery_time,
                affordability_status=affordability_status,
                score=total_score,
                reasons=reasons,
            )
        )

    results.sort(key=lambda item: item.score, reverse=True)
    return results
