import type { MonthKey, MonthPlan } from '../types/finance'
import {
  defaultBudgetLines,
  normalizeMonthPlan,
  spentByLine,
  totalMonthlyBudget,
} from './budget'
import { defaultIncomeBreakdown, syncPlanIncome } from './income'

export function createEmptyMonth(): MonthPlan {
  const incomeBreakdown = defaultIncomeBreakdown()
  const budgetLines = defaultBudgetLines()
  const base: MonthPlan = {
    income: 0,
    incomeBreakdown,
    savingsTarget: 0,
    budgetLines,
    expenses: [],
  }
  return syncPlanIncome(normalizeMonthPlan(base))
}

export function expensesInMonth(plan: MonthPlan, monthKey: MonthKey): number {
  return plan.expenses
    .filter((e) => e.date.startsWith(monthKey))
    .reduce((s, e) => s + e.amount, 0)
}

export function spentByCategory(plan: MonthPlan, monthKey: MonthKey) {
  return spentByLine(plan, monthKey)
}

export function totalBudgetLimit(plan: MonthPlan): number {
  return totalMonthlyBudget(plan)
}

export { normalizeMonthPlan }