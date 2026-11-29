import type { Expense, Trip } from '../types'
import { sampleTrip } from '../data/sampleTrip'
import { ensureCurrentHotel } from './dayMap'
import { migrateBudgetLimits, normalizeBudgetId } from './budgets'
import { migrateExpensesToUsd } from './expenses'
import { normalizeTips } from './tips'

const STORAGE_KEY = 'roteiro-orlando-2026-v5-expenses-usd'
const LEGACY_KEYS = [
  'roteiro-orlando-2026-v4-paradas',
  'roteiro-orlando-2026-v3-budgets',
  'roteiro-orlando-2026-v2',
]

export function loadTrip(): Trip {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Trip
      if (isNewTripShape(parsed)) return withBudgets(parsed)
    }

    for (const key of LEGACY_KEYS) {
      const legacyRaw = localStorage.getItem(key)
      if (!legacyRaw) continue
      try {
        const parsed = JSON.parse(legacyRaw) as Trip
        if (isNewTripShape(parsed)) {
          const migrated = withBudgets(parsed)
          saveTrip(migrated)
          localStorage.removeItem(key)
          return migrated
        }
      } catch {
        /* tenta a próxima chave */
      }
      localStorage.removeItem(key)
    }

    return withBudgets(structuredClone(sampleTrip))
  } catch {
    return withBudgets(structuredClone(sampleTrip))
  }
}

export function saveTrip(trip: Trip): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trip))
}

export function resetTrip(): Trip {
  const trip = withBudgets(structuredClone(sampleTrip))
  saveTrip(trip)
  return trip
}

function isNewTripShape(value: unknown): value is Trip {
  if (!value || typeof value !== 'object') return false
  const trip = value as Trip & { days?: Array<{ stops?: unknown; activities?: unknown }> }
  if (!Array.isArray(trip.places) || !Array.isArray(trip.days) || !trip.days.length) {
    return false
  }
  return trip.days.every(
    (day) => Array.isArray(day.stops) && !('activities' in day && day.activities),
  )
}

function withBudgets(trip: Trip): Trip {
  const repaired = ensureCurrentHotel(trip)
  const withMeta: Trip = {
    ...repaired,
    currency: 'BRL',
    places: repaired.places ?? [],
    tips: normalizeTips(repaired.tips),
    budgetLimits: migrateBudgetLimits(repaired.budgetLimits),
    expenses: (repaired.expenses ?? []).map(migrateExpense).filter(Boolean) as Expense[],
  }
  return migrateExpensesToUsd(withMeta)
}

function migrateExpense(raw: Expense | Record<string, unknown>): Expense | null {
  const e = raw as Expense & { category?: string }
  const budgetId = normalizeBudgetId(e.budgetId ?? e.category)
  if (!budgetId || typeof e.amount !== 'number') return null
  return {
    id: String(e.id),
    dayId: String(e.dayId),
    budgetId,
    description: String(e.description ?? ''),
    amount: e.amount,
    createdAt: String(e.createdAt ?? new Date().toISOString()),
  }
}
