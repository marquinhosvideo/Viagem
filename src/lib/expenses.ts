import type { Expense, Trip } from '../types'
import { brlToUsd, USD_BRL_RATE } from './currency'

/** Converte gastos legados (BRL @ 5,15) para USD canônico, uma vez. */
export function migrateExpensesToUsd(trip: Trip): Trip {
  if (trip.expenseAmountUnit === 'usd') {
    return trip
  }

  return {
    ...trip,
    expenseAmountUnit: 'usd',
    expenses: (trip.expenses ?? []).map((expense) => ({
      ...expense,
      amount: brlToUsd(expense.amount, USD_BRL_RATE),
    })),
  }
}

export function normalizeExpense(raw: unknown): Expense | null {
  if (!raw || typeof raw !== 'object') return null
  const e = raw as Expense & { category?: string }
  if (typeof e.amount !== 'number' || !Number.isFinite(e.amount) || e.amount < 0) {
    return null
  }
  return {
    id: String(e.id),
    dayId: String(e.dayId),
    budgetId: e.budgetId,
    description: String(e.description ?? ''),
    amount: e.amount,
    createdAt: String(e.createdAt ?? new Date().toISOString()),
  }
}
