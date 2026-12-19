import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const cloudSyncEnabled = Boolean(url && anonKey)

export const supabase: SupabaseClient | null = cloudSyncEnabled
  ? createClient(url!, anonKey!)
  : null

const TABLE = 'oversikt_sync'

export async function pullFromCloud(syncId: string): Promise<unknown | null> {
  if (!supabase || !syncId) return null
  const { data, error } = await supabase
    .from(TABLE)
    .select('payload')
    .eq('sync_id', syncId)
    .maybeSingle()
  if (error) throw error
  return data?.payload ?? null
}

export async function pushToCloud(syncId: string, payload: unknown): Promise<void> {
  if (!supabase || !syncId) return
  const { error } = await supabase.from(TABLE).upsert({
    sync_id: syncId,
    payload,
    updated_at: new Date().toISOString(),
  })
  if (error) throw error
}