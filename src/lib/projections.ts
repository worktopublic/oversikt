import { addMonths } from './month'
import type {
  FinanceState,
  MonthKey,
  MonthProjectionRow,
  MSIPurchase,
} from '../types/finance'
import { createEmptyMonth, expensesInMonth } from './defaults'

function msiMonthly(plan: MSIPurchase): number {
  return plan.months > 0 ? plan.totalAmount / plan.months : 0
}

function activeMsiForCard(
  plans: MSIPurchase[],
  cardId: string,
  month: MonthKey,
): number {
  return plans
    .filter((p) => p.cardId === cardId)
    .filter((p) => {
      const end = addMonths(p.startMonth, p.months - 1)
      return month >= p.startMonth && month <= end
    })
    .reduce((s, p) => s + msiMonthly(p), 0)
}

function totalMsi(plans: MSIPurchase[], month: MonthKey): number {
  return plans
    .filter((p) => {
      const end = addMonths(p.startMonth, p.months - 1)
      return month >= p.startMonth && month <= end
    })
    .reduce((s, p) => s + msiMonthly(p), 0)
}

export function buildProjection(
  state: FinanceState,
  horizonMonths = 12,
): MonthProjectionRow[] {
  const start = state.activeMonth
  const rows: MonthProjectionRow[] = []

  let balances = state.cards.map((c) => ({ ...c }))

  for (let i = 0; i < horizonMonths; i++) {
    const month = addMonths(start, i)
    const plan = state.months[month] ?? createEmptyMonth()
    const income = i === 0 ? plan.income : plan.income || state.months[start]?.income || 0
    const savingsTarget =
      i === 0
        ? plan.savingsTarget
        : plan.savingsTarget || state.months[start]?.savingsTarget || 0
    const variableSpend = expensesInMonth(plan, month)
    const msiPayments = totalMsi(state.msiPlans, month)

    let cardBasePayments = 0
    const cardBalances: MonthProjectionRow['cardBalances'] = []

    for (const card of balances) {
      const msi = activeMsiForCard(state.msiPlans, card.id, month)
      const payment = Math.min(card.balance, card.monthlyPayment + msi)
      cardBasePayments += card.monthlyPayment
      const newBalance = Math.max(0, card.balance - payment)
      card.balance = newBalance
      cardBalances.push({
        cardId: card.id,
        name: card.name,
        balance: newBalance,
      })
    }

    const totalOut =
      variableSpend + savingsTarget + cardBasePayments + msiPayments
    const surplus = income - totalOut

    rows.push({
      month,
      income,
      variableSpend,
      savingsTarget,
      cardBasePayments,
      msiPayments,
      totalOut,
      surplus,
      cardBalances,
    })
  }

  return rows
}

export function simulateMsi(
  state: FinanceState,
  draft: Omit<MSIPurchase, 'id'>,
): { monthlyCharge: number; projection: MonthProjectionRow[] } {
  const withDraft: FinanceState = {
    ...state,
    msiPlans: [...state.msiPlans, { ...draft, id: '__sim__' }],
  }
  const projection = buildProjection(withDraft, 12)
  const monthlyCharge = draft.months > 0 ? draft.totalAmount / draft.months : 0
  return { monthlyCharge, projection }
}