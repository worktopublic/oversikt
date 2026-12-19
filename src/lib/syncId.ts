import { SYNC_ID_KEY } from './appConfig'

export function getOrCreateSyncId(): string {
  try {
    const existing = localStorage.getItem(SYNC_ID_KEY)
    if (existing) return existing
    const id = crypto.randomUUID()
    localStorage.setItem(SYNC_ID_KEY, id)
    return id
  } catch {
    return ''
  }
}

export function setSyncId(id: string): void {
  localStorage.setItem(SYNC_ID_KEY, id.trim())
}