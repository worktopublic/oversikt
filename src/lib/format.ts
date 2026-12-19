const moneyFmt = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const amountFmt = new Intl.NumberFormat('es-MX', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function money(n: number): string {
  return moneyFmt.format(Number.isFinite(n) ? n : 0)
}

/** Parte numérica estilo Excel Accounting (sin símbolo $). */
export function formatAccountingAmount(n: number): string {
  if (!Number.isFinite(n) || n === 0) return ''
  return amountFmt.format(n)
}

export function roundMoney(n: number): number {
  if (!Number.isFinite(n)) return 0
  return Math.round(Math.max(0, n) * 100) / 100
}

export function parseAmount(raw: string): number {
  const cleaned = raw.trim().replace(/\$/g, '').replace(/\s/g, '')
  if (!cleaned) return 0
  // es-MX: miles con coma, decimales con punto (también acepta solo dígitos)
  const normalized = cleaned
    .replace(/,/g, '')
    .replace(/[^\d.-]/g, '')
  const n = parseFloat(normalized)
  return roundMoney(n)
}