import type { MonthKey, MonthPlan, BudgetCategory } from '../types/finance'
import { CATEGORY_NAMES, categoryId } from './categories'
import { defaultIncomeBreakdown } from './income'

export function defaultCategories(): BudgetCategory[] {
  return CATEGORY_NAMES.map((name) => ({
    id: categoryId(name),
    name,
    limit: 0,
  }))
}

export function createEmptyMonth(): MonthPlan {
  const incomeBreakdown = defaultIncomeBreakdown()
  return {
    income: 0,
    incomeBreakdown,
    savingsTarget: 0,
    categories: defaultCategories(),
    expenses: [],
  }
}

export function expensesInMonth(plan: MonthPlan, monthKey: MonthKey): number {
  return plan.expenses
    .filter((e) => e.date.startsWith(monthKey))
    .reduce((s, e) => s + e.amount, 0)
}

export function spentByCategory(
  plan: MonthPlan,
  monthKey: MonthKey,
): Record<string, number> {
  const map: Record<string, number> = {}
  for (const e of plan.expenses) {
    if (!e.date.startsWith(monthKey)) continue
    map[e.categoryId] = (map[e.categoryId] ?? 0) + e.amount
  }
  return map
}

export function totalBudgetLimit(plan: MonthPlan): number {
  return plan.categories.reduce((s, c) => s + c.limit, 0)
}