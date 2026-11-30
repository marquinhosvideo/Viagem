import type { Budget, BudgetId, Expense, Trip } from '../types'
import { BUDGETS } from '../types'

export const DEFAULT_BUDGET_LIMITS_USD = Object.fromEntries(
  BUDGETS.map((b) => [b.id, b.limit]),
) as Record<BudgetId, number>

/** Normaliza tetos legados e aplica os valores fixos atuais em USD. */
export function migrateBudgetLimits(
  _limits?: Trip['budgetLimits'],
): Record<BudgetId, number> {
  // Orçamentos são fixos no app (não vêm mais de overrides antigos).
  return { ...DEFAULT_BUDGET_LIMITS_USD }
}

export function getBudgets(_trip?: Trip): Budget[] {
  return BUDGETS.map((b) => ({ ...b }))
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

/** Lançamentos de um orçamento, mais recentes primeiro. */
export function expensesForBudget(
  expenses: Expense[],
  budgetId: BudgetId,
): Expense[] {
  return expenses
    .filter(
      (e) =>
        normalizeBudgetId(e.budgetId ?? (e as { category?: string }).category) ===
        budgetId,
    )
    .slice()
    .sort((a, b) => {
      const byCreated = b.createdAt.localeCompare(a.createdAt)
      if (byCreated !== 0) return byCreated
      return b.id.localeCompare(a.id)
    })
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
