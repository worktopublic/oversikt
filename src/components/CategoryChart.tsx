import { money } from '../lib/format'

type Row = { name: string; spent: number; limit: number }

type Props = {
  rows: Row[]
  maxValue: number
}

export function CategoryChart({ rows, maxValue }: Props) {
  if (rows.length === 0) {
    return <p className="hint">Sin datos para graficar este mes.</p>
  }

  return (
    <div className="chart" role="img" aria-label="Gasto por categoría">
      {rows.slice(0, 8).map((r) => {
        const spentPct = (r.spent / maxValue) * 100
        const limitPct = r.limit > 0 ? (r.limit / maxValue) * 100 : 0
        return (
          <div key={r.name} className="chart-row">
            <span className="chart-label" title={r.name}>
              {r.name}
            </span>
            <div className="chart-bars">
              <div className="chart-track">
                {limitPct > 0 && (
                  <div
                    className="chart-limit"
                    style={{ width: `${limitPct}%` }}
                  />
                )}
                <div
                  className={`chart-spent ${r.limit > 0 && r.spent > r.limit ? 'over' : ''}`}
                  style={{ width: `${Math.min(100, spentPct)}%` }}
                />
              </div>
            </div>
            <span className="chart-val">{money(r.spent)}</span>
          </div>
        )
      })}
      <p className="chart-legend hint">
        Barras: gasto · fondo claro: tope del presupuesto
      </p>
    </div>
  )
}