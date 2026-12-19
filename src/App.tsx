import { useState } from 'react'
import { useFinanceStore } from './hooks/useFinanceStore'
import { APP_NAME, APP_TAGLINE } from './lib/appConfig'
import { monthLabel } from './lib/month'
import { TAB_ACCENTS } from './lib/tabAccents'
import { TABS, type TabId } from './lib/tabs'
import { AnualView } from './views/AnualView'
import { DatosView } from './views/DatosView'
import { PresupuestoView } from './views/PresupuestoView'
import { RapidoView } from './views/RapidoView'
import { ResumenView } from './views/ResumenView'
import { TarjetasView } from './views/TarjetasView'

function App() {
  const [tab, setTab] = useState<TabId>('rapido')
  const store = useFinanceStore()
  const currentSurplus = store.projection[0]?.surplus ?? 0

  const accent = TAB_ACCENTS[tab]

  return (
    <div
      className="app"
      style={{ ['--tab-accent' as string]: accent }}
      data-active-tab={tab}
    >
      <header className="header">
        <div className="brand">
          <span className="logo">{APP_NAME}</span>
          <span className="tagline">{APP_TAGLINE}</span>
        </div>
        <div className="month-nav">
          <button
            type="button"
            className="btn icon"
            onClick={() => store.shiftMonth(-1)}
            aria-label="Mes anterior"
          >
            ←
          </button>
          <span className="month-pill">{monthLabel(store.state.activeMonth)}</span>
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
            onIncome={(income) => store.updatePlan({ income })}
            onSavings={(savingsTarget) => store.updatePlan({ savingsTarget })}
          />
        )}
        {tab === 'presupuesto' && (
          <PresupuestoView
            activeMonth={store.state.activeMonth}
            plan={store.activePlan}
            onChange={(categories) => store.updatePlan({ categories })}
            onDeleteCategory={store.deleteCategory}
            onCopyToNextMonth={store.copyBudgetToNextMonth}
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