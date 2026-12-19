import type { MonthKey } from '../types/finance'

export function currentMonthKey(): MonthKey {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

export function monthLabel(key: MonthKey): string {
  const [y, m] = key.split('-').map(Number)
  const d = new Date(y, m - 1, 1)
  return d.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })
}

export function addMonths(key: MonthKey, delta: number): MonthKey {
  const [y, m] = key.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function monthIndex(a: MonthKey, b: MonthKey): number {
  const [ya, ma] = a.split('-').map(Number)
  const [yb, mb] = b.split('-').map(Number)
  return (yb - ya) * 12 + (mb - ma)
}

/** Meses hacia atrás y adelante para el selector del encabezado. */
export function monthPickerOptions(
  center: MonthKey,
  monthsBack = 24,
  monthsForward = 36,
): { value: string; label: string }[] {
  const end = addMonths(center, monthsForward)
  const options: { value: string; label: string }[] = []
  let cur = addMonths(center, -monthsBack)
  while (monthIndex(cur, end) >= 0) {
    options.push({ value: cur, label: monthLabel(cur) })
    cur = addMonths(cur, 1)
  }
  return options
}