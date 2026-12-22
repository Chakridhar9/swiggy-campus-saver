import type { MonthlyReportSummary } from '../types/insights'

function escapeCsv(value: string | number): string {
  const str = String(value)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function exportMonthlyReportToCsv(
  report: MonthlyReportSummary,
): { filename: string } {
  const filename = `swiggy-campus-saver-monthly-report-${report.monthKey}.csv`

  const headers = [
    'Month',
    'Total Expenditure (INR)',
    'Total Transactions',
    'Average Transaction (INR)',
    'Highest Spending Category',
    'Budget Utilisation (%)',
    'Verified Savings (INR)',
  ]

  const row = [
    escapeCsv(report.monthLabel),
    escapeCsv(report.totalExpenditure),
    escapeCsv(report.totalTransactions),
    escapeCsv(report.averageTransactionAmount),
    escapeCsv(report.highestSpendingCategory),
    escapeCsv(report.budgetUtilisationPercent),
    escapeCsv(report.verifiedSavings),
  ]

  const csvContent = [headers.join(','), row.join(',')].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  return { filename }
}
