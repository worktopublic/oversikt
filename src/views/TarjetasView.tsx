import { useState } from 'react'
import { AccentSelect } from '../components/AccentSelect'
import { MoneyInput } from '../components/MoneyInput'
import { money } from '../lib/format'
import { monthLabel } from '../lib/month'
import { DEFAULT_MSI_START_MONTH } from '../lib/categories'
import { CARD_COLOR_OPTIONS, DEFAULT_CARD_COLOR } from '../lib/cardColors'
import { simulateMsi } from '../lib/projections'
import type {
  CreditCard,
  FinanceState,
  MonthProjectionRow,
  MSIPurchase,
} from '../types/finance'

type Props = {
  state: FinanceState
  projection: MonthProjectionRow[]
  onSaveCard: (card: CreditCard) => void
  onRemoveCard: (id: string) => void
  onAddMsi: (msi: Omit<MSIPurchase, 'id'>) => void
  onRemoveMsi: (id: string) => void
}

const emptyCard = (): CreditCard => ({
  id: crypto.randomUUID(),
  name: '',
  balance: 0,
  creditLine: 0,
  monthlyPayment: 0,
  color: DEFAULT_CARD_COLOR,
})

export function TarjetasView({
  state,
  projection,
  onSaveCard,
  onRemoveCard,
  onAddMsi,
  onRemoveMsi,
}: Props) {
  const [draft, setDraft] = useState<CreditCard | null>(null)
  const [simAmount, setSimAmount] = useState(0)
  const [simMonths, setSimMonths] = useState(6)
  const [simCardId, setSimCardId] = useState(state.cards[0]?.id ?? '')
  const [simLabel, setSimLabel] = useState('')
  const [simStartMonth, setSimStartMonth] = useState(DEFAULT_MSI_START_MONTH)

  const sim =
    simAmount > 0 && simMonths > 0 && simCardId
      ? simulateMsi(state, {
          cardId: simCardId,
          label: simLabel || 'Compra MSI',
          totalAmount: simAmount,
          months: simMonths,
          startMonth: simStartMonth,
        })
      : null

  const commitSim = () => {
    if (!sim || !simCardId || simAmount <= 0) return
    onAddMsi({
      cardId: simCardId,
      label: simLabel || 'Compra MSI',
      totalAmount: simAmount,
      months: simMonths,
      startMonth: simStartMonth,
    })
    setSimAmount(0)
    setSimLabel('')
  }

  return (
    <div className="view">
      <h2 className="view-title">Tarjetas y MSI</h2>
      <p className="hint">
        Montos en MXN. Saldo actual y abono mensual (además de MSI). Los MSI
        nuevos empiezan por defecto en <strong>enero 2027</strong>.
      </p>

      <ul className="card-list">
        {state.cards.map((c) => (
          <li key={c.id} className="card-item">
            <span
              className="card-color-bar"
              style={{ background: c.color ?? DEFAULT_CARD_COLOR }}
              aria-hidden
            />
            <div>
              <strong>{c.name}</strong>
              <p className="hint">
                {c.creditLine > 0 && (
                  <>
                    Línea: {money(c.creditLine)} ·{' '}
                  </>
                )}
                Utilizado: {money(c.balance)}
                {c.creditLine > 0 && (
                  <> · Disponible: {money(Math.max(0, c.creditLine - c.balance))}</>
                )}
                {' · '}
                Abono: {money(c.monthlyPayment)}/mes
              </p>
            </div>
            <div className="card-actions">
              <button
                type="button"
                className="btn ghost"
                onClick={() =>
                  setDraft({
                    ...c,
                    creditLine: c.creditLine ?? 0,
                    color: c.color ?? DEFAULT_CARD_COLOR,
                  })
                }
              >
                Editar
              </button>
              <button
                type="button"
                className="btn ghost danger"
                onClick={() => onRemoveCard(c.id)}
              >
                Quitar
              </button>
            </div>
          </li>
        ))}
      </ul>

      <button type="button" className="btn" onClick={() => setDraft(emptyCard())}>
        + Tarjeta
      </button>

      {draft && (
        <div className="modal-backdrop" onClick={() => setDraft(null)} role="presentation">
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <h3>{draft.name ? 'Editar tarjeta' : 'Nueva tarjeta'}</h3>
            <label>
              Nombre
              <input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="Ej. BBVA, Nu…"
              />
            </label>
            <label>
              Línea de crédito
              <MoneyInput
                value={draft.creditLine}
                onChange={(n) => setDraft({ ...draft, creditLine: n })}
              />
            </label>
            <label>
              Saldo utilizado
              <MoneyInput
                value={draft.balance}
                onChange={(n) => setDraft({ ...draft, balance: n })}
              />
            </label>
            <label>
              Abono mensual planeo
              <MoneyInput
                value={draft.monthlyPayment}
                onChange={(n) => setDraft({ ...draft, monthlyPayment: n })}
              />
            </label>
            <fieldset className="color-fieldset">
              <legend>Color</legend>
              <div className="color-options">
                {CARD_COLOR_OPTIONS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    className={`color-swatch ${draft.color === hex ? 'selected' : ''}`}
                    style={{ background: hex }}
                    aria-label={`Color ${hex}`}
                    aria-pressed={draft.color === hex}
                    onClick={() => setDraft({ ...draft, color: hex })}
                  />
                ))}
              </div>
              <label className="color-custom">
                Otro color
                <input
                  type="color"
                  className="color-custom-input"
                  value={draft.color || DEFAULT_CARD_COLOR}
                  onChange={(e) =>
                    setDraft({ ...draft, color: e.target.value })
                  }
                />
              </label>
            </fieldset>
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={() => setDraft(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn primary"
                disabled={!draft.name.trim()}
                onClick={() => {
                  onSaveCard({
                    ...draft,
                    name: draft.name.trim(),
                    color: draft.color || DEFAULT_CARD_COLOR,
                  })
                  setDraft(null)
                }}
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="block">
        <h3>Simular compra a MSI</h3>
        {state.cards.length === 0 ? (
          <p className="hint">Agrega una tarjeta primero.</p>
        ) : (
          <>
            <div className="inline-fields">
              <label>
                Tarjeta
                <AccentSelect
                  value={simCardId}
                  onChange={setSimCardId}
                  options={state.cards.map((c) => ({
                    value: c.id,
                    label: `● ${c.name}`,
                  }))}
                />
              </label>
              <label>
                Total compra
                <MoneyInput value={simAmount} onChange={setSimAmount} />
              </label>
              <label>
                Meses
                <input
                  type="number"
                  min={1}
                  max={36}
                  value={simMonths}
                  onChange={(e) => setSimMonths(Number(e.target.value) || 1)}
                />
              </label>
              <label>
                Primer mes de cargo
                <input
                  type="month"
                  value={simStartMonth}
                  onChange={(e) => setSimStartMonth(e.target.value)}
                />
              </label>
            </div>
            <label>
              Descripción
              <input
                value={simLabel}
                onChange={(e) => setSimLabel(e.target.value)}
                placeholder="Ej. laptop, colchón…"
              />
            </label>
            {sim && (
              <>
                <p className="hint">
                  Cargo mensual MSI: <strong>{money(sim.monthlyCharge)}</strong>
                </p>
                <p className="hint">
                  En el mes actual, el sobrante bajaría a{' '}
                  <strong
                    className={
                      sim.projection[0]?.surplus >= 0 ? 'good' : 'bad'
                    }
                  >
                    {money(sim.projection[0]?.surplus ?? 0)}
                  </strong>{' '}
                  si agregas esta compra.
                </p>
              </>
            )}
            <button
              type="button"
              className="btn primary"
              disabled={!sim}
              onClick={commitSim}
            >
              Agregar MSI al plan
            </button>
          </>
        )}
      </section>

      {state.msiPlans.length > 0 && (
        <section className="block">
          <h3>MSI registrados</h3>
          <ul className="list">
            {state.msiPlans.map((m) => {
              const card = state.cards.find((c) => c.id === m.cardId)
              const monthly = m.months > 0 ? m.totalAmount / m.months : 0
              return (
                <li key={m.id} className="msi-row">
                  {card && (
                    <span
                      className="card-color-dot"
                      style={{ background: card.color ?? DEFAULT_CARD_COLOR }}
                      aria-hidden
                    />
                  )}
                  <div>
                    <span>{m.label}</span>
                    <span className="hint">
                      {card?.name} · {money(monthly)}/mes × {m.months} · desde{' '}
                      {monthLabel(m.startMonth)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn ghost danger"
                    onClick={() => onRemoveMsi(m.id)}
                  >
                    Quitar
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section className="block">
        <h3>Proyección 12 meses</h3>
        <div className="table-wrap">
          <table className="proj-table">
            <thead>
              <tr>
                <th>Mes</th>
                <th>Salidas</th>
                <th>MSI</th>
                <th>Sobra</th>
                <th>Deuda tarjetas</th>
              </tr>
            </thead>
            <tbody>
              {projection.map((row) => (
                <tr key={row.month}>
                  <td>{monthLabel(row.month)}</td>
                  <td>{money(row.totalOut)}</td>
                  <td>{money(row.msiPayments)}</td>
                  <td className={row.surplus >= 0 ? 'good' : 'bad'}>
                    {money(row.surplus)}
                  </td>
                  <td className="hint-cell">
                    {row.cardBalances.map((b) => (
                      <span key={b.cardId}>
                        {b.name}: {money(b.balance)}
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}