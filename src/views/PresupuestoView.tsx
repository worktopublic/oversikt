import { MoneyInput } from '../components/MoneyInput'
import { money } from '../lib/format'
import { addMonths, monthLabel } from '../lib/month'
import type { MonthPlan } from '../types/finance'

type Props = {
  activeMonth: string
  plan: MonthPlan
  onUpdatePlan: (patch: Partial<MonthPlan>) => void
  onDeleteCategory: (categoryId: string) => void
  onCopyToNextMonth: () => void
}

export function PresupuestoView({
  activeMonth,
  plan,
  onUpdatePlan,
  onDeleteCategory,
  onCopyToNextMonth,
}: Props) {
  const total = plan.categories.reduce((s, c) => s + c.limit, 0)
  const nextLabel = monthLabel(addMonths(activeMonth, 1))

  const updateLimit = (id: string, limit: number) => {
    onUpdatePlan({
      categories: plan.categories.map((c) =>
        c.id === id ? { ...c, limit } : c,
      ),
    })
  }

  const updateName = (id: string, name: string) => {
    onUpdatePlan({
      categories: plan.categories.map((c) =>
        c.id === id ? { ...c, name } : c,
      ),
    })
  }

  const addCategory = () => {
    onUpdatePlan({
      categories: [
        ...plan.categories,
        { id: crypto.randomUUID(), name: 'Nueva categoría', limit: 0 },
      ],
    })
  }

  const tryDelete = (id: string, name: string) => {
    const used = plan.expenses.some((e) => e.categoryId === id)
    const msg = used
      ? `¿Borrar "${name}"? También se quitarán los gastos de este mes en esa categoría.`
      : `¿Borrar "${name}"?`
    if (!window.confirm(msg)) return
    onDeleteCategory(id)
  }

  return (
    <div className="view">
      <h2 className="view-title">Presupuesto</h2>
      <p className="hint">
        MXN · total en categorías: <strong>{money(total)}</strong>
      </p>

      <h3 className="categories-heading">Categorías</h3>

      <ul className="budget-list">
        {plan.categories.map((c) => (
          <li key={c.id}>
            <input
              type="text"
              className="name-input"
              value={c.name}
              onChange={(e) => updateName(c.id, e.target.value)}
              aria-label="Nombre de categoría"
            />
            <MoneyInput
              value={c.limit}
              onChange={(n) => updateLimit(c.id, n)}
              className="compact"
            />
            <button
              type="button"
              className="btn ghost danger icon-only"
              aria-label={`Borrar ${c.name}`}
              onClick={() => tryDelete(c.id, c.name)}
              disabled={plan.categories.length <= 1}
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      <button type="button" className="btn" onClick={addCategory}>
        + Categoría
      </button>

      <button type="button" className="btn copy-btn" onClick={onCopyToNextMonth}>
        Copiar categorías a {nextLabel}
      </button>
    </div>
  )
}