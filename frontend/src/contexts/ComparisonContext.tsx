import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { ComparedMealItem } from '../types/foodApi'

const STORAGE_KEY = 'swiggy_campus_saver_compared_items_v2'

interface ComparisonContextValue {
  comparedIds: string[]
  comparedItems: ComparedMealItem[]
  toggleCompareItem: (item: ComparedMealItem) => void
  removeCompareId: (id: string) => void
  clearComparison: () => void
  isCompared: (id: string) => boolean
}

const ComparisonContext = createContext<ComparisonContextValue | null>(null)

function readInitialItems(): ComparedMealItem[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is ComparedMealItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as ComparedMealItem).id === 'string' &&
        typeof (item as ComparedMealItem).name === 'string',
    )
  } catch {
    return []
  }
}

export function ComparisonProvider({ children }: { children: ReactNode }) {
  const [comparedItems, setComparedItems] =
    useState<ComparedMealItem[]>(readInitialItems)

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(comparedItems))
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [comparedItems])

  const toggleCompareItem = useCallback((item: ComparedMealItem) => {
    setComparedItems((prev) => {
      const exists = prev.some((existing) => existing.id === item.id)
      if (exists) {
        return prev.filter((existing) => existing.id !== item.id)
      }
      return [...prev, item]
    })
  }, [])

  const removeCompareId = useCallback((id: string) => {
    setComparedItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const clearComparison = useCallback(() => {
    setComparedItems([])
  }, [])

  const comparedIds = useMemo(
    () => comparedItems.map((item) => item.id),
    [comparedItems],
  )

  const isCompared = useCallback(
    (id: string) => comparedIds.includes(id),
    [comparedIds],
  )

  const value = useMemo<ComparisonContextValue>(
    () => ({
      comparedIds,
      comparedItems,
      toggleCompareItem,
      removeCompareId,
      clearComparison,
      isCompared,
    }),
    [
      comparedIds,
      comparedItems,
      toggleCompareItem,
      removeCompareId,
      clearComparison,
      isCompared,
    ],
  )

  return (
    <ComparisonContext.Provider value={value}>
      {children}
    </ComparisonContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useComparison(): ComparisonContextValue {
  const ctx = useContext(ComparisonContext)
  if (!ctx) {
    throw new Error('useComparison must be used within a ComparisonProvider')
  }
  return ctx
}
