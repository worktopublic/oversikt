import { useCallback, useEffect, useMemo, useState } from 'react'
import { createEmptyMonth } from '../lib/defaults'
import { syncPlanIncome } from '../lib/income'
import { addMonths } from '../lib/month'
import { buildProjection } from '../lib/projections'
import { loadState, migrateFinanceState, saveState } from '../lib/storage'
import {
  DEFAULT_TAB_LABELS,
  TAB_LABEL_MAX_LEN,
  type TabId,
} from '../lib/tabs'
import { getOrCreateSyncId } from '../lib/syncId'
import { cloudSyncEnabled, pushToCloud } from '../lib/supabaseClient'
import type {
  CreditCard,
  Expense,
  FinanceState,
  MonthKey,
  MonthPlan,
  MSIPurchase,
} from '../types/finance'

function ensureMonth(state: FinanceState, key: MonthKey): FinanceState {
  if (state.months[key]) return state
  return { ...state, months: { ...state.months, [key]: createEmptyMonth() } }
}

export function useFinanceStore() {
  const [state, setState] = useState<FinanceState>(() => loadState())

  useEffect(() => {
    saveState(state)
    if (!cloudSyncEnabled) return
    const syncId = getOrCreateSyncId()
    if (!syncId) return
    const timer = window.setTimeout(() => {
      void pushToCloud(syncId, state).catch(() => {
        /* red silencioso; el usuario puede reintentar en Datos */
      })
    }, 2000)
    return () => window.clearTimeout(timer)
  }, [state])

  const activePlan = useMemo(() => {
    return state.months[state.activeMonth] ?? createEmptyMonth()
  }, [state.activeMonth, state.months])

  const projection = useMemo(() => buildProjection(state, 12), [state])

  const setActiveMonth = useCallback((key: MonthKey) => {
    setState((s) => ensureMonth({ ...s, activeMonth: key }, key))
  }, [])

  const shiftMonth = useCallback((delta: number) => {
    setState((s) => {
      const key = addMonths(s.activeMonth, delta)
      return ensureMonth({ ...s, activeMonth: key }, key)
    })
  }, [])

  const updatePlan = useCallback((patch: Partial<MonthPlan>) => {
    setState((s) => {
      const plan = s.months[s.activeMonth] ?? createEmptyMonth()
      const next = syncPlanIncome({ ...plan, ...patch })
      return {
        ...s,
        months: {
          ...s.months,
          [s.activeMonth]: next,
        },
      }
    })
  }, [])

  const addExpense = useCallback((expense: Omit<Expense, 'id'>) => {
    setState((s) => {
      const plan = s.months[s.activeMonth] ?? createEmptyMonth()
      return {
        ...s,
        months: {
          ...s.months,
          [s.activeMonth]: {
            ...plan,
            expenses: [
              ...plan.expenses,
              { ...expense, id: crypto.randomUUID() },
            ],
          },
        },
      }
    })
  }, [])

  const removeExpense = useCallback((id: string) => {
    setState((s) => {
      const plan = s.months[s.activeMonth] ?? createEmptyMonth()
      return {
        ...s,
        months: {
          ...s.months,
          [s.activeMonth]: {
            ...plan,
            expenses: plan.expenses.filter((e) => e.id !== id),
          },
        },
      }
    })
  }, [])

  const updateExpense = useCallback(
    (id: string, patch: Omit<Expense, 'id'>) => {
      setState((s) => {
        const plan = s.months[s.activeMonth] ?? createEmptyMonth()
        return {
          ...s,
          months: {
            ...s.months,
            [s.activeMonth]: {
              ...plan,
              expenses: plan.expenses.map((e) =>
                e.id === id ? { ...e, ...patch } : e,
              ),
            },
          },
        }
      })
    },
    [],
  )

  const upsertCard = useCallback((card: CreditCard) => {
    setState((s) => {
      const exists = s.cards.some((c) => c.id === card.id)
      return {
        ...s,
        cards: exists
          ? s.cards.map((c) => (c.id === card.id ? card : c))
          : [...s.cards, card],
      }
    })
  }, [])

  const removeCard = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      cards: s.cards.filter((c) => c.id !== id),
      msiPlans: s.msiPlans.filter((m) => m.cardId !== id),
    }))
  }, [])

  const addMsi = useCallback((msi: Omit<MSIPurchase, 'id'>) => {
    setState((s) => ({
      ...s,
      msiPlans: [...s.msiPlans, { ...msi, id: crypto.randomUUID() }],
      cards: s.cards.map((c) =>
        c.id === msi.cardId
          ? { ...c, balance: c.balance + msi.totalAmount }
          : c,
      ),
    }))
  }, [])

  const removeMsi = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      msiPlans: s.msiPlans.filter((m) => m.id !== id),
    }))
  }, [])

  const copyCategoriesToNextMonth = useCallback(() => {
    setState((s) => {
      const fromKey = s.activeMonth
      const toKey = addMonths(fromKey, 1)
      const from = s.months[fromKey] ?? createEmptyMonth()
      const existing = s.months[toKey] ?? createEmptyMonth()
      const budgetLines = from.budgetLines.map((l) => ({ ...l }))
      const nextMonth = syncPlanIncome({
        ...existing,
        budgetLines,
        savingsTarget: from.savingsTarget,
        incomeBreakdown: structuredClone(from.incomeBreakdown),
      })
      return ensureMonth(
        {
          ...s,
          months: {
            ...s.months,
            [toKey]: nextMonth,
          },
        },
        toKey,
      )
    })
  }, [])

  const copySavingsToNextMonth = useCallback(() => {
    setState((s) => {
      const fromKey = s.activeMonth
      const toKey = addMonths(fromKey, 1)
      const from = syncPlanIncome(s.months[fromKey] ?? createEmptyMonth())
      const existing = s.months[toKey] ?? createEmptyMonth()
      const nextMonth = syncPlanIncome({
        ...existing,
        savingsTarget: from.savingsTarget,
        incomeBreakdown: structuredClone(from.incomeBreakdown),
      })
      return ensureMonth(
        {
          ...s,
          months: {
            ...s.months,
            [toKey]: nextMonth,
          },
        },
        toKey,
      )
    })
  }, [])

  const deleteCategory = useCallback((lineId: string) => {
    setState((s) => {
      const plan = s.months[s.activeMonth] ?? createEmptyMonth()
      return {
        ...s,
        months: {
          ...s.months,
          [s.activeMonth]: {
            ...plan,
            budgetLines: plan.budgetLines.filter((l) => l.id !== lineId),
            expenses: plan.expenses.filter((e) => e.lineId !== lineId),
          },
        },
      }
    })
  }, [])

  const replaceState = useCallback((next: FinanceState) => {
    setState(migrateFinanceState(next))
  }, [])

  const setTabLabel = useCallback((id: TabId, label: string) => {
    const trimmed = label.trim().slice(0, TAB_LABEL_MAX_LEN)
    const defaultLabel = DEFAULT_TAB_LABELS[id]
    setState((s) => {
      const next = { ...(s.tabLabels ?? {}) }
      if (!trimmed || trimmed === defaultLabel) {
        delete next[id]
      } else {
        next[id] = trimmed
      }
      const tabLabels =
        Object.keys(next).length > 0 ? next : undefined
      return { ...s, tabLabels }
    })
  }, [])

  const resetTabLabels = useCallback(() => {
    setState((s) => ({ ...s, tabLabels: undefined }))
  }, [])

  return {
    state,
    activePlan,
    projection,
    setActiveMonth,
    shiftMonth,
    updatePlan,
    addExpense,
    updateExpense,
    removeExpense,
    upsertCard,
    removeCard,
    addMsi,
    removeMsi,
    copyCategoriesToNextMonth,
    copySavingsToNextMonth,
    deleteCategory,
    replaceState,
    setTabLabel,
    resetTabLabels,
  }
}