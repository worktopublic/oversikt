import { useState, type FormEvent } from 'react'
import { money } from '../lib/format'
import { MoneyInput } from '../components/MoneyInput'
import type { MonthPlan } from '../types/finance'

type Props = {
  plan: MonthPlan
  onAddExpense: (p: {
    categoryId: string
    amount: number
    date: string
    note?: string
  }) => void
  onIncome: (income: number) => void
  onSavings: (target: number) => void
}

export function RapidoView({ plan, onAddExpense, onIncome, onSavings }: Props) {
  const today = new Date().toISOString().slice(0, 10)
  const [amount, setAmount] = useState(0)
  const [categoryId, setCategoryId] = useState(plan.categories[0]?.id ?? '')
  const [note, setNote] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (amount <= 0 || !categoryId) return
    onAddExpense({ categoryId, amount, date: today, note: note || undefined })
    setAmount(0)
    setNote('')
  }

  return (
    <div className="view">
      <h2 className="view-title">Captura rápida</h2>
      <p className="hint">Montos en pesos mexicanos (MXN). Captura rápida del día.</p>

      <form className="quick-form" onSubmit={submit}>
        <label>
          Monto del gasto
          <MoneyInput value={amount} onChange={setAmount} autoFocus />
        </label>
        <label>
          Categoría
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            {plan.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Nota (opcional)
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ej. súper, Uber…"
          />
        </label>
        <button type="submit" className="btn primary" disabled={amount <= 0}>
          Registrar gasto
        </button>
      </form>

      <section className="block inline-fields">
        <label>
          Ingreso del mes
          <MoneyInput
            value={plan.income}
            onChange={onIncome}
            placeholder={plan.income ? undefined : 'Tu sueldo / ingreso'}
          />
        </label>
        <label>
          Quiero ahorrar
          <MoneyInput value={plan.savingsTarget} onChange={onSavings} />
        </label>
      </section>

      <section className="block">
        <h3>Últimos gastos</h3>
        {plan.expenses.length === 0 ? (
          <p className="hint">Aún no hay gastos este mes.</p>
        ) : (
          <ul className="list">
            {[...plan.expenses]
              .reverse()
              .slice(0, 8)
              .map((e) => {
                const cat = plan.categories.find((c) => c.id === e.categoryId)
                return (
                  <li key={e.id}>
                    <span>{cat?.name ?? '—'}</span>
                    <span>{money(e.amount)}</span>
                  </li>
                )
              })}
          </ul>
        )}
      </section>
    </div>
  )
}