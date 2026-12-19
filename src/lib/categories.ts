/** Categorías fijas, orden alfabético. */
export const CATEGORY_NAMES = [
  'Ahorro y Aportaciones',
  'Departamento',
  'Dinero en efectivo',
  'Electricidad y gas (bimestral)',
  'Entretenimiento',
  'Gatos',
  'Internet y comunicación',
  'Salud y consultas',
  'Supermercado',
  'Suscripciones',
  'Tarjetas de crédito y deuda',
  'Transporte y coche',
] as const

export function categoryId(name: string): string {
  return (
    'cat-' +
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  )
}

export const DEFAULT_MSI_START_MONTH = '2027-01'