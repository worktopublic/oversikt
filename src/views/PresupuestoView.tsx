import { MoneyInput } from '../components/MoneyInput'
import { money } from '../lib/format'
import {
  incomeFromBreakdown,
  labelFromPayDate,
  quincenaPlaceholder,
} from '../lib/income'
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
    const cur = income[which]
    let next = { ...cur, ...patch }
    if (patch.payDate !== undefined && !cur.label.trim()) {
      const auto = labelFromPayDate(patch.payDate)
      if (auto) next = { ...next, label: auto }
    }
    setBreakdown({
      ...income,
      [which]: next,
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

      <section className="income-table-section">
        <div className="income-table-header">Ingresos mensuales</div>
        <div className="income-table-wrap">
          <table className="income-table">
            <tbody>
              <QuincenaRow
                slot={income.quincena1}
                fallbackLabel="1.ª quincena"
                onLabel={(label) => patchQuincena('quincena1', { label })}
                onDate={(payDate) => patchQuincena('quincena1', { payDate })}
                onAmount={(amount) => patchQuincena('quincena1', { amount })}
              />
              <QuincenaRow
                slot={income.quincena2}
                fallbackLabel="2.ª quincena"
                onLabel={(label) => patchQuincena('quincena2', { label })}
                onDate={(payDate) => patchQuincena('quincena2', { payDate })}
                onAmount={(amount) => patchQuincena('quincena2', { amount })}
              />
              {income.extras.map((ex) => (
                <tr key={ex.id}>
                  <td className="income-table-concept">
                    <input
                      type="text"
                      className="income-concept-input"
                      value={ex.label}
                      placeholder="Otros ingresos"
                      aria-label="Concepto"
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
                    <input
                      type="date"
                      className="income-inline-date"
                      value={ex.date}
                      title="Fecha (opcional)"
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
                  </td>
                  <td className="income-table-amount">
                    <MoneyInput
                      className="compact table-money"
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
                  </td>
                  <td className="income-table-actions">
                    <button
                      type="button"
                      className="btn ghost danger icon-only"
                      aria-label="Quitar fila"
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
                  </td>
                </tr>
              ))}
              <tr className="income-table-placeholder-row">
                <td className="income-table-concept">
                  <span className="muted-val">Otros ingresos</span>
                </td>
                <td className="income-table-amount" colSpan={2}>
                  <button
                    type="button"
                    className="btn ghost income-table-add"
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
                    + Agregar fila
                  </button>
                </td>
              </tr>
              <tr className="income-table-savings-row">
                <td className="income-table-concept">Quiero ahorrar</td>
                <td className="income-table-amount" colSpan={2}>
                  <MoneyInput
                    className="compact table-money"
                    value={plan.savingsTarget}
                    onChange={(savingsTarget) => onUpdatePlan({ savingsTarget })}
                  />
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                <td className="income-table-total-amount" colSpan={2}>
                  {money(incomeTotal)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  )
}

type QuincenaRowProps = {
  slot: QuincenaSlot
  fallbackLabel: string
  onLabel: (label: string) => void
  onDate: (payDate: string) => void
  onAmount: (amount: number) => void
}

function QuincenaRow({
  slot,
  fallbackLabel,
  onLabel,
  onDate,
  onAmount,
}: QuincenaRowProps) {
  const placeholder = quincenaPlaceholder(slot, fallbackLabel)

  return (
    <tr>
      <td className="income-table-concept">
        <input
          type="text"
          className="income-concept-input"
          value={slot.label}
          placeholder={placeholder}
          aria-label="Concepto del ingreso"
          onChange={(e) => onLabel(e.target.value)}
        />
        <input
          type="date"
          className="income-inline-date"
          value={slot.payDate}
          title="Fecha de pago (opcional)"
          aria-label="Fecha de pago"
          onChange={(e) => onDate(e.target.value)}
        />
      </td>
      <td className="income-table-amount">
        <MoneyInput
          className="compact table-money"
          value={slot.amount}
          onChange={onAmount}
        />
      </td>
      <td className="income-table-actions" aria-hidden />
    </tr>
  )
}