import type { ExpenseRecord } from '../types/budget'

function escapeCsvField(value: string | number | undefined): string {
  const str = value === undefined ? '' : String(value)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function exportTransactionsToCsv(
  transactions: ExpenseRecord[],
): { exportedCount: number; filename: string } {
  const today = new Date().toISOString().slice(0, 10)
  const filename = `swiggy-campus-saver-spending-history-${today}.csv`

  if (transactions.length === 0) {
    return { exportedCount: 0, filename }
  }

  const headers = [
    'Transaction ID',
    'Date',
    'Expense Title',
    'Restaurant / Merchant',
    'Category',
    'Payment Method',
    'Amount (INR)',
    'Description',
  ]

  const rows = transactions.map((item) =>
    [
      escapeCsvField(item.id),
      escapeCsvField(item.date),
      escapeCsvField(item.title),
      escapeCsvField(item.merchant),
      escapeCsvField(item.category),
      escapeCsvField(item.paymentMethod),
      escapeCsvField(item.amount),
      escapeCsvField(item.description ?? ''),
    ].join(','),
  )

  const csvContent = [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  return { exportedCount: transactions.length, filename }
}
