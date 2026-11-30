import { useState } from 'react'
import type { BudgetId, Trip } from '../types'
import { formatMoney, formatMoneyPair } from '../lib/format'
import {
  budgetPercent,
  expensesForBudget,
  getBudgets,
  spentByBudget,
} from '../lib/budgets'
import { resolveUsdBrlRate } from '../lib/currency'
import { useFxRates } from '../hooks/useFxRates'
import { BudgetExpenseDialog } from './BudgetExpenseDialog'

type Props = {
  trip: Trip
}

export function BudgetWidgets({ trip }: Props) {
  const { rates } = useFxRates()
  const usdBrlRate = resolveUsdBrlRate(rates)
  const budgets = getBudgets(trip)
  const spent = spentByBudget(trip.expenses)
  const tripTotal = trip.expenses.reduce((s, e) => s + e.amount, 0)
  const [openBudgetId, setOpenBudgetId] = useState<BudgetId | null>(null)

  const openBudget = openBudgetId
    ? budgets.find((b) => b.id === openBudgetId) ?? null
    : null

  const openExpenses = openBudget
    ? expensesForBudget(trip.expenses, openBudget.id)
    : []

  return (
    <section className="band band--parchment">
      <div className="band__inner">
        <div className="budget-widgets__head">
          <h2 className="section-title">Orçamentos.</h2>
          <p className="section-sub">
            {formatMoneyPair(tripTotal, usdBrlRate)} gastos · valores em US$
          </p>
        </div>
        <div className="budget-widgets__grid">
          {budgets.map((budget) => {
            const spentUsd = spent[budget.id] ?? 0
            const limitUsd = budget.limit
            const remainingUsd = limitUsd - spentUsd
            const pct = budgetPercent(spentUsd, limitUsd)
            const over = spentUsd > limitUsd
            return (
              <article
                key={budget.id}
                className={`utility-card utility-card--button ${over ? 'utility-card--over' : ''}`}
                role="button"
                tabIndex={0}
                aria-haspopup="dialog"
                aria-label={`Ver lançamentos de ${budget.label}`}
                onClick={() => setOpenBudgetId(budget.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setOpenBudgetId(budget.id)
                  }
                }}
              >
                <div className="utility-card__head">
                  <h3 className="utility-card__title">{budget.label}</h3>
                  <p
                    className={`utility-card__pct ${over ? 'utility-card__pct--over' : ''}`}
                    aria-label={`${Math.round(pct)}% do orçamento consumido`}
                  >
                    {Math.round(pct)}%
                  </p>
                </div>
                <div
                  className={`utility-card__row utility-card__row--remain ${remainingUsd < 0 ? 'utility-card__row--over' : ''}`}
                >
                  <span className="utility-card__value">
                    {formatMoney(remainingUsd, 'USD')}
                  </span>
                  <span className="utility-card__label">resta</span>
                </div>
                <div className="utility-card__row">
                  <span className="utility-card__value utility-card__value--spent">
                    {formatMoney(spentUsd, 'USD')}
                  </span>
                  <span className="utility-card__label">gasto</span>
                </div>
                <div className="utility-card__row">
                  <span className="utility-card__value utility-card__value--budget">
                    {formatMoney(limitUsd, 'USD')}
                  </span>
                  <span className="utility-card__label">orçamento</span>
                </div>
                <div className="utility-card__track" aria-hidden>
                  <div
                    className="utility-card__fill"
                    style={{
                      width: `${Math.min(100, pct)}%`,
                      background: over ? 'var(--color-ink)' : 'var(--color-primary)',
                    }}
                  />
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {openBudget ? (
        <BudgetExpenseDialog
          budget={openBudget}
          expenses={openExpenses}
          days={trip.days}
          spentUsd={spent[openBudget.id] ?? 0}
          onClose={() => setOpenBudgetId(null)}
        />
      ) : null}
    </section>
  )
}
