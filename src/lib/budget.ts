import type {
  BudgetGroup,
  BudgetLine,
  BudgetLineSeed,
  Expense,
  MonthPlan,
} from '../types/finance'
import { categoryId } from './categories'
import { syncPlanIncome } from './income'
import { EXCEL_BUDGET_LINE_SEEDS } from './nominaTemplate'

export function lineId(category: string, detail: string): string {
  return `line-${categoryId(category)}-${categoryId(detail)}`
}

export function seedsToBudgetLines(seeds: BudgetLineSeed[]): BudgetLine[] {
  return seeds.map((s) => ({
    id: lineId(s.category, s.detail),
    category: s.category,
    detail: s.detail,
    monthly: s.monthly,
    group: s.group,
  }))
}

export function defaultBudgetLines(): BudgetLine[] {
  return seedsToBudgetLines(EXCEL_BUDGET_LINE_SEEDS)
}

export function ensureBudgetLines(plan: MonthPlan): BudgetLine[] {
  if (plan.budgetLines?.length) return plan.budgetLines
  if (plan.categories?.length) {
    return plan.categories.map((c) => ({
      id: c.id,
      category: c.name,
      detail: c.name,
      monthly: c.limit,
      group: inferGroup(c.name),
    }))
  }
  return defaultBudgetLines()
}

function inferGroup(categoryName: string): BudgetGroup {
  const n = categoryName.toLowerCase()
  if (n.includes('tarjeta') || n.includes('deuda')) return 'deuda'
  if (n.includes('ahorro') || n.includes('aportac')) return 'ahorros'
  if (n.includes('entreten') || n.includes('suscrip')) return 'deseos'
  return 'necesidades'
}

export function totalMonthlyBudget(plan: MonthPlan): number {
  return ensureBudgetLines(plan).reduce((s, l) => s + (l.monthly || 0), 0)
}

export function spentByLine(
  plan: MonthPlan,
  monthKey: string,
): Record<string, number> {
  const map: Record<string, number> = {}
  for (const e of plan.expenses) {
    if (!e.date.startsWith(monthKey)) continue
    map[e.lineId] = (map[e.lineId] ?? 0) + e.amount
  }
  return map
}

export function spentByCategoryRollup(
  plan: MonthPlan,
  monthKey: string,
): Record<string, number> {
  const byLine = spentByLine(plan, monthKey)
  const map: Record<string, number> = {}
  for (const line of ensureBudgetLines(plan)) {
    const add = byLine[line.id] ?? 0
    if (add === 0) continue
    map[line.category] = (map[line.category] ?? 0) + add
  }
  return map
}

export function monthlyByCategory(plan: MonthPlan): Record<string, number> {
  const map: Record<string, number> = {}
  for (const line of ensureBudgetLines(plan)) {
    map[line.category] = (map[line.category] ?? 0) + (line.monthly || 0)
  }
  return map
}

export function savingsTargetFromLines(plan: MonthPlan): number {
  return ensureBudgetLines(plan)
    .filter((l) => l.group === 'ahorros')
    .reduce((s, l) => s + (l.monthly || 0), 0)
}

export function normalizeExpenses(plan: MonthPlan): Expense[] {
  const lines = ensureBudgetLines(plan)
  const firstLineId = lines[0]?.id ?? 'line-otros'
  return plan.expenses.map((e) => {
    if (e.lineId) return e
    const legacyId = e.categoryId
    let lineId = firstLineId
    if (legacyId) {
      const hit =
        lines.find((l) => l.id === legacyId) ??
        lines.find((l) => l.category === legacyId)
      if (hit) lineId = hit.id
    }
    return { ...e, lineId }
  })
}

export function normalizeMonthPlan(plan: MonthPlan): MonthPlan {
  const budgetLines = ensureBudgetLines(plan)
  const expenses = normalizeExpenses({ ...plan, budgetLines })
  const savingsTarget =
    plan.savingsTarget > 0 ? plan.savingsTarget : savingsTargetFromLines(plan)
  const { categories: _c, ...rest } = plan
  return syncPlanIncome({ ...rest, budgetLines, expenses, savingsTarget })
}