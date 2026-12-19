export type TabId =
  | 'resumen'
  | 'rapido'
  | 'presupuesto'
  | 'tarjetas'
  | 'anual'
  | 'datos'

export const TABS: { id: TabId; label: string }[] = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'rapido', label: 'Rápido' },
  { id: 'presupuesto', label: 'Presupuesto' },
  { id: 'tarjetas', label: 'Tarjetas' },
  { id: 'anual', label: 'Año' },
  { id: 'datos', label: 'Datos' },
]