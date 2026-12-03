/**
 * Cola de progreso pendiente, a nivel de aplicación (ronda 4 del crítico).
 *
 * Guardar el progreso de un reto es una transacción (fusiona y nunca baja de «resuelto», ver mergeProgress),
 * y sin conexión falla. Antes la marca de pendiente vivía en la página del reto y se perdía al navegar.
 * Ahora cada escritura entra a esta cola, que:
 * - se guarda en localStorage (sobrevive a navegar y a cerrar la pestaña),
 * - se reintenta al volver la red, cada 15 s y al iniciar sesión,
 * - avisa en toda la app (banner) y antes de cerrar la pestaña mientras haya algo pendiente.
 * Por cada (usuario, reto) solo queda la última versión: la fusión en el servidor conserva lo mejor de ambas.
 */
import type { Progress } from './types'

type Entry = { uid: string; cid: string; data: Omit<Progress, 'updatedAt'>; groups: string[]; since: number }
const KEY = 'nuque-pending-progress'
const TIMEOUT_MS = 8000

let entries: Record<string, Entry> = load()
// Instantánea estable para useSyncExternalStore: solo cambia de identidad cuando cambia la cola.
let snapshot: Entry[] = Object.values(entries)
const listeners = new Set<() => void>()
let flushing = false

function load(): Record<string, Entry> {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} }
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(entries)) } catch { /* sin localStorage: queda en memoria */ }
  snapshot = Object.values(entries)
  listeners.forEach(l => l())
}

export const pendingEntries = () => snapshot
export function subscribePending(l: () => void) { listeners.add(l); return () => { listeners.delete(l) } }

async function send(e: Entry) {
  const { saveProgress } = await import('./db')
  await Promise.race([
    saveProgress(e.uid, e.cid, e.data, e.groups),
    new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), TIMEOUT_MS)),
  ])
}

/** Encola y trata de enviar de inmediato. Resuelve `true` si quedó guardado en el servidor. */
export async function queueProgress(uid: string, cid: string, data: Omit<Progress, 'updatedAt'>, groups: string[]): Promise<boolean> {
  const key = `${uid}/${cid}`
  const entry: Entry = { uid, cid, data, groups, since: entries[key]?.since ?? Date.now() }
  entries = { ...entries, [key]: entry }
  persist()
  try {
    await send(entry)
    if (entries[key] === entry) { const { [key]: _, ...rest } = entries; entries = rest; persist() }
    return true
  } catch { return false }
}

/** Reintenta todo lo pendiente del usuario con sesión. */
export async function flushPending(uid: string | undefined) {
  if (!uid || flushing) return
  flushing = true
  try {
    for (const [key, e] of Object.entries(entries)) {
      if (e.uid !== uid) continue
      try {
        await send(e)
        if (entries[key] === e) { const { [key]: _, ...rest } = entries; entries = rest; persist() }
      } catch { break } // sin conexión: se reintenta más tarde
    }
  } finally { flushing = false }
}
