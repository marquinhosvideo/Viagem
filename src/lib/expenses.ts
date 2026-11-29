import type { Expense, Trip } from '../types'
import { brlToUsd, USD_BRL_RATE } from './currency'

/**
 * Valores ainda em BRL (taxa 5,15) costumam passar de ~US$ 4.000
 * neste app; um gasto real em dólar raramente fica tão alto por item.
 */
const LEGACY_BRL_AMOUNT_FLOOR = 4000

/** Converte gastos legados (BRL @ 5,15) para USD canônico. */
export function migrateExpensesToUsd(trip: Trip): Trip {
  let next: Trip = trip

  if (next.expenseAmountUnit !== 'usd') {
    next = {
      ...next,
      expenseAmountUnit: 'usd',
      expenses: (next.expenses ?? []).map((expense) => ({
        ...expense,
        amount: brlToUsd(expense.amount, USD_BRL_RATE),
      })),
    }
  }

  if (!next.expenseRepairV2) {
    next = {
      ...next,
      expenseRepairV2: true,
      expenses: (next.expenses ?? []).map((expense) =>
        expense.amount >= LEGACY_BRL_AMOUNT_FLOOR
          ? { ...expense, amount: brlToUsd(expense.amount, USD_BRL_RATE) }
          : expense,
      ),
    }
  }

  return next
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
