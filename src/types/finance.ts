export type MonthKey = string // YYYY-MM

export interface BudgetCategory {
  id: string
  name: string
  limit: number
}

export interface Expense {
  id: string
  categoryId: string
  amount: number
  date: string // ISO date
  note?: string
}

export interface QuincenaSlot {
  /** Ej. "Vales", "10 de cada mes". */
  label: string
  amount: number
  /** Fecha esperada de pago (YYYY-MM-DD), vacío si aún no la defines. */
  payDate: string
}

export interface OccasionalIncome {
  id: string
  label: string
  amount: number
  date: string
}

export interface MonthIncomeBreakdown {
  quincena1: QuincenaSlot
  quincena2: QuincenaSlot
  extras: OccasionalIncome[]
}

export interface MonthPlan {
  /** Total del mes (suma de quincenas + extras). */
  income: number
  incomeBreakdown: MonthIncomeBreakdown
  savingsTarget: number
  categories: BudgetCategory[]
  expenses: Expense[]
}

export interface CreditCard {
  id: string
  name: string
  /** Saldo utilizado (deuda actual). */
  balance: number
  /** Línea de crédito autorizada. */
  creditLine: number
  monthlyPayment: number
  color: string
}

export interface MSIPurchase {
  id: string
  cardId: string
  label: string
  totalAmount: number
  months: number
  startMonth: MonthKey
}

export interface FinanceState {
  version: 1
  activeMonth: MonthKey
  months: Record<MonthKey, MonthPlan>
  cards: CreditCard[]
  msiPlans: MSIPurchase[]
  /** Nombres visibles en la barra de secciones (id → etiqueta). */
  tabLabels?: Record<string, string>
}

export interface MonthProjectionRow {
  month: MonthKey
  income: number
  variableSpend: number
  savingsTarget: number
  cardBasePayments: number
  msiPayments: number
  totalOut: number
  surplus: number
  cardBalances: { cardId: string; name: string; balance: number }[]
}