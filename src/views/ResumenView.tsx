import { money } from '../lib/format'
import { monthLabel } from '../lib/month'
import { computeMonthSummary } from '../lib/summary'
import { CategoryChart } from '../components/CategoryChart'
import type { FinanceState, MonthPlan } from '../types/finance'

type Props = {
  state: FinanceState
  plan: MonthPlan
  projectionSurplus: number
}

export function ResumenView({ state, plan, projectionSurplus }: Props) {
  const month = state.activeMonth
  const s = computeMonthSummary(state, plan)

  return (
    <div className="view">
      <p className="eyebrow">{monthLabel(month)} · MXN</p>
      <h2 className="view-title">Resumen</h2>

      {s.alerts.length > 0 && (
        <ul className="alerts">
          {s.alerts.map((a) => (
            <li key={a.message} className={`alert ${a.level}`}>
              {a.message}
            </li>
          ))}
        </ul>
      )}

      <StatRow
        label="Disponible según plan"
        hint="Ingreso − presupuesto por rubros − ahorro − tarjetas − MSI"
        value={s.disponibleSegunPlan}
        highlight
      />
      <StatRow
        label="Efectivo libre hoy"
        hint="Ingreso − lo ya gastado − ahorro − tarjetas − MSI"
        value={s.efectivoLibreHoy}
      />
      <StatRow
        label="Aún puedes gastar (en rubros)"
        value={s.restanteEnCategorias}
        subdued
      />

      <section className="block">
        <h3>Gasto vs presupuesto</h3>
        <CategoryChart rows={s.chartRows} maxValue={s.maxChart} />
      </section>

      <section className="block detail-stats">
        <StatRow label="Ingresos del mes" value={plan.income} subdued />
        <StatRow label="Plan por categorías" value={s.planTotal} subdued />
        <StatRow label="Gastado (registrado)" value={s.spent} subdued />
        <StatRow label="Meta de ahorro" value={plan.savingsTarget} subdued />
        <StatRow label="MSI este mes" value={s.msiNow} subdued />
        <StatRow label="Abonos tarjetas" value={s.cardPay} subdued />
      </section>

      <section className="block">
        <h3>Proyección del mes</h3>
        <p className="hint">
          Saldo proyectado (modelo a 12 meses):{' '}
          <strong className={projectionSurplus >= 0 ? 'good' : 'bad'}>
            {money(projectionSurplus)}
          </strong>
        </p>
      </section>
    </div>
  )
}

function StatRow({
  label,
  hint,
  value,
  highlight,
  subdued,
}: {
  label: string
  hint?: string
  value: number
  highlight?: boolean
  subdued?: boolean
}) {
  return (
    <div className={`stat ${highlight ? 'highlight' : ''}`}>
      <span>
        {label}
        {hint && <small className="stat-hint">{hint}</small>}
      </span>
      <strong className={subdued ? 'muted-val' : value < 0 ? 'bad' : ''}>
        {money(value)}
      </strong>
    </div>
  )
}