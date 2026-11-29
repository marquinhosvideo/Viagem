import { useEffect, useState, type FormEvent } from 'react'
import type { BudgetId, Day, Expense } from '../types'
import { BUDGET_LABELS, BUDGET_ORDER } from '../types'
import { stripEmoji } from '../lib/display'
import { resolveUsdBrlRate, usdToBrl } from '../lib/currency'
import { formatMoney, formatShortDate, parseAmount } from '../lib/format'
import { useFxRates } from '../hooks/useFxRates'

export type ExpenseDraft = {
  dayId: string
  budgetId: BudgetId
  description: string
  amount: number
}

type Props = {
  days: Day[]
  defaultDayId: string
  currency: string
  /** Quando definido, o formulário edita este gasto. */
  initial?: Expense | null
  submitLabel?: string
  title?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onSubmit: (data: ExpenseDraft) => void
  onCancel?: () => void
}

export function ExpenseForm({
  days,
  defaultDayId,
  initial = null,
  submitLabel,
  title,
  open: openProp,
  onOpenChange,
  onSubmit,
  onCancel,
}: Props) {
  const editing = Boolean(initial)
  const { rates } = useFxRates()
  const usdBrlRate = resolveUsdBrlRate(rates)
  const [dayId, setDayId] = useState(initial?.dayId ?? defaultDayId)
  const [budgetId, setBudgetId] = useState<BudgetId>(initial?.budgetId ?? 'marcos')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [amount, setAmount] = useState(
    initial ? String(initial.amount).replace('.', ',') : '',
  )
  const [internalOpen, setInternalOpen] = useState(editing)
  const open = openProp ?? internalOpen

  function setOpen(next: boolean) {
    onOpenChange?.(next)
    if (openProp === undefined) setInternalOpen(next)
  }

  useEffect(() => {
    if (!initial) return
    setDayId(initial.dayId)
    setBudgetId(initial.budgetId)
    setDescription(initial.description)
    setAmount(String(initial.amount).replace('.', ','))
    if (openProp === undefined) setInternalOpen(true)
    else onOpenChange?.(true)
    // Só reidrata quando troca o gasto em edição.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial?.id])

  function resetCreateFields() {
    setDayId(defaultDayId)
    setBudgetId('marcos')
    setDescription('')
    setAmount('')
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const usd = parseAmount(amount)
    const cleanDescription = description.trim()
    if (!cleanDescription || usd <= 0 || usd > 1_000_000) return
    onSubmit({ dayId, budgetId, description: cleanDescription, amount: usd })
    if (!editing) {
      resetCreateFields()
      setOpen(false)
    }
  }

  function handleCancel() {
    if (editing) {
      onCancel?.()
      return
    }
    resetCreateFields()
    setOpen(false)
    onCancel?.()
  }

  const usdPreview = parseAmount(amount)
  const brlPreview = usdPreview > 0 ? usdToBrl(usdPreview, usdBrlRate) : 0

  if (!open && !editing) {
    return (
      <button type="button" className="btn btn--primary" onClick={() => setOpen(true)}>
        Registrar gasto
      </button>
    )
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit}>
      <h3 className="expense-form__title">
        {title ?? (editing ? 'Editar gasto.' : 'Novo gasto.')}
      </h3>

      <div className="field">
        <label htmlFor={`exp-day-${initial?.id ?? 'new'}`}>Dia</label>
        <select
          id={`exp-day-${initial?.id ?? 'new'}`}
          value={dayId}
          onChange={(e) => setDayId(e.target.value)}
        >
          {days.map((day, i) => (
            <option key={day.id} value={day.id}>
              D{i + 1} · {formatShortDate(day.date)} · {stripEmoji(day.dayType)}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <span className="field__label">Orçamento</span>
        <div className="chip-picks">
          {BUDGET_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              className={`option-chip option-chip--compact ${budgetId === id ? 'option-chip--selected' : ''}`}
              onClick={() => setBudgetId(id)}
            >
              <span className="option-chip__label">{BUDGET_LABELS[id]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label htmlFor={`exp-desc-${initial?.id ?? 'new'}`}>Descrição</label>
        <input
          id={`exp-desc-${initial?.id ?? 'new'}`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Almoço, ingressos, Uber"
          maxLength={500}
          required
          autoFocus={editing}
        />
      </div>

      <div className="field">
        <label htmlFor={`exp-amount-${initial?.id ?? 'new'}`}>Valor (US$)</label>
        <input
          id={`exp-amount-${initial?.id ?? 'new'}`}
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          required
        />
        <p className="field__hint">
          Câmbio do dia R${' '}
          {usdBrlRate.toFixed(4).replace('.', ',')}/US$
          {brlPreview > 0 ? ` → ${formatMoney(brlPreview, 'BRL')}` : ''}
        </p>
      </div>

      <div className="expense-form__actions">
        <button type="button" className="btn btn--ghost-pill" onClick={handleCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn--primary">
          {submitLabel ?? (editing ? 'Salvar alterações' : 'Salvar')}
        </button>
      </div>
    </form>
  )
}
