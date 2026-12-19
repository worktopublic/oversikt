export type TabId =
  | 'resumen'
  | 'rapido'
  | 'presupuesto'
  | 'ahorro'
  | 'tarjetas'
  | 'anual'
  | 'datos'

export const TABS: { id: TabId; label: string }[] = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'rapido', label: 'Rápido' },
  { id: 'presupuesto', label: 'Presupuesto' },
  { id: 'ahorro', label: 'Ahorro' },
  { id: 'tarjetas', label: 'Tarjetas' },
  { id: 'anual', label: 'Año' },
  { id: 'datos', label: 'Datos' },
]