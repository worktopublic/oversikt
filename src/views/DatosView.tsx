import { useState } from 'react'
import { APP_NAME } from '../lib/appConfig'
import { parseImportedState, saveState } from '../lib/storage'
import {
  cloudSyncEnabled,
  pullFromCloud,
  pushToCloud,
} from '../lib/supabaseClient'
import { getOrCreateSyncId, setSyncId } from '../lib/syncId'
import {
  DEFAULT_TAB_LABELS,
  getTabLabel,
  TAB_LABEL_MAX_LEN,
  TABS,
  type TabId,
} from '../lib/tabs'
import type { FinanceState } from '../types/finance'

type Props = {
  state: FinanceState
  onReplaceState: (state: FinanceState) => void
  onSetTabLabel: (id: TabId, label: string) => void
  onResetTabLabels: () => void
}

export function DatosView({
  state,
  onReplaceState,
  onSetTabLabel,
  onResetTabLabels,
}: Props) {
  const [syncId, setSyncIdLocal] = useState(() => getOrCreateSyncId())
  const [inputId, setInputId] = useState('')
  const [status, setStatus] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(syncId)
      setStatus('Código copiado al portapapeles.')
    } catch {
      setStatus('No se pudo copiar; selecciona el código manualmente.')
    }
  }

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${APP_NAME.toLowerCase()}-backup-${state.activeMonth}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    setStatus('Archivo descargado.')
  }

  const importFile = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json,.json'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      try {
        const text = await file.text()
        const next = parseImportedState(text)
        saveState(next)
        onReplaceState(next)
        setStatus('Datos importados correctamente.')
      } catch {
        setStatus('El archivo no es válido.')
      }
    }
    input.click()
  }

  const saveCloud = async () => {
    if (!cloudSyncEnabled || !syncId) return
    setBusy(true)
    setStatus(null)
    try {
      await pushToCloud(syncId, state)
      setStatus('Guardado en la nube.')
    } catch {
      setStatus('Error al guardar en la nube. Reintenta.')
    } finally {
      setBusy(false)
    }
  }

  const loadCloud = async (id: string) => {
    if (!cloudSyncEnabled || !id.trim()) return
    setBusy(true)
    setStatus(null)
    try {
      const payload = await pullFromCloud(id.trim())
      if (!payload) {
        setStatus('No hay datos para ese código.')
        return
      }
      const next = parseImportedState(JSON.stringify(payload))
      setSyncId(id.trim())
      setSyncIdLocal(id.trim())
      saveState(next)
      onReplaceState(next)
      setStatus('Datos recuperados de la nube.')
    } catch {
      setStatus('Error al cargar. Revisa el código o la conexión.')
    } finally {
      setBusy(false)
    }
  }

  const applyRecoveryCode = () => {
    const id = inputId.trim()
    if (!id) return
    setSyncId(id)
    setSyncIdLocal(id)
    if (cloudSyncEnabled) {
      void loadCloud(id)
    } else {
      setStatus(
        'Código guardado en este dispositivo. En la versión publicada con nube, se descargarán los datos.',
      )
    }
  }

  return (
    <div className="view">
      <h2 className="view-title">Tus datos</h2>
      <p className="hint">
        Al refrescar la página, los datos se mantienen en este navegador. Para
        usar otro navegador o celular, guarda tu <strong>código de datos</strong>{' '}
        o un archivo de respaldo.
      </p>

      <section className="block">
        <h3>Nombres de las secciones</h3>
        <p className="hint">
          Personaliza las etiquetas de la barra superior. También puedes hacer{' '}
          <strong>doble clic</strong> en una pestaña para editarla ahí.
        </p>
        <div className="income-table-wrap">
          <table className="income-table section-labels-table">
            <thead>
              <tr>
                <th className="income-table-concept" scope="col">
                  Sección
                </th>
                <th className="income-table-concept" scope="col">
                  Nombre visible
                </th>
              </tr>
            </thead>
            <tbody>
              {TABS.map((t) => (
                <tr key={t.id}>
                  <td className="income-table-concept">
                    <span className="muted-val">{DEFAULT_TAB_LABELS[t.id]}</span>
                  </td>
                  <td className="income-table-concept">
                    <input
                      type="text"
                      className="income-concept-input"
                      value={getTabLabel(t.id, state.tabLabels)}
                      maxLength={TAB_LABEL_MAX_LEN}
                      aria-label={`Nombre visible para ${DEFAULT_TAB_LABELS[t.id]}`}
                      onChange={(e) => onSetTabLabel(t.id, e.target.value)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          className="btn"
          onClick={onResetTabLabels}
          disabled={!state.tabLabels}
        >
          Restaurar nombres predeterminados
        </button>
      </section>

      <section className="block">
        <h3>Código de datos</h3>
        <p className="hint">
          Es tu llave personal. Quien tenga este código puede leer y cambiar tus
          finanzas en la nube — no lo compartas en público.
        </p>
        <code className="sync-code">{syncId || '—'}</code>
        <div className="row-actions">
          <button type="button" className="btn" onClick={copyCode}>
            Copiar código
          </button>
          {cloudSyncEnabled && (
            <button
              type="button"
              className="btn primary"
              disabled={busy || !syncId}
              onClick={() => void saveCloud()}
            >
              Guardar en la nube ahora
            </button>
          )}
        </div>
      </section>

      <section className="block">
        <h3>Otro navegador o dispositivo</h3>
        <label>
          Pegar código guardado
          <input
            type="text"
            value={inputId}
            onChange={(e) => setInputId(e.target.value)}
            placeholder="Pega tu código UUID aquí"
          />
        </label>
        <button
          type="button"
          className="btn primary"
          disabled={busy || !inputId.trim()}
          onClick={applyRecoveryCode}
        >
          Recuperar mis datos
        </button>
      </section>

      <section className="block">
        <h3>Archivo de respaldo</h3>
        <p className="hint">Sin nube: exporta e importa el JSON en otro equipo.</p>
        <div className="row-actions">
          <button type="button" className="btn" onClick={exportFile}>
            Exportar JSON
          </button>
          <button type="button" className="btn" onClick={importFile}>
            Importar JSON
          </button>
        </div>
      </section>

      {status && <p className="status-msg">{status}</p>}
    </div>
  )
}