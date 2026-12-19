import { useState } from 'react'
import {
  formatAccountingAmount,
  parseAmount,
  roundMoney,
} from '../lib/format'

type Props = {
  value: number
  onChange: (n: number) => void
  placeholder?: string
  autoFocus?: boolean
  className?: string
}

export function MoneyInput({
  value,
  onChange,
  placeholder = '0.00',
  autoFocus,
  className = '',
}: Props) {
  const [focused, setFocused] = useState(false)
  const [draft, setDraft] = useState('')

  const showValue = focused
    ? draft
    : value === 0
      ? ''
      : formatAccountingAmount(value)

  return (
    <div className={`money-input-wrap ${className}`.trim()}>
      <span className="money-input-currency" aria-hidden="true">
        $
      </span>
      <input
        type="text"
        inputMode="decimal"
        className="money-input"
        placeholder={placeholder}
        autoFocus={autoFocus}
        aria-label="Monto en pesos"
        value={showValue}
        onFocus={() => {
          setFocused(true)
          setDraft(value === 0 ? '' : formatAccountingAmount(value))
        }}
        onChange={(e) => {
          const raw = e.target.value
          setDraft(raw)
          onChange(parseAmount(raw))
        }}
        onBlur={() => {
          const rounded = roundMoney(parseAmount(draft))
          setFocused(false)
          onChange(rounded)
        }}
      />
    </div>
  )
}