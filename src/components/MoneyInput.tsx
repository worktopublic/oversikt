import { parseAmount } from '../lib/format'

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
  placeholder = '0',
  autoFocus,
  className = '',
}: Props) {
  return (
    <input
      type="text"
      inputMode="decimal"
      className={`money-input ${className}`}
      placeholder={placeholder}
      autoFocus={autoFocus}
      value={value === 0 ? '' : String(value)}
      onChange={(e) => onChange(parseAmount(e.target.value))}
    />
  )
}