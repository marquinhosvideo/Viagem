import assert from 'node:assert/strict'
import { expensesForBudget, spentByBudget } from './budgets.ts'
import type { Expense } from '../types.ts'

const expenses = [
  {
    id: 'a',
    dayId: 'd1',
    budgetId: 'marcos',
    description: 'Camisa',
    amount: 40,
    createdAt: '2026-11-28T10:00:00.000Z',
  },
  {
    id: 'b',
    dayId: 'd1',
    budgetId: 'dielen',
    description: 'Presente',
    amount: 25,
    createdAt: '2026-11-29T10:00:00.000Z',
  },
  {
    id: 'c',
    dayId: 'd2',
    budgetId: 'marcos',
    description: 'Tênis',
    amount: 90,
    createdAt: '2026-11-29T12:00:00.000Z',
  },
  {
    id: 'd',
    dayId: 'd2',
    // legado
    category: 'compras',
    description: 'Lembrança',
    amount: 15,
    createdAt: '2026-11-27T08:00:00.000Z',
  },
] as Array<Expense & { category?: string }>

{
  const spent = spentByBudget(expenses)
  assert.equal(spent.marcos, 130)
  assert.equal(spent.dielen, 25)
  assert.equal(spent.outros, 15)
}

{
  const marcos = expensesForBudget(expenses, 'marcos')
  assert.deepEqual(
    marcos.map((e) => e.id),
    ['c', 'a'],
  )
  assert.equal(expensesForBudget(expenses, 'helena').length, 0)
}

console.log('budgets.test.ts ok')
