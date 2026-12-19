import { useMemo, useState } from 'react'
import { MonthPicker } from './components/MonthPicker'
import { useFinanceStore } from './hooks/useFinanceStore'
import { useTheme } from './hooks/useTheme'
import { TAB_ACCENTS } from './lib/tabAccents'
import { TABS, type TabId } from './lib/tabs'
import { AnualView } from './views/AnualView'
import { DatosView } from './views/DatosView'
import { AhorroView } from './views/AhorroView'
import { PresupuestoView } from './views/PresupuestoView'
import { RapidoView } from './views/RapidoView'
import { ResumenView } from './views/ResumenView'
import { TarjetasView } from './views/TarjetasView'

function App() {
  const [tab, setTab] = useState<TabId>('rapido')
  const store = useFinanceStore()
  const { theme, toggleTheme } = useTheme()
  const currentSurplus = store.projection[0]?.surplus ?? 0

  const accent = TAB_ACCENTS[tab]

  const { yearMin, yearMax } = useMemo(() => {
    const activeY = Number(store.state.activeMonth.split('-')[0])
    let minY = activeY
    let maxY = activeY
    for (const k of Object.keys(store.state.months)) {
      const y = Number(k.split('-')[0])
      if (!Number.isNaN(y)) {
        minY = Math.min(minY, y)
        maxY = Math.max(maxY, y)
      }
    }
    return { yearMin: minY - 8, yearMax: maxY + 12 }
  }, [store.state.activeMonth, store.state.months])

  return (
    <div
      className="app"
      style={{ ['--tab-accent' as string]: accent }}
      data-active-tab={tab}
    >
      <header className="header">
        <button
          type="button"
          className="btn icon theme-toggle"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
          title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
        >
          <span aria-hidden>{theme === 'dark' ? '☀' : '☽'}</span>
        </button>
        <div className="month-nav">
          <button
            type="button"
            className="btn icon"
            onClick={() => store.shiftMonth(-1)}
            aria-label="Mes anterior"
          >
            ←
          </button>
          <MonthPicker
            value={store.state.activeMonth}
            onChange={store.setActiveMonth}
            yearMin={yearMin}
            yearMax={yearMax}
          />
          <button
            type="button"
            className="btn icon"
            onClick={() => store.shiftMonth(1)}
            aria-label="Mes siguiente"
          >
            →
          </button>
        </div>
      </header>

      <nav className="tabs tabs-scroll" aria-label="Secciones">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tab-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            <span className="tab-btn-label">{t.label}</span>
          </button>
        ))}
      </nav>

      <main className="main">
        {tab === 'resumen' && (
          <ResumenView
            state={store.state}
            plan={store.activePlan}
            projectionSurplus={currentSurplus}
          />
        )}
        {tab === 'rapido' && (
          <RapidoView
            plan={store.activePlan}
            onAddExpense={store.addExpense}
          />
        )}
        {tab === 'presupuesto' && (
          <PresupuestoView
            activeMonth={store.state.activeMonth}
            plan={store.activePlan}
            onUpdatePlan={store.updatePlan}
            onDeleteCategory={store.deleteCategory}
            onCopyToNextMonth={store.copyCategoriesToNextMonth}
          />
        )}
        {tab === 'ahorro' && (
          <AhorroView
            activeMonth={store.state.activeMonth}
            plan={store.activePlan}
            onUpdatePlan={store.updatePlan}
            onCopyToNextMonth={store.copySavingsToNextMonth}
          />
        )}
        {tab === 'tarjetas' && (
          <TarjetasView
            state={store.state}
            projection={store.projection}
            onSaveCard={store.upsertCard}
            onRemoveCard={store.removeCard}
            onAddMsi={store.addMsi}
            onRemoveMsi={store.removeMsi}
          />
        )}
        {tab === 'anual' && <AnualView state={store.state} />}
        {tab === 'datos' && (
          <DatosView
            state={store.state}
            onReplaceState={store.replaceState}
          />
        )}
      </main>
    </div>
  )
}

export default App