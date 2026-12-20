import { MonthIncomeEditor } from '../components/MonthIncomeEditor'
import { money } from '../lib/format'
import { incomeFromBreakdown } from '../lib/income'
import { savingsTargetFromLines } from '../lib/budget'
import { addMonths, monthLabel } from '../lib/month'
import type { MonthPlan } from '../types/finance'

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
  const incomeTotal = incomeFromBreakdown(plan.incomeBreakdown)
  const ahorroEnRubros = savingsTargetFromLines(plan)
  const afterSavings = incomeTotal - plan.savingsTarget

  return (
    <div className="view">
      <h2 className="view-title">Ahorro</h2>
      <p className="hint">
        Mismos ingresos que en Presupuesto. Las filas con código{' '}
        <strong>Ahorros</strong> en el presupuesto suman{' '}
        <strong>{money(ahorroEnRubros)}</strong> al mes.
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

      <MonthIncomeEditor plan={plan} onUpdatePlan={onUpdatePlan} />

      <button type="button" className="btn copy-btn" onClick={onCopyToNextMonth}>
        Copiar ingresos y ahorro a {nextLabel}
      </button>
    </div>
  )
}