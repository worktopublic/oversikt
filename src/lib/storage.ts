import type { CreditCard, FinanceState, MonthPlan } from '../types/finance'
import { LEGACY_STORAGE_KEYS, STORAGE_KEY } from './appConfig'
import { sanitizeTabLabels } from './tabs'
import { DEFAULT_CARD_COLOR } from './cardColors'
import { createEmptyMonth } from './defaults'
import { syncPlanIncome } from './income'
import { currentMonthKey } from './month'

function normalizeCard(card: CreditCard): CreditCard {
  return {
    ...card,
    creditLine: Number.isFinite(card.creditLine) ? card.creditLine : 0,
    color: card.color ?? DEFAULT_CARD_COLOR,
  }
}

function normalizePlan(plan: MonthPlan): MonthPlan {
  const withCategories = plan.categories?.length
    ? plan
    : { ...plan, categories: createEmptyMonth().categories }
  return syncPlanIncome(withCategories)
}

export function migrateFinanceState(raw: FinanceState): FinanceState {
  const months: FinanceState['months'] = {}
  for (const [key, plan] of Object.entries(raw.months ?? {})) {
    months[key] = normalizePlan(plan)
  }
  const month = raw.activeMonth ?? currentMonthKey()
  if (!months[month]) months[month] = createEmptyMonth()
  return {
    version: 1,
    activeMonth: month,
    months,
    cards: (raw.cards ?? []).map(normalizeCard),
    msiPlans: raw.msiPlans ?? [],
    tabLabels: sanitizeTabLabels(raw.tabLabels),
  }
}

function readFromKey(key: string): FinanceState | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as FinanceState
    if (parsed.version === 1) return migrateFinanceState(parsed)
  } catch {
    /* ignore */
  }
  return null
}

export function loadState(): FinanceState {
  const primary = readFromKey(STORAGE_KEY)
  if (primary) return primary

  for (const legacy of LEGACY_STORAGE_KEYS) {
    const migrated = readFromKey(legacy)
    if (migrated) {
      saveState(migrated)
      return migrated
    }
  }

  const month = currentMonthKey()
  return {
    version: 1,
    activeMonth: month,
    months: { [month]: createEmptyMonth() },
    cards: [],
    msiPlans: [],
  }
}

export function saveState(state: FinanceState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function parseImportedState(json: string): FinanceState {
  const parsed = JSON.parse(json) as FinanceState
  if (parsed.version !== 1) {
    throw new Error('Archivo no compatible')
  }
  return migrateFinanceState(parsed)
}