import { useEffect, useState } from 'react'
import type { ExpenseRecord } from '../types/budget'
import {
  loadExpenses,
  subscribeToExpensesUpdates,
} from '../utils/budgetStorage'

export function useSyncedExpenses(): ExpenseRecord[] {
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(loadExpenses)

  useEffect(() => {
    return subscribeToExpensesUpdates(() => {
      setExpenses(loadExpenses())
    })
  }, [])

  return expenses
}
