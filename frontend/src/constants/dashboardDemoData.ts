import type {
  AiInsightData,
  BudgetProgressData,
  CategorySpendPoint,
  CouponOffer,
  FoodRecommendation,
  OverviewMetric,
  WeeklySpendPoint,
} from '../types/dashboard'

export const DEMO_OVERVIEW_METRICS: OverviewMetric[] = [
  {
    id: 'monthly-budget',
    title: 'Monthly Budget',
    amount: '₹4,000',
    description: 'Allocated campus food allowance',
    tone: 'charcoal',
    iconName: 'wallet',
  },
  {
    id: 'amount-spent',
    title: 'Amount Spent',
    amount: '₹2,450',
    description: '61.3% of monthly budget used',
    tone: 'orange',
    iconName: 'receipt',
  },
  {
    id: 'remaining-budget',
    title: 'Remaining Budget',
    amount: '₹1,550',
    description: 'Available for the rest of the month',
    tone: 'success',
    iconName: 'piggyBank',
  },
  {
    id: 'realised-savings',
    title: 'Realised Savings',
    amount: '₹320',
    description: 'Saved via coupons & value picks',
    tone: 'warning',
    iconName: 'sparkles',
  },
]

export const DEMO_BUDGET_PROGRESS: BudgetProgressData = {
  monthlyBudget: 4000,
  amountSpent: 2450,
  remainingBalance: 1550,
  dailyTarget: 130,
  daysRemaining: 12,
  statusLabel: 'On Track',
}

export const DEMO_WEEKLY_SPENDING: WeeklySpendPoint[] = [
  { day: 'Mon', spent: 115, target: 130 },
  { day: 'Tue', spent: 140, target: 130 },
  { day: 'Wed', spent: 95, target: 130 },
  { day: 'Thu', spent: 125, target: 130 },
  { day: 'Fri', spent: 155, target: 130 },
  { day: 'Sat', spent: 130, target: 130 },
  { day: 'Sun', spent: 110, target: 130 },
]

export const DEMO_CATEGORY_BREAKDOWN: CategorySpendPoint[] = [
  { category: 'Meals & Bowls', amount: 1180, color: '#FC8019' },
  { category: 'Tiffins & Combos', amount: 640, color: '#282C3F' },
  { category: 'Snacks & Chai', amount: 390, color: '#F59E0B' },
  { category: 'Beverages', amount: 240, color: '#16A34A' },
]

export const DEMO_FOOD_RECOMMENDATIONS: FoodRecommendation[] = [
  {
    id: 'veg-rice-bowl',
    name: 'Veg Rice Bowl',
    restaurant: 'Campus Bowl Kitchen (Sample)',
    price: 119,
    rating: 4.4,
    deliveryTime: '22–28 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    badge: 'Budget-friendly',
  },
  {
    id: 'chicken-rice-bowl',
    name: 'Chicken Rice Bowl',
    restaurant: 'Hostel Hub Grill (Sample)',
    price: 139,
    rating: 4.6,
    deliveryTime: '25–30 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=600&q=80',
    badge: 'Budget-friendly',
  },
  {
    id: 'veg-combo',
    name: 'Veg Combo',
    restaurant: 'Annapurna Mess Express (Sample)',
    price: 145,
    rating: 4.3,
    deliveryTime: '20–25 mins',
    imageUrl:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
    badge: 'Budget-friendly',
  },
]

export const DEMO_OFFERS: CouponOffer[] = [
  {
    id: 'offer-30',
    title: '₹30 OFF',
    code: 'CAMPUS30',
    eligibility: 'Valid on orders above ₹129 from participating campus kitchens',
    expiry: 'Demo offer · Valid this week',
    highlight: 'orange',
  },
  {
    id: 'offer-45',
    title: '₹45 OFF',
    code: 'SAVER45',
    eligibility: 'Valid on combo meals above ₹199',
    expiry: 'Demo offer · Ends Sunday',
    highlight: 'warning',
  },
  {
    id: 'offer-free-delivery',
    title: 'Free Delivery',
    code: 'FREEDEL',
    eligibility: 'Zero delivery fee on orders above ₹99 within 2 km',
    expiry: 'Demo offer · Limited student pass',
    highlight: 'success',
  },
]

export const DEMO_AI_INSIGHT: AiInsightData = {
  headline: 'AI Savings Insight',
  message:
    'You have ₹1,550 remaining in your monthly budget. Your current spending is within your daily target.',
  ctaLabel: 'Open AI Assistant',
}
