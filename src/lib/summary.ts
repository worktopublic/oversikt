import {
  ensureBudgetLines,
  monthlyByCategory,
  spentByCategoryRollup,
  totalMonthlyBudget,
} from './budget'
import { expensesInMonth } from './defaults'
import { money } from './format'
import { getTabLabel } from './tabs'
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
  const planTotal = totalMonthlyBudget(plan)
  const byCatSpent = spentByCategoryRollup(plan, month)
  const byCatPlan = monthlyByCategory(plan)
  const cardPay = state.cards.reduce((s, c) => s + c.monthlyPayment, 0)
  const msiNow = activeMsiTotal(state, month)

  const pagosFijos = plan.savingsTarget + cardPay + msiNow

  const disponibleSegunPlan = plan.income - planTotal - pagosFijos

  const efectivoLibreHoy = plan.income - spent - pagosFijos

  const lines = ensureBudgetLines(plan)
  const restanteEnCategorias = Object.keys(byCatPlan).reduce((s, cat) => {
    const limit = byCatPlan[cat] ?? 0
    const used = byCatSpent[cat] ?? 0
    return s + Math.max(0, limit - used)
  }, 0)

  const chartRows = Object.keys({ ...byCatPlan, ...byCatSpent })
    .map((name) => ({
      name,
      spent: byCatSpent[name] ?? 0,
      limit: byCatPlan[name] ?? 0,
    }))
    .filter((r) => r.spent > 0 || r.limit > 0)
    .sort((a, b) => b.spent - a.spent)

  const maxChart = Math.max(
    1,
    ...chartRows.map((r) => Math.max(r.spent, r.limit)),
  )

  const alerts: SummaryAlert[] = []
  const ahorroTab = getTabLabel('ahorro', state.tabLabels)

  if (plan.income <= 0) {
    alerts.push({
      level: 'warn',
      message: `Registra tus ingresos del mes en ${ahorroTab} o Presupuesto.`,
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

  for (const cat of Object.keys(byCatPlan)) {
    const used = byCatSpent[cat] ?? 0
    const limit = byCatPlan[cat] ?? 0
    if (limit > 0 && used > limit) {
      alerts.push({
        level: 'danger',
        message: `Superaste el tope de «${cat}» por ${money(used - limit)}.`,
      })
    }
  }

  return {
    spent,
    planTotal,
    disponibleSegunPlan,
    efectivoLibreHoy,
    restanteEnCategorias,
    chartRows,
    maxChart,
    alerts,
    msiNow,
    cardPay,
    lines,
  }
}