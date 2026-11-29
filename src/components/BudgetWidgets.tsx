import type { Trip } from '../types'
import { formatMoney, formatMoneyPair } from '../lib/format'
import { budgetPercent, getBudgets, spentByBudget } from '../lib/budgets'
import { resolveUsdBrlRate } from '../lib/currency'
import { useFxRates } from '../hooks/useFxRates'

type Props = {
  trip: Trip
}

export function BudgetWidgets({ trip }: Props) {
  const { rates } = useFxRates()
  const usdBrlRate = resolveUsdBrlRate(rates)
  const budgets = getBudgets(trip)
  const spent = spentByBudget(trip.expenses)
  const tripTotal = trip.expenses.reduce((s, e) => s + e.amount, 0)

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
                className={`utility-card ${over ? 'utility-card--over' : ''}`}
              >
                <h3 className="utility-card__title">{budget.label}</h3>
                <p
                  className={`utility-card__remaining ${remainingUsd < 0 ? 'utility-card__remaining--over' : ''}`}
                >
                  {formatMoney(remainingUsd, 'USD')}
                  <span>resta</span>
                </p>
                <p className="utility-card__spent">
                  {formatMoney(spentUsd, 'USD')}
                  <span>gasto</span>
                </p>
                <p className="utility-card__budget">
                  {formatMoney(limitUsd, 'USD')}
                  <span>orçamento</span>
                </p>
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
    </section>
  )
}
