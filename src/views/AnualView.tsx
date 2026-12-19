import { useMemo, useState } from 'react'
import { YearCompareChart } from '../components/YearCompareChart'
import { money } from '../lib/format'
import { availableYears, buildYearReport } from '../lib/yearReport'
import type { FinanceState } from '../types/finance'

type Props = {
  state: FinanceState
}

export function AnualView({ state }: Props) {
  const years = useMemo(() => availableYears(state), [state])
  const [year, setYear] = useState(
    () => years[0] ?? new Date().getFullYear(),
  )

  const report = useMemo(() => buildYearReport(state, year), [state, year])

  return (
    <div className="view">
      <h2 className="view-title">Comparar año</h2>
      <p className="hint">
        Vista de los 12 meses del año. Los meses sin datos aparecen en cero.
      </p>

      <label>
        Año
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </label>

      <section className="block">
        <h3>Ingreso vs gasto</h3>
        <YearCompareChart rows={report.rows} maxValue={report.maxBar} />
      </section>

      <section className="block">
        <h3>Detalle mensual</h3>
        <div className="table-wrap">
          <table className="proj-table year-table">
            <thead>
              <tr>
                <th>Mes</th>
                <th>Ingreso</th>
                <th>Gastado</th>
                <th>Presupuesto</th>
                <th>Ahorro meta</th>
                <th>Ingreso − gasto</th>
              </tr>
            </thead>
            <tbody>
              {report.rows.map((r) => (
                <tr key={r.monthKey}>
                  <td>{r.monthShort}</td>
                  <td>{money(r.income)}</td>
                  <td>{money(r.spent)}</td>
                  <td>{money(r.budgetPlan)}</td>
                  <td>{money(r.savingsTarget)}</td>
                  <td
                    className={
                      r.deltaIncomeVsSpent >= 0 ? 'good' : 'bad'
                    }
                  >
                    {money(r.deltaIncomeVsSpent)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="year-totals">
                <td>Total</td>
                <td>{money(report.totals.income)}</td>
                <td>{money(report.totals.spent)}</td>
                <td>{money(report.totals.budgetPlan)}</td>
                <td>{money(report.totals.savingsTarget)}</td>
                <td
                  className={
                    report.totals.income - report.totals.spent >= 0
                      ? 'good'
                      : 'bad'
                  }
                >
                  {money(report.totals.income - report.totals.spent)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  )
}