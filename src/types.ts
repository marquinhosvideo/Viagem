/** Orçamentos acompanhados no topo — tetos canônicos em USD. */
export type BudgetId = 'marcos' | 'dielen' | 'helena' | 'alimentacao' | 'outros'

export type Budget = {
  id: BudgetId
  label: string
  /** Teto canônico em USD (o R$ equivalente usa o câmbio do dia). */
  limit: number
}

export const BUDGETS: Budget[] = [
  { id: 'marcos', label: 'Marcos', limit: 1600 },
  { id: 'dielen', label: 'Dielen', limit: 1000 },
  { id: 'helena', label: 'Helena', limit: 1000 },
  { id: 'alimentacao', label: 'Alimentação', limit: 1700 },
  { id: 'outros', label: 'Outros', limit: 300 },
]

export const BUDGET_LABELS: Record<BudgetId, string> = {
  marcos: 'Marcos',
  dielen: 'Dielen',
  helena: 'Helena',
  alimentacao: 'Alimentação',
  outros: 'Outros',
}

export const BUDGET_ORDER: BudgetId[] = BUDGETS.map((b) => b.id)

/** @deprecated use BudgetId — mantido para leitura de dados antigos */
export type ExpenseCategory = BudgetId

/** Slug sem acento; a UI exibe o rótulo com acento. */
export type PlaceCategory =
  | 'hotel'
  | 'alimentacao'
  | 'compras'
  | 'lazer'
  | 'transporte'

export type StopStatus = 'fixo' | 'opcional'

/** Local físico único (sem duplicatas). */
export type Place = {
  id: string
  name: string
  /** null quando o endereço ainda não foi preenchido */
  address?: string | null
  category: PlaceCategory
  lat?: number | null
  lng?: number | null
}

/** Parada ordenada do dia — aponta para um local. */
export type Stop = {
  id: string
  /** Sequência global na viagem (1..n) */
  seq: number
  /** Ordem dentro do dia (1..n) */
  orderInDay: number
  placeId: string
  status: StopStatus
  note?: string | null
  done: boolean
}

export type Day = {
  id: string
  date: string
  weekday: string
  /** Tipo do dia (ex.: Parque, Compras) */
  dayType: string
  driveFromHotel?: string | null
  kidNotes?: string | null
  notes?: string | null
  stops: Stop[]
}

export type Expense = {
  id: string
  dayId: string
  /** Em qual orçamento o gasto conta */
  budgetId: BudgetId
  description: string
  /**
   * Valor canônico em USD (o que foi digitado / lido da nota).
   * O R$ equivalente na UI usa o câmbio do dia.
   */
  amount: number
  createdAt: string
}

/** Dica de produto ou serviço para pesquisar/consumir na viagem. */
export type Tip = {
  id: string
  tema: string
  texto: string
  /** URL https ou data: — foto opcional do produto/serviço */
  photoUrl?: string | null
  /** Link para pesquisar (loja, site, Maps…) */
  link?: string | null
}

export type Hotel = {
  name: string
  address: string
}

export type Trip = {
  name: string
  destination: string
  startDate: string
  endDate: string
  currency: string
  /** Catálogo único de locais da viagem */
  places: Place[]
  days: Day[]
  expenses: Expense[]
  tips?: Tip[]
  /** Ponto de partida dos deslocamentos do dia. */
  hotel?: Hotel
  /** Overrides opcionais dos tetos (USD) — senão usa BUDGETS */
  budgetLimits?: Partial<Record<BudgetId, number>>
  /**
   * Unidade dos `expenses[].amount`.
   * Legado sem o campo = BRL (taxa fixa 5,15); após migração = USD.
   */
  expenseAmountUnit?: 'brl' | 'usd'
  /** Correção pontual de gastos ainda em BRL após o flag usd. */
  expenseRepairV2?: boolean
}

export type TabId =
  | 'hoje'
  | 'roteiro'
  | 'gastos'
  | 'locais'
  | 'dicas'
  | 'parques'
  | 'importar'

/** Compat: labels antigos de categoria → orçamento */
export const CATEGORY_LABELS = BUDGET_LABELS
export const CATEGORY_ORDER = BUDGET_ORDER

export const PLACE_CATEGORY_LABELS: Record<PlaceCategory, string> = {
  hotel: 'Hotel',
  alimentacao: 'Alimentação',
  compras: 'Compras',
  lazer: 'Lazer',
  transporte: 'Transporte',
}

export const PLACE_CATEGORY_ORDER: PlaceCategory[] = [
  'hotel',
  'alimentacao',
  'compras',
  'lazer',
  'transporte',
]
