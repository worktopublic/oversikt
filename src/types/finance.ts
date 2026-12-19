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

export interface MonthPlan {
  income: number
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