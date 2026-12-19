import { expensesInMonth, spentByCategory, totalBudgetLimit } from './defaults'
import { money } from './format'
import { addMonths } from './month'
import type { FinanceState, MonthPlan } from '../types/finance'

export type SummaryAlert = { level: 'warn' | 'danger'; message: string }

export function activeMsiTotal(state: FinanceState, month: string): number {
  return state.msiPlans
    .filter((p) => {
      const end = addMonths(p.startMonth, p.months - 1)
      return month >= p.startMonth && month <= end
    })
    .reduce((s, p) => s + (p.months > 0 ? p.totalAmount / p.months : 0), 0)
}

export function computeMonthSummary(state: FinanceState, plan: MonthPlan) {
  const month = state.activeMonth
  const spent = expensesInMonth(plan, month)
  const planTotal = totalBudgetLimit(plan)
  const byCat = spentByCategory(plan, month)
  const cardPay = state.cards.reduce((s, c) => s + c.monthlyPayment, 0)
  const msiNow = activeMsiTotal(state, month)

  const pagosFijos = plan.savingsTarget + cardPay + msiNow

  /** Si cumples cada rubro del presupuesto + ahorro + tarjetas + MSI. */
  const disponibleSegunPlan = plan.income - planTotal - pagosFijos

  /** Ingreso menos lo ya salido (gastos registrados + ahorro meta + tarjetas + MSI). */
  const efectivoLibreHoy = plan.income - spent - pagosFijos

  /** Cuánto aún puedes gastar dentro de los topes por categoría. */
  const restanteEnCategorias = plan.categories.reduce(
    (s, c) => s + Math.max(0, c.limit - (byCat[c.id] ?? 0)),
    0,
  )

  const chartRows = plan.categories
    .map((c) => ({
      name: c.name,
      spent: byCat[c.id] ?? 0,
      limit: c.limit,
    }))
    .filter((r) => r.spent > 0 || r.limit > 0)
    .sort((a, b) => b.spent - a.spent)

  const maxChart = Math.max(
    1,
    ...chartRows.map((r) => Math.max(r.spent, r.limit)),
  )

  const alerts: SummaryAlert[] = []

  if (plan.income <= 0) {
    alerts.push({
      level: 'warn',
      message: 'Registra tus ingresos del mes en la pestaña Presupuesto.',
    })
  }

  if (planTotal + pagosFijos > plan.income && plan.income > 0) {
    alerts.push({
      level: 'danger',
      message: `Tu plan (${money(planTotal + pagosFijos)}) supera tus ingresos (${money(plan.income)}).`,
    })
  }

  if (efectivoLibreHoy < 0) {
    alerts.push({
      level: 'danger',
      message: `Gastos y pagos fijos ya superan el ingreso por ${money(-efectivoLibreHoy)}.`,
    })
  }

  for (const c of plan.categories) {
    const s = byCat[c.id] ?? 0
    if (c.limit > 0 && s > c.limit) {
      alerts.push({
        level: 'danger',
        message: `${c.name}: te pasaste ${money(s - c.limit)} del límite.`,
      })
    } else if (c.limit > 0 && s >= c.limit * 0.9 && s <= c.limit) {
      alerts.push({
        level: 'warn',
        message: `${c.name}: usaste el 90% o más del presupuesto.`,
      })
    }
  }

  return {
    spent,
    planTotal,
    cardPay,
    msiNow,
    pagosFijos,
    disponibleSegunPlan,
    efectivoLibreHoy,
    restanteEnCategorias,
    chartRows,
    maxChart,
    alerts,
  }
}