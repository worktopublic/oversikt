import type { MonthIncomeBreakdown, MonthPlan, QuincenaSlot } from '../types/finance'

export function defaultIncomeBreakdown(): MonthIncomeBreakdown {
  return {
    quincena1: { amount: 0, payDate: '' },
    quincena2: { amount: 0, payDate: '' },
    extras: [],
  }
}

export function incomeFromBreakdown(b: MonthIncomeBreakdown): number {
  const extras = b.extras.reduce((s, e) => s + (e.amount || 0), 0)
  return (b.quincena1.amount || 0) + (b.quincena2.amount || 0) + extras
}

export function ensureIncomeBreakdown(
  plan: MonthPlan,
): MonthIncomeBreakdown {
  if (plan.incomeBreakdown) {
    return {
      ...plan.incomeBreakdown,
      quincena1: { ...plan.incomeBreakdown.quincena1 },
      quincena2: { ...plan.incomeBreakdown.quincena2 },
      extras: plan.incomeBreakdown.extras.map((e) => ({ ...e })),
    }
  }
  const total = plan.income ?? 0
  if (total <= 0) return defaultIncomeBreakdown()
  return {
    quincena1: { amount: total / 2, payDate: '' },
    quincena2: { amount: total / 2, payDate: '' },
    extras: [],
  }
}

export function syncPlanIncome(plan: MonthPlan): MonthPlan {
  const incomeBreakdown = ensureIncomeBreakdown(plan)
  return {
    ...plan,
    incomeBreakdown,
    income: incomeFromBreakdown(incomeBreakdown),
  }
}

export function updateQuincena(
  plan: MonthPlan,
  which: 'quincena1' | 'quincena2',
  patch: Partial<QuincenaSlot>,
): MonthPlan {
  const incomeBreakdown = ensureIncomeBreakdown(plan)
  return syncPlanIncome({
    ...plan,
    incomeBreakdown: {
      ...incomeBreakdown,
      [which]: { ...incomeBreakdown[which], ...patch },
    },
  })
}