from decimal import Decimal

DEMO_RESTAURANTS = [
    {
        "restaurant_id": "demo-rest-1",
        "name": "Dakshin Tiffin House (Demo)",
        "availability_status": "OPEN",
        "rating": 4.5,
        "distance": 0.8,
        "delivery_time": 18,
        "cost_for_two": Decimal("180.00"),
        "cuisines": ["South Indian", "Indian"],
        "categories": [
            {
                "category_id": "cat-tiffin",
                "name": "Breakfast & Tiffin",
                "items": [
                    {
                        "dish_id": "demo-dish-1",
                        "name": "Crispy Masala Dosa",
                        "price": Decimal("85.00"),
                        "description": "Golden dosa with sambar and coconut chutney.",
                        "is_veg": True,
                        "in_stock": True,
                        "rating": 4.5,
                    },
                    {
                        "dish_id": "demo-dish-2",
                        "name": "Idli Vada Duo",
                        "price": Decimal("75.00"),
                        "description": "Two steamed idlis and one medu vada.",
                        "is_veg": True,
                        "in_stock": True,
                        "rating": 4.5,
                    },
                ],
            }
        ],
    },
    {
        "restaurant_id": "demo-rest-2",
        "name": "Campus Bowl Kitchen (Demo)",
        "availability_status": "OPEN",
        "rating": 4.4,
        "distance": 1.1,
        "delivery_time": 22,
        "cost_for_two": Decimal("240.00"),
        "cuisines": ["Indian", "North Indian"],
        "categories": [
            {
                "category_id": "cat-bowls",
                "name": "Rice Bowls",
                "items": [
                    {
                        "dish_id": "demo-dish-3",
                        "name": "Veg Rice Bowl",
                        "price": Decimal("119.00"),
                        "description": "Jeera rice topped with spiced paneer and veggies.",
                        "is_veg": True,
                        "in_stock": True,
                        "rating": 4.4,
                    }
                ],
            }
        ],
    },
    {
        "restaurant_id": "demo-rest-3",
        "name": "Hostel Hub Grill (Demo)",
        "availability_status": "OPEN",
        "rating": 4.6,
        "distance": 1.4,
        "delivery_time": 25,
        "cost_for_two": Decimal("280.00"),
        "cuisines": ["North Indian", "Biryani"],
        "categories": [
            {
                "category_id": "cat-protein",
                "name": "Protein Bowls",
                "items": [
                    {
                        "dish_id": "demo-dish-4",
                        "name": "Chicken Rice Bowl",
                        "price": Decimal("139.00"),
                        "description": "Grilled chicken tikka over fragrant basmati rice.",
                        "is_veg": False,
                        "in_stock": True,
                        "rating": 4.6,
                    }
                ],
            }
        ],
    },
    {
        "restaurant_id": "demo-rest-4",
        "name": "Nizam Spice Pot (Demo)",
        "availability_status": "CLOSED",
        "rating": 4.7,
        "distance": 2.2,
        "delivery_time": 32,
        "cost_for_two": Decimal("380.00"),
        "cuisines": ["Biryani", "North Indian"],
        "categories": [
            {
                "category_id": "cat-biryani",
                "name": "Dum Biryani",
                "items": [
                    {
                        "dish_id": "demo-dish-5",
                        "name": "Hyderabadi Chicken Biryani",
                        "price": Decimal("189.00"),
                        "description": "Slow-cooked aromatic basmati rice with chicken.",
                        "is_veg": False,
                        "in_stock": True,
                        "rating": 4.7,
                    }
                ],
            }
        ],
    },
]
