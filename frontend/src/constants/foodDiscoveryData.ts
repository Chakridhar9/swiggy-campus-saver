import type {
  CuisineType,
  DietaryPreference,
  FoodDiscoveryItem,
  SortOption,
} from '../types/food'

export const CAMPUS_LOCATIONS: string[] = [
  'Main Campus Gate (Demo)',
  'Hostel Block A–D (Demo)',
  'Academic Complex (Demo)',
  'Tech Park Road (Demo)',
]

export const DIETARY_OPTIONS: DietaryPreference[] = [
  'All',
  'Vegetarian',
  'Non-vegetarian',
  'Vegan',
]

export const CUISINE_OPTIONS: CuisineType[] = [
  'Indian',
  'Chinese',
  'South Indian',
  'North Indian',
  'Fast Food',
  'Biryani',
]

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'best-value', label: 'Best Value' },
  { value: 'lowest-price', label: 'Lowest Price' },
  { value: 'highest-rated', label: 'Highest Rated' },
  { value: 'fastest-delivery', label: 'Fastest Delivery' },
]

export const DEMO_STUDENT_BUDGET = {
  remainingMonthlyBudget: 1550,
  dailyTarget: 150,
}

export const DEMO_FOOD_ITEMS: FoodDiscoveryItem[] = [
  {
    id: 'masala-dosa-combo',
    name: 'Crispy Masala Dosa',
    restaurant: 'Dakshin Tiffin House (Sample)',
    cuisine: 'South Indian',
    category: 'Breakfast & Tiffin',
    dietary: 'Vegan',
    price: 85,
    rating: 4.5,
    deliveryMinutes: 18,
    deliveryTimeLabel: '18 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=600&q=80',
    isBudgetFriendly: true,
    description:
      'Golden fermented crepe served with sambar and coconut chutney.',
    servingInfo: '1 plate · 2 chutneys + sambar',
  },
  {
    id: 'veg-rice-bowl',
    name: 'Veg Rice Bowl',
    restaurant: 'Campus Bowl Kitchen (Sample)',
    cuisine: 'Indian',
    category: 'Rice Bowls',
    dietary: 'Vegetarian',
    price: 119,
    rating: 4.4,
    deliveryMinutes: 22,
    deliveryTimeLabel: '22 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    isBudgetFriendly: true,
    description:
      'Steamed jeera rice topped with spiced paneer, veggies, and mint raita.',
    servingInfo: '450g bowl · Serves 1',
  },
  {
    id: 'chicken-rice-bowl',
    name: 'Chicken Rice Bowl',
    restaurant: 'Hostel Hub Grill (Sample)',
    cuisine: 'North Indian',
    category: 'Protein Bowls',
    dietary: 'Non-vegetarian',
    price: 139,
    rating: 4.6,
    deliveryMinutes: 25,
    deliveryTimeLabel: '25 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=600&q=80',
    isBudgetFriendly: true,
    description:
      'Herb-grilled chicken tikka over fragrant basmati rice with gravy.',
    servingInfo: '480g bowl · High protein',
  },
  {
    id: 'veg-hakka-noodles',
    name: 'Veg Hakka Noodles',
    restaurant: 'Wok & Roll Corner (Sample)',
    cuisine: 'Chinese',
    category: 'Noodles & Stir Fry',
    dietary: 'Vegan',
    price: 129,
    rating: 4.2,
    deliveryMinutes: 20,
    deliveryTimeLabel: '20 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80',
    isBudgetFriendly: true,
    description:
      'Wok-tossed noodles with crunchy bell peppers, cabbage, and soy-garlic.',
    servingInfo: 'Regular box · Serves 1',
  },
  {
    id: 'veg-thali-combo',
    name: 'Student Veg Mini Thali',
    restaurant: 'Annapurna Mess Express (Sample)',
    cuisine: 'North Indian',
    category: 'Meals & Combos',
    dietary: 'Vegetarian',
    price: 145,
    rating: 4.3,
    deliveryMinutes: 24,
    deliveryTimeLabel: '24 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
    isBudgetFriendly: true,
    description:
      'Dal tadka, seasonal sabzi, 3 phulkas, jeera rice, and salad.',
    servingInfo: 'Complete meal · Serves 1',
  },
  {
    id: 'idli-vada-plate',
    name: 'Idli Vada Duo',
    restaurant: 'Udupi Campus Cafe (Sample)',
    cuisine: 'South Indian',
    category: 'Breakfast & Tiffin',
    dietary: 'Vegan',
    price: 75,
    rating: 4.5,
    deliveryMinutes: 15,
    deliveryTimeLabel: '15 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
    isBudgetFriendly: true,
    description: 'Two steamed idlis and one crispy medu vada with hot sambar.',
    servingInfo: '3 pcs · Serves 1',
  },
  {
    id: 'hyderabadi-chicken-biryani',
    name: 'Hyderabadi Chicken Biryani',
    restaurant: 'Nizam Spice Pot (Sample)',
    cuisine: 'Biryani',
    category: 'Dum Biryani',
    dietary: 'Non-vegetarian',
    price: 189,
    rating: 4.7,
    deliveryMinutes: 30,
    deliveryTimeLabel: '30 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
    isBudgetFriendly: false,
    description:
      'Slow-cooked aromatic basmati rice layered with marinated chicken and mirchi ka salan.',
    servingInfo: '550g handi · Serves 1–2',
  },
  {
    id: 'paneer-tikka-roll',
    name: 'Paneer Tikka Kathi Roll',
    restaurant: 'Night Canteen Wraps (Sample)',
    cuisine: 'Fast Food',
    category: 'Wraps & Rolls',
    dietary: 'Vegetarian',
    price: 110,
    rating: 4.3,
    deliveryMinutes: 17,
    deliveryTimeLabel: '17 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80',
    isBudgetFriendly: true,
    description:
      'Char-grilled paneer cubes wrapped in flaky paratha with mint chutney.',
    servingInfo: '1 jumbo roll',
  },
  {
    id: 'chilli-paneer-fried-rice',
    name: 'Chilli Paneer & Fried Rice',
    restaurant: 'Dragon Express (Sample)',
    cuisine: 'Chinese',
    category: 'Combos',
    dietary: 'Vegetarian',
    price: 165,
    rating: 4.1,
    deliveryMinutes: 27,
    deliveryTimeLabel: '27 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80',
    isBudgetFriendly: false,
    description:
      'Spicy chilli paneer tossed with spring onions paired with veg fried rice.',
    servingInfo: 'Combo box · Serves 1',
  },
  {
    id: 'veg-dum-biryani',
    name: 'Subz Dum Biryani',
    restaurant: 'Biryani Junction (Sample)',
    cuisine: 'Biryani',
    category: 'Dum Biryani',
    dietary: 'Vegan',
    price: 155,
    rating: 4.2,
    deliveryMinutes: 28,
    deliveryTimeLabel: '28 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1642821373181-696a54913e93?auto=format&fit=crop&w=600&q=80',
    isBudgetFriendly: false,
    description:
      'Fragrant saffron rice cooked with seasonal vegetables and whole spices.',
    servingInfo: '500g pack · With salan',
  },
  {
    id: 'crispy-chicken-burger',
    name: 'Crispy Chicken Burger Meal',
    restaurant: 'Campus Grill Shack (Sample)',
    cuisine: 'Fast Food',
    category: 'Burgers & Fries',
    dietary: 'Non-vegetarian',
    price: 225,
    rating: 4.4,
    deliveryMinutes: 23,
    deliveryTimeLabel: '23 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    isBudgetFriendly: false,
    description:
      'Crunchy spiced chicken fillet burger served with salted fries.',
    servingInfo: 'Burger + medium fries',
  },
  {
    id: 'rajma-chawal-bowl',
    name: 'Punjabi Rajma Chawal',
    restaurant: 'Ghar Ka Swad (Sample)',
    cuisine: 'Indian',
    category: 'Homestyle Meals',
    dietary: 'Vegan',
    price: 99,
    rating: 4.6,
    deliveryMinutes: 19,
    deliveryTimeLabel: '19 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=80',
    isBudgetFriendly: true,
    description:
      'Slow-simmered red kidney beans curry over steamed basmati rice.',
    servingInfo: '420g bowl · Serves 1',
  },
]
