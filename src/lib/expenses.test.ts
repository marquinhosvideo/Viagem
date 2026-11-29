import assert from 'node:assert/strict'
import { migrateExpensesToUsd } from './expenses.ts'
import type { Trip } from '../types.ts'

{
  const trip = {
    expenseAmountUnit: undefined,
    expenses: [
      {
        id: 'exp-1',
        dayId: 'd1',
        budgetId: 'marcos',
        description: 'Teste',
        amount: 5474.45,
        createdAt: '2026-11-29T00:00:00.000Z',
      },
    ],
  } as Trip

  const migrated = migrateExpensesToUsd(trip)
  assert.equal(migrated.expenseAmountUnit, 'usd')
  assert.equal(migrated.expenses[0].amount, 1063)
}

{
  const trip = {
    expenseAmountUnit: 'usd',
    expenseRepairV2: true,
    expenses: [
      {
        id: 'exp-1',
        dayId: 'd1',
        budgetId: 'marcos',
        description: 'Teste',
        amount: 1063,
        createdAt: '2026-11-29T00:00:00.000Z',
      },
    ],
  } as Trip

  const again = migrateExpensesToUsd(trip)
  assert.equal(again.expenses[0].amount, 1063)
}

{
  const trip = {
    expenseAmountUnit: 'usd',
    expenses: [
      {
        id: 'exp-1',
        dayId: 'd1',
        budgetId: 'marcos',
        description: 'Legado BRL',
        amount: 5474.45,
        createdAt: '2026-11-29T00:00:00.000Z',
      },
    ],
  } as Trip

  const repaired = migrateExpensesToUsd(trip)
  assert.equal(repaired.expenseRepairV2, true)
  assert.equal(repaired.expenses[0].amount, 1063)
}
