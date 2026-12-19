import { MoneyInput } from '../components/MoneyInput'
import { money } from '../lib/format'
import { incomeFromBreakdown } from '../lib/income'
import { addMonths, monthLabel } from '../lib/month'
import type {
  MonthIncomeBreakdown,
  MonthPlan,
  QuincenaSlot,
} from '../types/finance'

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
  const income = plan.incomeBreakdown
  const incomeTotal = incomeFromBreakdown(income)

  const setBreakdown = (incomeBreakdown: MonthIncomeBreakdown) => {
    onUpdatePlan({ incomeBreakdown })
  }

  const patchQuincena = (
    which: 'quincena1' | 'quincena2',
    patch: Partial<QuincenaSlot>,
  ) => {
    setBreakdown({
      ...income,
      [which]: { ...income[which], ...patch },
    })
  }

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

      <section className="block income-section">
        <h3>Ingresos del mes</h3>
        <p className="hint income-hint">
          Quincenas y otros ingresos (fechas opcionales).
        </p>

        <div className="quincena-grid">
          <div className="quincena-col">
            <p className="quincena-title">1.ª quincena</p>
            <MoneyInput
              className="compact quincena-amount"
              value={income.quincena1.amount}
              onChange={(amount) => patchQuincena('quincena1', { amount })}
            />
            <label className="quincena-date">
              Fecha (opcional)
              <input
                type="date"
                value={income.quincena1.payDate}
                onChange={(e) =>
                  patchQuincena('quincena1', { payDate: e.target.value })
                }
              />
            </label>
          </div>
          <div className="quincena-col">
            <p className="quincena-title">2.ª quincena</p>
            <MoneyInput
              className="compact quincena-amount"
              value={income.quincena2.amount}
              onChange={(amount) => patchQuincena('quincena2', { amount })}
            />
            <label className="quincena-date">
              Fecha (opcional)
              <input
                type="date"
                value={income.quincena2.payDate}
                onChange={(e) =>
                  patchQuincena('quincena2', { payDate: e.target.value })
                }
              />
            </label>
          </div>
        </div>

        <div className="income-summary-row">
          <p className="income-total">
            Total: <strong>{money(incomeTotal)}</strong>
          </p>
          <label className="savings-field">
            Quiero ahorrar
            <MoneyInput
              className="compact"
              value={plan.savingsTarget}
              onChange={(savingsTarget) => onUpdatePlan({ savingsTarget })}
            />
          </label>
        </div>

        <details className="income-extras">
          <summary>Ingresos ocasionales</summary>
          <div className="income-extras-body">
            {income.extras.length === 0 ? (
              <p className="hint">Bonos, freelance, ventas…</p>
            ) : (
              <ul className="extra-income-list">
                {income.extras.map((ex) => (
                  <li key={ex.id} className="extra-income-row">
                    <input
                      type="text"
                      className="name-input"
                      value={ex.label}
                      placeholder="Concepto"
                      aria-label="Concepto del ingreso"
                      onChange={(e) =>
                        setBreakdown({
                          ...income,
                          extras: income.extras.map((row) =>
                            row.id === ex.id
                              ? { ...row, label: e.target.value }
                              : row,
                          ),
                        })
                      }
                    />
                    <MoneyInput
                      className="compact"
                      value={ex.amount}
                      onChange={(amount) =>
                        setBreakdown({
                          ...income,
                          extras: income.extras.map((row) =>
                            row.id === ex.id ? { ...row, amount } : row,
                          ),
                        })
                      }
                    />
                    <input
                      type="date"
                      className="extra-date"
                      value={ex.date}
                      aria-label="Fecha del ingreso"
                      onChange={(e) =>
                        setBreakdown({
                          ...income,
                          extras: income.extras.map((row) =>
                            row.id === ex.id
                              ? { ...row, date: e.target.value }
                              : row,
                          ),
                        })
                      }
                    />
                    <button
                      type="button"
                      className="btn ghost danger icon-only"
                      aria-label="Quitar ingreso"
                      onClick={() =>
                        setBreakdown({
                          ...income,
                          extras: income.extras.filter(
                            (row) => row.id !== ex.id,
                          ),
                        })
                      }
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              className="btn ghost income-extras-add"
              onClick={() =>
                setBreakdown({
                  ...income,
                  extras: [
                    ...income.extras,
                    {
                      id: crypto.randomUUID(),
                      label: '',
                      amount: 0,
                      date: '',
                    },
                  ],
                })
              }
            >
              + Ingreso ocasional
            </button>
          </div>
        </details>
      </section>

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
        Copiar ingresos, ahorro y categorías a {nextLabel}
      </button>
    </div>
  )
}