import type { Progress } from './types'

const now = () => Date.now()

/**
 * Fusiona con el documento del servidor en una transacción: los contadores nunca bajan y un reto resuelto
 * sigue resuelto (con su tiempo y fecha originales), aunque otra pestaña o una vista vieja guarde después.
 * Sin conexión la transacción falla y no queda ninguna escritura en cola.
 */
export function mergeProgress(server: Progress | undefined, p: Omit<Progress, 'updatedAt'>): Progress {
  const merged: Progress = { ...p, updatedAt: now() }
  if (!server) return merged
  merged.attempts = Math.max(server.attempts ?? 0, p.attempts)
  merged.failed = Math.max(server.failed ?? 0, p.failed)
  merged.hints = Math.max(server.hints ?? 0, p.hints)
  if (server.startedAt) merged.startedAt = Math.min(server.startedAt, p.startedAt ?? server.startedAt)
  if (server.status === 'solved') {
    merged.status = 'solved'
    merged.timeMs = server.timeMs
    if (server.solvedAt) merged.solvedAt = server.solvedAt
  } else if (p.status !== 'solved') merged.timeMs = Math.max(server.timeMs ?? 0, p.timeMs)
  return merged
}

