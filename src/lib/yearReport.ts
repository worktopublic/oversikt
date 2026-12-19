import { createEmptyMonth, expensesInMonth, totalBudgetLimit } from './defaults'
import type { FinanceState, MonthKey } from '../types/finance'

export function yearFromMonthKey(key: MonthKey): number {
  return Number(key.split('-')[0])
}

export function monthsInYear(year: number): MonthKey[] {
  return Array.from(
    { length: 12 },
    (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`,
  )
}

export function availableYears(state: FinanceState): number[] {
  const set = new Set<number>()
  for (const key of Object.keys(state.months)) {
    set.add(yearFromMonthKey(key))
  }
  set.add(yearFromMonthKey(state.activeMonth))
  return [...set].sort((a, b) => b - a)
}

export interface YearMonthRow {
  monthKey: MonthKey
  monthShort: string
  income: number
  spent: number
  budgetPlan: number
  savingsTarget: number
  deltaIncomeVsSpent: number
}

export interface YearReport {
  year: number
  rows: YearMonthRow[]
  totals: {
    income: number
    spent: number
    budgetPlan: number
    savingsTarget: number
  }
  maxBar: number
}

export function buildYearReport(state: FinanceState, year: number): YearReport {
  const rows = monthsInYear(year).map((monthKey) => {
    const plan = state.months[monthKey] ?? createEmptyMonth()
    const spent = expensesInMonth(plan, monthKey)
    const income = plan.income
    const budgetPlan = totalBudgetLimit(plan)
    const d = new Date(year, Number(monthKey.split('-')[1]) - 1, 1)
    const monthShort = d.toLocaleDateString('es-MX', { month: 'short' })

    return {
      monthKey,
      monthShort,
      income,
      spent,
      budgetPlan,
      savingsTarget: plan.savingsTarget,
      deltaIncomeVsSpent: income - spent,
    }
  })

  const totals = rows.reduce(
    (acc, r) => ({
      income: acc.income + r.income,
      spent: acc.spent + r.spent,
      budgetPlan: acc.budgetPlan + r.budgetPlan,
      savingsTarget: acc.savingsTarget + r.savingsTarget,
    }),
    { income: 0, spent: 0, budgetPlan: 0, savingsTarget: 0 },
  )

  const maxBar = Math.max(1, ...rows.flatMap((r) => [r.income, r.spent]))

  return { year, rows, totals, maxBar }
}