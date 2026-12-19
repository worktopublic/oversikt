import type { TabId } from './tabs'

/** Orden: Resumen → Rápido → Presupuesto → Tarjetas → Año */
export const TAB_ACCENTS: Record<TabId, string> = {
  resumen: '#FFF8E6',
  rapido: '#FFE2DE',
  presupuesto: '#ADB2C5',
  ahorro: '#D4E8D4',
  tarjetas: '#B5CFD1',
  anual: '#D9E4E6',
  datos: '#E8E8E8',
}