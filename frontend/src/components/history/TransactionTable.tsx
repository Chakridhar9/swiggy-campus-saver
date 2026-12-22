import { Eye } from 'lucide-react'
import type { ExpenseRecord } from '../../types/budget'

interface TransactionTableProps {
  transactions: ExpenseRecord[]
  onSelectTransaction: (transaction: ExpenseRecord) => void
}

export function TransactionTable({
  transactions,
  onSelectTransaction,
}: TransactionTableProps) {
  return (
    <div className="hidden overflow-x-auto rounded-2xl border border-brand-charcoal/10 bg-brand-white shadow-xs md:block">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-brand-charcoal/10 bg-brand-bg text-xs font-semibold tracking-wide text-brand-charcoal/70 uppercase">
            <th scope="col" className="px-4 py-3.5">
              Date
            </th>
            <th scope="col" className="px-4 py-3.5">
              Expense Title
            </th>
            <th scope="col" className="px-4 py-3.5">
              Restaurant / Merchant
            </th>
            <th scope="col" className="px-4 py-3.5">
              Category
            </th>
            <th scope="col" className="px-4 py-3.5">
              Payment Method
            </th>
            <th scope="col" className="px-4 py-3.5 text-right">
              Amount
            </th>
            <th scope="col" className="px-4 py-3.5">
              Status
            </th>
            <th scope="col" className="px-4 py-3.5 text-right">
              Details
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-brand-charcoal/10 text-xs sm:text-sm">
          {transactions.map((item) => (
            <tr
              key={item.id}
              className="transition-colors hover:bg-brand-bg/60"
            >
              <td className="whitespace-nowrap px-4 py-3.5 text-brand-charcoal/80">
                {item.date}
              </td>
              <td className="px-4 py-3.5 font-semibold text-brand-charcoal">
                {item.title}
              </td>
              <td className="px-4 py-3.5 text-brand-charcoal/75">
                {item.merchant}
              </td>
              <td className="px-4 py-3.5">
                <span className="rounded-full bg-brand-orange/12 px-2.5 py-0.5 text-xs font-semibold text-brand-orange">
                  {item.category}
                </span>
              </td>
              <td className="px-4 py-3.5 text-brand-charcoal/75">
                {item.paymentMethod}
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-right font-bold text-brand-charcoal">
                ₹{item.amount.toLocaleString('en-IN')}
              </td>
              <td className="px-4 py-3.5">
                <span className="inline-flex rounded-full bg-brand-charcoal/8 px-2.5 py-0.5 text-[11px] font-semibold text-brand-charcoal/80">
                  Recorded Expense
                </span>
              </td>
              <td className="px-4 py-3.5 text-right">
                <button
                  type="button"
                  onClick={() => onSelectTransaction(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-brand-charcoal/15 bg-brand-bg px-2.5 py-1.5 text-xs font-semibold text-brand-charcoal hover:border-brand-orange hover:text-brand-orange"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
