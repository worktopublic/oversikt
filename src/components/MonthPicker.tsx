import { useEffect, useId, useRef, useState } from 'react'
import { monthLabel } from '../lib/month'
import type { MonthKey } from '../types/finance'

const MONTHS: { num: number; short: string }[] = [
  { num: 1, short: 'ENE' },
  { num: 2, short: 'FEB' },
  { num: 3, short: 'MAR' },
  { num: 4, short: 'ABR' },
  { num: 5, short: 'MAY' },
  { num: 6, short: 'JUN' },
  { num: 7, short: 'JUL' },
  { num: 8, short: 'AGO' },
  { num: 9, short: 'SEPT' },
  { num: 10, short: 'OCT' },
  { num: 11, short: 'NOV' },
  { num: 12, short: 'DIC' },
]

function parseKey(key: MonthKey): { year: number; month: number } {
  const [year, month] = key.split('-').map(Number)
  return { year, month }
}

function toKey(year: number, month: number): MonthKey {
  return `${year}-${String(month).padStart(2, '0')}`
}

type Props = {
  value: MonthKey
  onChange: (key: MonthKey) => void
  yearMin: number
  yearMax: number
}

export function MonthPicker({ value, onChange, yearMin, yearMax }: Props) {
  const autoId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [viewYear, setViewYear] = useState(() => parseKey(value).year)
  const [pickYear, setPickYear] = useState(false)

  const { year: activeYear, month: activeMonth } = parseKey(value)

  useEffect(() => {
    if (!open) setViewYear(activeYear)
  }, [value, open, activeYear])

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false)
        setPickYear(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setPickYear(false)
      }
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const years: number[] = []
  for (let y = yearMin; y <= yearMax; y++) years.push(y)

  const shiftYear = (delta: number) => {
    setViewYear((y) => Math.min(yearMax, Math.max(yearMin, y + delta)))
  }

  const pickMonth = (month: number) => {
    onChange(toKey(viewYear, month))
    setOpen(false)
    setPickYear(false)
  }

  return (
    <div className="month-picker" ref={rootRef}>
      <button
        type="button"
        className="month-picker-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Mes en curso"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="month-picker-trigger-label">{monthLabel(value)}</span>
        <span className="month-picker-chevron" aria-hidden>
          ▾
        </span>
      </button>

      {open && (
        <div
          className="month-picker-panel"
          role="dialog"
          aria-label={pickYear ? 'Elegir año' : 'Elegir mes'}
        >
          <div className="month-picker-year-row">
            <button
              type="button"
              className="btn icon month-picker-year-nav"
              aria-label="Año anterior"
              disabled={viewYear <= yearMin}
              onClick={() => shiftYear(-1)}
            >
              ‹
            </button>
            <button
              type="button"
              className="month-picker-year-toggle"
              aria-expanded={pickYear}
              onClick={() => setPickYear((v) => !v)}
            >
              {viewYear}
              <span aria-hidden>▾</span>
            </button>
            <button
              type="button"
              className="btn icon month-picker-year-nav"
              aria-label="Año siguiente"
              disabled={viewYear >= yearMax}
              onClick={() => shiftYear(1)}
            >
              ›
            </button>
          </div>

          {pickYear ? (
            <div className="month-picker-year-grid">
              {years.map((y) => (
                <button
                  key={y}
                  type="button"
                  className={`month-picker-year-cell ${
                    y === viewYear ? 'selected' : ''
                  } ${y === activeYear && activeYear !== viewYear ? 'active-value' : ''}`}
                  onClick={() => {
                    setViewYear(y)
                    setPickYear(false)
                  }}
                >
                  {y}
                </button>
              ))}
            </div>
          ) : (
            <div className="month-picker-month-grid" id={autoId}>
              {MONTHS.map(({ num, short }) => {
                const selected =
                  viewYear === activeYear && num === activeMonth
                return (
                  <button
                    key={num}
                    type="button"
                    className={`month-picker-month-cell ${selected ? 'selected' : ''}`}
                    onClick={() => pickMonth(num)}
                  >
                    {short}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}