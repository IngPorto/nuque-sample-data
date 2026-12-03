import { describe, expect, it } from 'vitest'
import { mergeProgress } from '../src/data/merge'

describe('mergeProgress', () => {
  const solved = { status: 'solved' as const, attempts: 3, failed: 2, hints: 1, timeMs: 60_000, startedAt: 10, solvedAt: 99, updatedAt: 100 }
  it('una vista vieja «en curso» no deshace un reto resuelto', () => {
    const m = mergeProgress(solved, { status: 'started', attempts: 0, failed: 0, hints: 0, timeMs: 21_000, startedAt: 50 })
    expect(m).toMatchObject({ status: 'solved', attempts: 3, failed: 2, hints: 1, timeMs: 60_000, startedAt: 10, solvedAt: 99 })
  })
  it('los contadores nunca bajan y el tiempo en curso tampoco', () => {
    const m = mergeProgress({ ...solved, status: 'started', solvedAt: undefined }, { status: 'started', attempts: 1, failed: 0, hints: 0, timeMs: 5_000 })
    expect(m).toMatchObject({ status: 'started', attempts: 3, failed: 2, hints: 1, timeMs: 60_000 })
  })
  it('sin documento previo guarda tal cual', () => {
    expect(mergeProgress(undefined, { status: 'started', attempts: 0, failed: 0, hints: 0, timeMs: 0 })).toMatchObject({ status: 'started' })
  })
})
