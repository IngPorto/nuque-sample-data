import { describe, expect, it } from 'vitest'

describe('progressQueue', () => {
  it('la instantánea es estable entre lecturas (requisito de useSyncExternalStore)', async () => {
    ;(globalThis as Record<string, unknown>).localStorage = { getItem: () => null, setItem: () => undefined }
    const q = await import('../src/data/progressQueue')
    expect(q.pendingEntries()).toBe(q.pendingEntries())
  })
})
