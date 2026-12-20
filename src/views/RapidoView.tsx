import { useMemo, useState, type FormEvent } from 'react'
import { ensureBudgetLines } from '../lib/budget'
import { money } from '../lib/format'
import { AccentSelect } from '../components/AccentSelect'
import { MoneyInput } from '../components/MoneyInput'
import type { Expense, MonthPlan } from '../types/finance'

type Props = {
  plan: MonthPlan
  onAddExpense: (p: {
    lineId: string
    amount: number
    date: string
    note?: string
  }) => void
  onUpdateExpense: (
    id: string,
    p: {
      lineId: string
      amount: number
      date: string
      note?: string
    },
  ) => void
  onRemoveExpense: (id: string) => void
}

export function RapidoView({
  plan,
  onAddExpense,
  onUpdateExpense,
  onRemoveExpense,
}: Props) {
  const lines = ensureBudgetLines(plan)
  const lineOptions = useMemo(
    () =>
      lines.map((l) => ({
        value: l.id,
        label: l.detail === l.category ? l.category : `${l.detail} · ${l.category}`,
      })),
    [lines],
  )

  const today = new Date().toISOString().slice(0, 10)
  const [amount, setAmount] = useState(0)
  const [selectedLineId, setSelectedLineId] = useState(lines[0]?.id ?? '')
  const [note, setNote] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)

  const resetForm = () => {
    setAmount(0)
    setNote('')
    setSelectedLineId(lines[0]?.id ?? '')
    setEditingId(null)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (amount <= 0 || !selectedLineId) return
    const payload = {
      lineId: selectedLineId,
      amount,
      date: today,
      note: note.trim() || undefined,
    }
    if (editingId) {
      onUpdateExpense(editingId, payload)
    } else {
      onAddExpense(payload)
    }
    resetForm()
  }

  const startEdit = (expense: Expense) => {
    setEditingId(expense.id)
    setAmount(expense.amount)
    setSelectedLineId(expense.lineId)
    setNote(expense.note ?? '')
  }

  const tryRemove = (expense: Expense) => {
    const line = lines.find((l) => l.id === expense.lineId)
    const label = line?.detail ?? 'este gasto'
    if (!window.confirm(`¿Eliminar ${label} por ${money(expense.amount)}?`)) return
    if (editingId === expense.id) resetForm()
    onRemoveExpense(expense.id)
  }

  const lineLabel = (id: string) =>
    lineOptions.find((o) => o.value === id)?.label ?? '—'

  return (
    <div className="view">
      <h2 className="view-title">Captura rápida</h2>
      <p className="hint">Montos en pesos mexicanos (MXN). Captura rápida del día.</p>

      <form className="quick-form" onSubmit={submit}>
        {editingId && (
          <p className="hint editing-banner">Editando gasto — guarda o cancela.</p>
        )}
        <label>
          Monto del gasto
          <MoneyInput value={amount} onChange={setAmount} autoFocus={!editingId} />
        </label>
        <label>
          Rubro / detalle
          <AccentSelect
            value={selectedLineId}
            onChange={setSelectedLineId}
            options={lineOptions}
          />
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
          {editingId ? 'Guardar cambios' : 'Registrar gasto'}
        </button>
        {editingId && (
          <button type="button" className="btn" onClick={resetForm}>
            Cancelar edición
          </button>
        )}
      </form>

      <section className="block">
        <h3>Últimos gastos</h3>
        {plan.expenses.length === 0 ? (
          <p className="hint">Aún no hay gastos este mes.</p>
        ) : (
          <ul className="list expense-list">
            {[...plan.expenses]
              .reverse()
              .slice(0, 12)
              .map((e) => {
                const isEditing = editingId === e.id
                return (
                  <li
                    key={e.id}
                    className={`expense-item ${isEditing ? 'expense-item-editing' : ''}`}
                  >
                    <div className="expense-item-text">
                      <span className="expense-item-cat">{lineLabel(e.lineId)}</span>
                      {e.note ? (
                        <span className="expense-item-note">{e.note}</span>
                      ) : null}
                    </div>
                    <span className="expense-item-amount">{money(e.amount)}</span>
                    <div className="expense-item-actions">
                      <button
                        type="button"
                        className="btn ghost"
                        onClick={() => startEdit(e)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn ghost danger"
                        onClick={() => tryRemove(e)}
                      >
                        Quitar
                      </button>
                    </div>
                  </li>
                )
              })}
          </ul>
        )}
      </section>
    </div>
  )
}