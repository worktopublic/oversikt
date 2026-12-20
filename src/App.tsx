import { useMemo, useState, type KeyboardEvent } from 'react'
import { MonthPicker } from './components/MonthPicker'
import { useFinanceStore } from './hooks/useFinanceStore'
import { useTheme } from './hooks/useTheme'
import { TAB_ACCENTS } from './lib/tabAccents'
import {
  DEFAULT_TAB_LABELS,
  getTabLabel,
  TAB_LABEL_MAX_LEN,
  TABS,
  type TabId,
} from './lib/tabs'
import { AnualView } from './views/AnualView'
import { DatosView } from './views/DatosView'
import { AhorroView } from './views/AhorroView'
import { PresupuestoView } from './views/PresupuestoView'
import { RapidoView } from './views/RapidoView'
import { ResumenView } from './views/ResumenView'
import { TarjetasView } from './views/TarjetasView'

function App() {
  const [tab, setTab] = useState<TabId>('rapido')
  const [editingTabId, setEditingTabId] = useState<TabId | null>(null)
  const [editingTabDraft, setEditingTabDraft] = useState('')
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

  const beginTabEdit = (id: TabId) => {
    setEditingTabId(id)
    setEditingTabDraft(getTabLabel(id, store.state.tabLabels))
  }

  const commitTabEdit = () => {
    if (editingTabId) {
      store.setTabLabel(editingTabId, editingTabDraft)
    }
    setEditingTabId(null)
  }

  const cancelTabEdit = () => {
    setEditingTabId(null)
  }

  const onTabLabelKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      commitTabEdit()
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      cancelTabEdit()
    }
  }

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
        {TABS.map((t) => {
          const label = getTabLabel(t.id, store.state.tabLabels)
          const isEditing = editingTabId === t.id
          return (
            <button
              key={t.id}
              type="button"
              className={`tab-btn ${tab === t.id ? 'active' : ''} ${isEditing ? 'tab-btn-editing' : ''}`}
              onClick={() => {
                if (isEditing) return
                if (editingTabId) commitTabEdit()
                setTab(t.id)
              }}
              onDoubleClick={(e) => {
                e.preventDefault()
                beginTabEdit(t.id)
              }}
              title={
                isEditing
                  ? undefined
                  : `${label} — doble clic para renombrar`
              }
            >
              {isEditing ? (
                <input
                  type="text"
                  className="tab-label-edit"
                  value={editingTabDraft}
                  maxLength={TAB_LABEL_MAX_LEN}
                  aria-label={`Nombre de la sección ${DEFAULT_TAB_LABELS[t.id]}`}
                  onChange={(e) => setEditingTabDraft(e.target.value)}
                  onBlur={commitTabEdit}
                  onKeyDown={onTabLabelKeyDown}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                />
              ) : (
                <span className="tab-btn-label">{label}</span>
              )}
            </button>
          )
        })}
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
            onUpdateExpense={store.updateExpense}
            onRemoveExpense={store.removeExpense}
          />
        )}
        {tab === 'presupuesto' && (
          <PresupuestoView
            activeMonth={store.state.activeMonth}
            plan={store.activePlan}
            onUpdatePlan={store.updatePlan}
            onDeleteBudgetLine={store.deleteCategory}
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
            onSetTabLabel={store.setTabLabel}
            onResetTabLabels={store.resetTabLabels}
          />
        )}
      </main>
    </div>
  )
}

export default App