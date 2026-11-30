import { useEffect, useId, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import type { Budget, Day, Expense } from '../types'
import { formatMoney, formatShortDate } from '../lib/format'
import { resolveUsdBrlRate } from '../lib/currency'
import { useFxRates } from '../hooks/useFxRates'
import { MoneyPair } from './MoneyPair'

type Props = {
  budget: Budget
  expenses: Expense[]
  days: Day[]
  spentUsd: number
  onClose: () => void
}

export function BudgetExpenseDialog({
  budget,
  expenses,
  days,
  spentUsd,
  onClose,
}: Props) {
  const { rates } = useFxRates()
  const usdBrlRate = resolveUsdBrlRate(rates)
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  const remainingUsd = budget.limit - spentUsd
  const over = spentUsd > budget.limit

  const dayMap = useMemo(
    () => new Map(days.map((d, i) => [d.id, { day: d, index: i }])),
    [days],
  )

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onCloseRef.current()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  return createPortal(
    <div
      className="budget-dialog-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="budget-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="budget-dialog__handle" aria-hidden />

        <header className="budget-dialog__header">
          <div className="budget-dialog__titles">
            <p className="budget-dialog__eyebrow">Lançamentos</p>
            <h2 id={titleId} className="budget-dialog__title">
              {budget.label}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="icon-btn budget-dialog__close"
            aria-label="Fechar resumo"
            onClick={onClose}
          >
            <X size={20} aria-hidden />
          </button>
        </header>

        <div className="budget-dialog__summary">
          <div className="budget-dialog__stat">
            <span className="budget-dialog__stat-value">
              {formatMoney(spentUsd, 'USD')}
            </span>
            <span className="budget-dialog__stat-label">gasto</span>
          </div>
          <div className="budget-dialog__stat">
            <span
              className={`budget-dialog__stat-value ${over ? 'budget-dialog__stat-value--over' : ''}`}
            >
              {formatMoney(remainingUsd, 'USD')}
            </span>
            <span className="budget-dialog__stat-label">
              {over ? 'acima' : 'resta'}
            </span>
          </div>
          <div className="budget-dialog__stat">
            <span className="budget-dialog__stat-value budget-dialog__stat-value--muted">
              {expenses.length}
            </span>
            <span className="budget-dialog__stat-label">
              {expenses.length === 1 ? 'lançamento' : 'lançamentos'}
            </span>
          </div>
        </div>

        <div className="budget-dialog__body">
          {expenses.length === 0 ? (
            <p className="empty-hint">Nenhum lançamento neste orçamento.</p>
          ) : (
            <ul className="budget-dialog__list">
              {expenses.map((expense) => {
                const entry = dayMap.get(expense.dayId)
                return (
                  <li key={expense.id} className="budget-dialog__item">
                    <div className="budget-dialog__item-main">
                      <p className="budget-dialog__item-title">
                        {expense.description || 'Sem descrição'}
                      </p>
                      <p className="budget-dialog__item-meta">
                        {entry
                          ? `D${entry.index + 1} · ${formatShortDate(entry.day.date)} · ${entry.day.weekday}`
                          : 'Dia não encontrado'}
                      </p>
                    </div>
                    <p className="budget-dialog__item-amount">
                      <MoneyPair
                        amountUsd={expense.amount}
                        layout="stack"
                        usdBrlRate={usdBrlRate}
                      />
                    </p>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
