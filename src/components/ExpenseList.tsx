import { Pencil, Trash2 } from 'lucide-react'
import type { Day, Expense } from '../types'
import { BUDGET_LABELS } from '../types'
import { formatShortDate } from '../lib/format'
import { resolveUsdBrlRate } from '../lib/currency'
import { useFxRates } from '../hooks/useFxRates'
import { MoneyPair } from './MoneyPair'
import { ExpenseForm, type ExpenseDraft } from './ExpenseForm'

type Props = {
  expenses: Expense[]
  days: Day[]
  currency: string
  editingId: string | null
  onEdit: (id: string | null) => void
  onUpdate: (id: string, data: ExpenseDraft) => void | Promise<void>
  onRemove: (id: string) => void
}

export function ExpenseList({
  expenses,
  days,
  currency,
  editingId,
  onEdit,
  onUpdate,
  onRemove,
}: Props) {
  const { rates } = useFxRates()
  const usdBrlRate = resolveUsdBrlRate(rates)

  if (!expenses.length) {
    return <p className="empty-hint">Nenhum gasto neste filtro.</p>
  }

  const dayMap = new Map(days.map((d, i) => [d.id, { day: d, index: i }]))

  return (
    <ul className="expense-list">
      {expenses.map((expense) => {
        if (editingId === expense.id) {
          return (
            <li key={expense.id} className="expense-item expense-item--editing">
              <ExpenseForm
                days={days}
                defaultDayId={expense.dayId}
                currency={currency}
                initial={expense}
                onSubmit={(data) => {
                  void onUpdate(expense.id, data)
                  onEdit(null)
                }}
                onCancel={() => onEdit(null)}
              />
            </li>
          )
        }

        const entry = dayMap.get(expense.dayId)
        return (
          <li key={expense.id} className="expense-item">
            <div className="expense-item__main">
              <p className="expense-item__title">{expense.description}</p>
              <p className="expense-item__meta">
                {BUDGET_LABELS[expense.budgetId]}
                {entry
                  ? ` · D${entry.index + 1} · ${formatShortDate(entry.day.date)}`
                  : ''}
              </p>
            </div>
            <p className="expense-item__amount">
              <MoneyPair
                amountUsd={expense.amount}
                layout="stack"
                usdBrlRate={usdBrlRate}
              />
            </p>
            <div className="expense-item__actions">
              <button
                type="button"
                className="icon-btn"
                aria-label={`Editar ${expense.description}`}
                title="Editar"
                onClick={() => onEdit(expense.id)}
              >
                <Pencil size={18} aria-hidden />
              </button>
              <button
                type="button"
                className="icon-btn icon-btn--danger"
                aria-label={`Remover ${expense.description}`}
                title="Remover"
                onClick={() => onRemove(expense.id)}
              >
                <Trash2 size={18} aria-hidden />
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
