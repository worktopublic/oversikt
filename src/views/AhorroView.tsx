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
  onCopyToNextMonth: () => void
}

export function AhorroView({
  activeMonth,
  plan,
  onUpdatePlan,
  onCopyToNextMonth,
}: Props) {
  const nextLabel = monthLabel(addMonths(activeMonth, 1))
  const income = plan.incomeBreakdown
  const incomeTotal = incomeFromBreakdown(income)
  const afterSavings = incomeTotal - plan.savingsTarget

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

  return (
    <div className="view">
      <h2 className="view-title">Ahorro</h2>
      <p className="hint">
        Ingresos del mes, meta de ahorro y nómina por quincena (fechas opcionales).
      </p>

      <ul className="savings-stats">
        <li>
          <span>Ingresos del mes</span>
          <strong>{money(incomeTotal)}</strong>
        </li>
        <li>
          <span>Quiero ahorrar</span>
          <strong>{money(plan.savingsTarget)}</strong>
        </li>
        <li>
          <span>Después de ahorrar</span>
          <strong className={afterSavings < 0 ? 'bad' : undefined}>
            {money(afterSavings)}
          </strong>
        </li>
      </ul>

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
                <td>Total ingresos</td>
                <td className="income-table-total-amount" colSpan={2}>
                  {money(incomeTotal)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <button type="button" className="btn copy-btn" onClick={onCopyToNextMonth}>
        Copiar ingresos y ahorro a {nextLabel}
      </button>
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