import { useMemo } from 'react'
import type { Day, Trip } from '../types'
import { ActivityItem } from '../components/ActivityItem'
import { DayMap } from '../components/DayMap'
import { BudgetWidgets } from '../components/BudgetWidgets'
import { DayHero } from '../components/DayHero'
import { DayInfo } from '../components/DayInfo'
import { FxRatesBand } from '../components/FxRatesBand'
import { dayHeaderNotes } from '../lib/dayMeta'
import { formatMoneyPair } from '../lib/format'
import { spentByBudget } from '../lib/budgets'
import { placeOf, sortStops } from '../lib/places'
import { BUDGET_LABELS, BUDGET_ORDER } from '../types'
import { MoneyPair } from '../components/MoneyPair'
import { resolveUsdBrlRate } from '../lib/currency'
import { useFxRates } from '../hooks/useFxRates'

type Props = {
  trip: Trip
  day: Day
  onToggle: (dayId: string, stopId: string) => void
}

export function TodayView({ trip, day, onToggle }: Props) {
  const { rates } = useFxRates()
  const usdBrlRate = resolveUsdBrlRate(rates)
  const dayIndex = Math.max(
    0,
    trip.days.findIndex((d) => d.id === day.id),
  )
  const dayExpenses = trip.expenses.filter((e) => e.dayId === day.id)
  const dayTotal = dayExpenses.reduce((s, e) => s + e.amount, 0)
  const byBudget = spentByBudget(dayExpenses)
  const notes = useMemo(() => dayHeaderNotes(day), [day])
  const stops = useMemo(() => sortStops(day.stops), [day.stops])

  return (
    <section className="view today-view">
      <DayHero trip={trip} day={day} dayIndex={dayIndex} dayCount={trip.days.length} />

      <FxRatesBand />

      <BudgetWidgets trip={trip} />

      <section className="band">
        <div className="band__inner">
          <p className="eyebrow">Gasto do dia</p>
          <p className="display-lg">
            <MoneyPair
              amountUsd={dayTotal}
              layout="stack"
              className="money-pair--hero"
              usdBrlRate={usdBrlRate}
            />
          </p>
          <div className="spend-pills">
            {BUDGET_ORDER.filter((id) => byBudget[id] > 0).map((id) => (
              <span key={id} className="hairline-pill">
                {BUDGET_LABELS[id]} {formatMoneyPair(byBudget[id], usdBrlRate)}
              </span>
            ))}
            {!dayExpenses.length ? (
              <span className="muted">Sem gastos ainda.</span>
            ) : null}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="band__inner">
          <h2 className="section-title">Paradas.</h2>
          <div className="activity-stack">
            {stops.map((stop) => (
              <ActivityItem
                key={stop.id}
                stop={stop}
                place={placeOf(trip, stop.placeId)}
                onToggle={() => onToggle(day.id, stop.id)}
              />
            ))}
          </div>
        </div>
      </section>

      <DayInfo notes={notes} />
      <DayMap trip={trip} day={day} />
    </section>
  )
}
