import type { Budget, BudgetId, Expense, Trip } from '../types'
import { BUDGETS } from '../types'

export const DEFAULT_BUDGET_LIMITS_USD = Object.fromEntries(
  BUDGETS.map((b) => [b.id, b.limit]),
) as Record<BudgetId, number>

/** Tetos antigos eram R$ 5.000; a partir desta versão o canônico é USD. */
export function migrateBudgetLimits(
  limits: Trip['budgetLimits'] | undefined,
): Record<BudgetId, number> {
  const legacyBrl =
    limits &&
    limits.marcos === 5000 &&
    limits.dielen === 5000 &&
    limits.helena === 5000 &&
    limits.alimentacao === 5000 &&
    limits.outros === 5000

  if (!limits || legacyBrl) return { ...DEFAULT_BUDGET_LIMITS_USD }

  return {
    ...DEFAULT_BUDGET_LIMITS_USD,
    ...limits,
  }
}

export function getBudgets(trip: Trip): Budget[] {
  const limits = migrateBudgetLimits(trip.budgetLimits)
  return BUDGETS.map((b) => ({
    ...b,
    limit: limits[b.id],
  }))
}

export function spentByBudget(expenses: Expense[]): Record<BudgetId, number> {
  const map = Object.fromEntries(BUDGETS.map((b) => [b.id, 0])) as Record<
    BudgetId,
    number
  >
  for (const e of expenses) {
    const key = normalizeBudgetId(e.budgetId ?? (e as { category?: string }).category)
    if (key) map[key] += e.amount
  }
  return map
}

export function budgetPercent(spent: number, limit: number): number {
  if (limit <= 0) return 0
  return Math.min(999, (spent / limit) * 100)
}

/** Aceita ids novos e categorias antigas do localStorage */
export function normalizeBudgetId(value: unknown): BudgetId | null {
  const key = String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

  const map: Record<string, BudgetId> = {
    marcos: 'marcos',
    dielen: 'dielen',
    helena: 'helena',
    alimentacao: 'alimentacao',
    outros: 'outros',
    // legado
    transporte: 'outros',
    hospedagem: 'outros',
    atividades: 'outros',
    compras: 'outros',
  }
  return map[key] ?? null
}
