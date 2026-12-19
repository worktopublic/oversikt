import { money } from '../lib/format'
import type { YearMonthRow } from '../lib/yearReport'

type Props = {
  rows: YearMonthRow[]
  maxValue: number
}

export function YearCompareChart({ rows, maxValue }: Props) {
  return (
    <div className="year-chart" role="img" aria-label="Ingreso y gasto por mes">
      {rows.map((r) => {
        const inPct = (r.income / maxValue) * 100
        const outPct = (r.spent / maxValue) * 100
        return (
          <div key={r.monthKey} className="year-chart-row">
            <span className="year-chart-label">{r.monthShort}</span>
            <div className="year-chart-bars">
              <div
                className="year-bar income"
                style={{ width: `${inPct}%` }}
                title={`Ingreso ${money(r.income)}`}
              />
              <div
                className="year-bar spent"
                style={{ width: `${outPct}%` }}
                title={`Gasto ${money(r.spent)}`}
              />
            </div>
          </div>
        )
      })}
      <p className="chart-legend hint">
        <span className="legend-income">Ingreso</span> ·{' '}
        <span className="legend-spent">Gastado</span>
      </p>
    </div>
  )
}