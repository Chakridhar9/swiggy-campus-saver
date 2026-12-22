import type {
  BudgetSettingsData,
  ExpenseCategory,
  ExpenseRecord,
  PaymentMethod,
} from '../types/budget'

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snacks',
  'Beverages',
  'Other',
]

export const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Debit Card',
  'Credit Card',
  'Cash',
  'Campus Wallet',
]

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Breakfast: '#F59E0B',
  Lunch: '#FC8019',
  Dinner: '#282C3F',
  Snacks: '#16A34A',
  Beverages: '#3B82F6',
  Other: '#8B5CF6',
}

export const DEFAULT_BUDGET_SETTINGS: BudgetSettingsData = {
  monthlyBudget: 4000,
  weeklyTarget: 1000,
}

function formatOffsetDate(daysAgo: number): string {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  return date.toISOString().slice(0, 10)
}

export const DEMO_EXPENSES: ExpenseRecord[] = [
  {
    id: 'exp-1',
    title: 'Masala Dosa & Filter Coffee',
    amount: 120,
    category: 'Breakfast',
    date: formatOffsetDate(0),
    merchant: 'Dakshin Tiffin House (Sample)',
    paymentMethod: 'UPI',
    description: 'Morning breakfast before 9 AM lecture',
  },
  {
    id: 'exp-2',
    title: 'Veg Rice Bowl & Buttermilk',
    amount: 280,
    category: 'Lunch',
    date: formatOffsetDate(1),
    merchant: 'Campus Bowl Kitchen (Sample)',
    paymentMethod: 'UPI',
    description: 'Combo meal with friend',
  },
  {
    id: 'exp-3',
    title: 'Chicken Tikka Bowl',
    amount: 340,
    category: 'Dinner',
    date: formatOffsetDate(1),
    merchant: 'Hostel Hub Grill (Sample)',
    paymentMethod: 'Debit Card',
  },
  {
    id: 'exp-4',
    title: 'Paneer Kathi Roll & Chai',
    amount: 180,
    category: 'Snacks',
    date: formatOffsetDate(2),
    merchant: 'Night Canteen Wraps (Sample)',
    paymentMethod: 'Campus Wallet',
    description: 'Evening study break snack',
  },
  {
    id: 'exp-5',
    title: 'Cold Coffee & Lemon Soda',
    amount: 110,
    category: 'Beverages',
    date: formatOffsetDate(3),
    merchant: 'Campus Brews (Sample)',
    paymentMethod: 'UPI',
  },
  {
    id: 'exp-6',
    title: 'Hyderabadi Chicken Biryani Combo',
    amount: 420,
    category: 'Dinner',
    date: formatOffsetDate(3),
    merchant: 'Nizam Spice Pot (Sample)',
    paymentMethod: 'UPI',
    description: 'Weekend hostel dinner treat',
  },
  {
    id: 'exp-7',
    title: 'Student Veg Mini Thali (x2)',
    amount: 260,
    category: 'Lunch',
    date: formatOffsetDate(4),
    merchant: 'Annapurna Mess Express (Sample)',
    paymentMethod: 'Cash',
  },
  {
    id: 'exp-8',
    title: 'Samosa Chaat & Mango Shake',
    amount: 195,
    category: 'Snacks',
    date: formatOffsetDate(5),
    merchant: 'Gate 2 Chaat Corner (Sample)',
    paymentMethod: 'UPI',
  },
  {
    id: 'exp-9',
    title: 'Punjabi Rajma Chawal & Lassi',
    amount: 310,
    category: 'Lunch',
    date: formatOffsetDate(6),
    merchant: 'Ghar Ka Swad (Sample)',
    paymentMethod: 'Debit Card',
  },
  {
    id: 'exp-10',
    title: 'Late Night Hostel Snacks',
    amount: 235,
    category: 'Other',
    date: formatOffsetDate(6),
    merchant: 'Hostel Tuck Shop (Sample)',
    paymentMethod: 'Campus Wallet',
  },
]
