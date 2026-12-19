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

export const DEFAULT_TAB_LABELS = Object.fromEntries(
  TABS.map((t) => [t.id, t.label]),
) as Record<TabId, string>

const TAB_IDS = new Set<TabId>(TABS.map((t) => t.id))

export const TAB_LABEL_MAX_LEN = 24

export function getTabLabel(
  id: TabId,
  tabLabels?: Record<string, string>,
): string {
  const custom = tabLabels?.[id]?.trim()
  if (custom) return custom
  return DEFAULT_TAB_LABELS[id]
}

export function sanitizeTabLabels(
  raw?: Record<string, string>,
): Record<string, string> | undefined {
  if (!raw) return undefined
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(raw)) {
    if (!TAB_IDS.has(key as TabId)) continue
    const trimmed = value.trim().slice(0, TAB_LABEL_MAX_LEN)
    if (!trimmed) continue
    if (trimmed === DEFAULT_TAB_LABELS[key as TabId]) continue
    out[key] = trimmed
  }
  return Object.keys(out).length > 0 ? out : undefined
}