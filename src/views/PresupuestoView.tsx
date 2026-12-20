import { MonthIncomeEditor } from '../components/MonthIncomeEditor'
import { MoneyInput } from '../components/MoneyInput'
import {
  ensureBudgetLines,
  lineId,
  spentByLine,
  totalMonthlyBudget,
} from '../lib/budget'
import { money } from '../lib/format'
import { EXCEL_GROUP_COLORS } from '../lib/nominaTemplate'
import { addMonths, monthLabel } from '../lib/month'
import type { BudgetGroup, BudgetLine, MonthPlan } from '../types/finance'

const GROUP_LABELS: Record<BudgetGroup, string> = {
  necesidades: 'Necesidades',
  deseos: 'Deseos',
  ahorros: 'Ahorros',
  deuda: 'Deuda',
}

type Props = {
  activeMonth: string
  plan: MonthPlan
  onUpdatePlan: (patch: Partial<MonthPlan>) => void
  onDeleteBudgetLine: (lineId: string) => void
  onCopyToNextMonth: () => void
}

export function PresupuestoView({
  activeMonth,
  plan,
  onUpdatePlan,
  onDeleteBudgetLine,
  onCopyToNextMonth,
}: Props) {
  const lines = ensureBudgetLines(plan)
  const total = totalMonthlyBudget(plan)
  const spentMap = spentByLine(plan, activeMonth)
  const nextLabel = monthLabel(addMonths(activeMonth, 1))

  const setLines = (budgetLines: BudgetLine[]) => {
    onUpdatePlan({ budgetLines })
  }

  const updateLine = (id: string, patch: Partial<BudgetLine>) => {
    setLines(
      lines.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    )
  }

  const addLine = () => {
    const category = 'Nueva categoría'
    const detail = 'Detalle'
    setLines([
      ...lines,
      {
        id: lineId(category, detail),
        category,
        detail,
        monthly: 0,
        group: 'necesidades',
      },
    ])
  }

  const tryDelete = (line: BudgetLine) => {
    const used = plan.expenses.some((e) => e.lineId === line.id)
    const msg = used
      ? `¿Borrar «${line.detail}»? Se quitarán los gastos del mes ligados a esta fila.`
      : `¿Borrar «${line.detail}»?`
    if (!window.confirm(msg)) return
    onDeleteBudgetLine(line.id)
  }

  return (
    <div className="view">
      <h2 className="view-title">Presupuesto mensual</h2>
      <p className="hint">
        MXN · basado en tu libro{' '}
        <strong>GastosPresupNom</strong> · total presupuestado:{' '}
        <strong>{money(total)}</strong>
      </p>

      <ul className="budget-legend" aria-label="Código de colores">
        {(Object.keys(GROUP_LABELS) as BudgetGroup[]).map((g) => (
          <li key={g}>
            <span
              className="budget-legend-swatch"
              style={{ background: EXCEL_GROUP_COLORS[g] }}
              aria-hidden
            />
            {GROUP_LABELS[g]}
          </li>
        ))}
      </ul>

      <MonthIncomeEditor plan={plan} onUpdatePlan={onUpdatePlan} showSavingsRow />

      <section className="income-table-section budget-sheet-section">
        <div className="income-table-header">Presupuesto</div>
        <div className="income-table-wrap">
          <table className="income-table budget-sheet">
            <thead>
              <tr>
                <th className="income-table-concept" scope="col">
                  Categorías
                </th>
                <th className="income-table-concept" scope="col">
                  Detalles
                </th>
                <th className="income-table-amount" scope="col">
                  Mensual
                </th>
                <th className="income-table-amount" scope="col">
                  Real
                </th>
                <th className="income-table-actions" scope="col">
                  <span className="visually-hidden">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => {
                const prev = index > 0 ? lines[index - 1] : null
                const showCategory =
                  !prev || prev.category !== line.category
                const real = spentMap[line.id] ?? 0
                const over = line.monthly > 0 && real > line.monthly
                return (
                  <tr key={line.id}>
                    <td
                      className="income-table-concept budget-group-cell"
                      data-group={line.group}
                    >
                      {showCategory ? (
                        <input
                          type="text"
                          className="income-concept-input"
                          value={line.category}
                          aria-label="Categoría"
                          onChange={(e) =>
                            updateLine(line.id, { category: e.target.value })
                          }
                        />
                      ) : null}
                    </td>
                    <td className="income-table-concept">
                      <input
                        type="text"
                        className="income-concept-input"
                        value={line.detail}
                        aria-label="Detalle"
                        onChange={(e) =>
                          updateLine(line.id, { detail: e.target.value })
                        }
                      />
                    </td>
                    <td className="income-table-amount">
                      <MoneyInput
                        className="compact table-money"
                        value={line.monthly}
                        onChange={(monthly) => updateLine(line.id, { monthly })}
                      />
                    </td>
                    <td
                      className={`income-table-amount budget-real-cell ${over ? 'over' : ''}`}
                    >
                      {money(real)}
                    </td>
                    <td className="income-table-actions">
                      <button
                        type="button"
                        className="btn ghost danger icon-only"
                        aria-label={`Borrar ${line.detail}`}
                        onClick={() => tryDelete(line)}
                        disabled={lines.length <= 1}
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                )
              })}
              <tr className="income-table-placeholder-row">
                <td colSpan={5}>
                  <button
                    type="button"
                    className="btn ghost income-table-add"
                    onClick={addLine}
                  >
                    + Fila de presupuesto
                  </button>
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2}>Total presupuesto</td>
                <td className="income-table-total-amount">{money(total)}</td>
                <td className="income-table-total-amount">
                  {money(
                    Object.values(spentMap).reduce((s, n) => s + n, 0),
                  )}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <button type="button" className="btn copy-btn" onClick={onCopyToNextMonth}>
        Copiar ingresos y presupuesto a {nextLabel}
      </button>
    </div>
  )
}