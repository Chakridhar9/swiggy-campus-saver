import { ChevronLeft, ChevronRight } from 'lucide-react'

interface HistoryPaginationProps {
  currentPage: number
  totalPages: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
}

export function HistoryPagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: HistoryPaginationProps) {
  if (totalItems === 0) return null

  const startItem = (currentPage - 1) * pageSize + 1
  const endItem = Math.min(totalItems, currentPage * pageSize)

  return (
    <nav
      aria-label="Transaction pagination"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-charcoal/10 bg-brand-white px-4 py-3 shadow-xs"
    >
      <p className="text-xs font-medium text-brand-charcoal/70">
        Showing <span className="font-bold text-brand-charcoal">{startItem}</span>
        –<span className="font-bold text-brand-charcoal">{endItem}</span> of{' '}
        <span className="font-bold text-brand-charcoal">{totalItems}</span>{' '}
        transactions
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="inline-flex items-center gap-1 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 py-1.5 text-xs font-semibold text-brand-charcoal hover:border-brand-orange disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Previous
        </button>

        <span className="px-2 text-xs font-semibold text-brand-charcoal">
          Page {currentPage} of {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="inline-flex items-center gap-1 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 py-1.5 text-xs font-semibold text-brand-charcoal hover:border-brand-orange disabled:cursor-not-allowed disabled:opacity-45"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}
