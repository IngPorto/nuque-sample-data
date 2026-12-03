import type { Lang } from '../blocks/messages'
import type { SimResponse } from '../runtime/execute'
import type { Challenge, Expectation, L10n } from './challenges'

export type FailReason = 'error' | 'no-response' | 'status' | 'body' | 'includes' | 'not-json' | 'json' | 'redirect' | 'type'

export interface TestResult {
  index: number
  pass: boolean
  reason?: FailReason
  /** Qué se esperaba y qué llegó, ya en texto para mostrar. */
  expected?: string
  actual?: string
  field?: string
  response: SimResponse
}

const pick = (v: string | L10n, lang: Lang) => (typeof v === 'string' ? v : v[lang])

/** Sin mayúsculas, tildes, espacios dobles ni punto final: se evalúa el concepto, no la tipografía. */
export const normalize = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim().replace(/[.!¡]+$/, '').trim()

export function check(expect: Expectation, res: SimResponse, lang: Lang): Omit<TestResult, 'index' | 'response'> {
  if (res.error) return { pass: false, reason: 'error', actual: res.error.message }
  if (!res.responded) return { pass: false, reason: 'no-response' }
  if (expect.responds) return { pass: true }
  if (expect.status !== undefined && res.status !== expect.status) return { pass: false, reason: 'status', expected: String(expect.status), actual: String(res.status) }
  if (expect.redirect !== undefined && res.redirect !== expect.redirect) return { pass: false, reason: 'redirect', expected: expect.redirect, actual: res.redirect ?? '' }
  if (expect.body !== undefined) {
    const want = pick(expect.body, lang)
    if (normalize(res.body) !== normalize(want)) return { pass: false, reason: 'body', expected: want, actual: res.body }
  }
  if (expect.includes !== undefined) {
    const want = pick(expect.includes, lang)
    if (!normalize(res.body).includes(normalize(want))) return { pass: false, reason: 'includes', expected: want, actual: res.body }
  }
  if (expect.type !== undefined && res.type !== expect.type) return { pass: false, reason: 'type', expected: expect.type, actual: res.type }
  if (expect.json) {
    let data: unknown
    try { data = JSON.parse(res.body) } catch { return { pass: false, reason: 'not-json', actual: res.body } }
    for (const [k, v] of Object.entries(expect.json)) {
      const got = (data as Record<string, unknown> | null)?.[k]
      if (JSON.stringify(got) !== JSON.stringify(v)) return { pass: false, reason: 'json', field: k, expected: JSON.stringify(v), actual: got === undefined ? 'undefined' : JSON.stringify(got) }
    }
  }
  return { pass: true }
}

/** Corre todas las pruebas de un reto con el ejecutor que se le pase (Worker en el navegador, directo en Node). */
export async function grade(challenge: Challenge, code: string, lang: Lang, run: (code: string, req: Challenge['tests'][number]['request']) => Promise<SimResponse> | SimResponse): Promise<TestResult[]> {
  const out: TestResult[] = []
  for (const [index, t] of challenge.tests.entries()) {
    const response = await run(code, t.request)
    out.push({ index, response, ...check(t.expect, response, lang) })
  }
  return out
}
