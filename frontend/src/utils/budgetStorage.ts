import {
  DEFAULT_BUDGET_SETTINGS,
  DEMO_EXPENSES,
  EXPENSE_CATEGORIES,
  PAYMENT_METHODS,
} from '../constants/budgetDemoData'
import type { BudgetSettingsData, ExpenseRecord } from '../types/budget'

const SETTINGS_STORAGE_KEY = 'swiggy_campus_saver_budget_settings_v1'
const EXPENSES_STORAGE_KEY = 'swiggy_campus_saver_expenses_v1'
const EXPENSES_UPDATED_EVENT = 'swiggy_campus_saver_expenses_updated'

function isValidSettings(value: unknown): value is BudgetSettingsData {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  const validMonthly =
    typeof record.monthlyBudget === 'number' &&
    Number.isFinite(record.monthlyBudget) &&
    record.monthlyBudget > 0
  const validWeekly =
    record.weeklyTarget === null ||
    (typeof record.weeklyTarget === 'number' &&
      Number.isFinite(record.weeklyTarget) &&
      record.weeklyTarget >= 0)
  return validMonthly && validWeekly
}

function isValidExpense(value: unknown): value is ExpenseRecord {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.title === 'string' &&
    item.title.trim().length > 0 &&
    typeof item.amount === 'number' &&
    Number.isFinite(item.amount) &&
    item.amount > 0 &&
    typeof item.category === 'string' &&
    EXPENSE_CATEGORIES.includes(item.category as ExpenseRecord['category']) &&
    typeof item.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
    typeof item.merchant === 'string' &&
    typeof item.paymentMethod === 'string' &&
    PAYMENT_METHODS.includes(
      item.paymentMethod as ExpenseRecord['paymentMethod'],
    )
  )
}

export function loadBudgetSettings(): BudgetSettingsData {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_BUDGET_SETTINGS
    const parsed: unknown = JSON.parse(raw)
    return isValidSettings(parsed) ? parsed : DEFAULT_BUDGET_SETTINGS
  } catch {
    return DEFAULT_BUDGET_SETTINGS
  }
}

export function saveBudgetSettings(settings: BudgetSettingsData): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

export function loadExpenses(): ExpenseRecord[] {
  try {
    const raw = localStorage.getItem(EXPENSES_STORAGE_KEY)
    if (!raw) return DEMO_EXPENSES
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return DEMO_EXPENSES
    const validItems = parsed.filter(isValidExpense)
    return validItems.length === parsed.length ? validItems : DEMO_EXPENSES
  } catch {
    return DEMO_EXPENSES
  }
}

export function saveExpenses(expenses: ExpenseRecord[]): void {
  try {
    localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses))
    window.dispatchEvent(new CustomEvent(EXPENSES_UPDATED_EVENT))
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

export function subscribeToExpensesUpdates(
  onUpdate: () => void,
): () => void {
  function handleCustomEvent() {
    onUpdate()
  }

  function handleStorageEvent(event: StorageEvent) {
    if (event.key === EXPENSES_STORAGE_KEY || event.key === null) {
      onUpdate()
    }
  }

  window.addEventListener(EXPENSES_UPDATED_EVENT, handleCustomEvent)
  window.addEventListener('storage', handleStorageEvent)

  return () => {
    window.removeEventListener(EXPENSES_UPDATED_EVENT, handleCustomEvent)
    window.removeEventListener('storage', handleStorageEvent)
  }
}

export function resetBudgetSettingsToDefault(): BudgetSettingsData {
  saveBudgetSettings(DEFAULT_BUDGET_SETTINGS)
  return DEFAULT_BUDGET_SETTINGS
}
