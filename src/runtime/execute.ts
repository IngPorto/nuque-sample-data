/**
 * Ejecuta el código generado por los bloques contra una petición simulada y devuelve la respuesta.
 * Es una función pura: la usan el Worker (navegador) y las pruebas (Node). Ver docs/adr/0004.
 *
 * El código de un servicio es el cuerpo de un manejador estilo Express: recibe `req` y `res`.
 * Aquí `res` no escribe en una red: registra estado, tipo y cuerpo para mostrarlos en Nuque.
 */

export type Method = 'GET' | 'POST'
export type BodyType = 'html' | 'json' | 'text' | 'xml' | 'csv'

export interface SimRequest {
  method: Method
  query: Record<string, string>
  body?: unknown
  headers?: Record<string, string>
}

export type ErrorKind = 'undefined-value' | 'not-defined' | 'not-function' | 'loop' | 'syntax' | 'timeout' | 'other'
export type WarningCode = 'double-response' | 'after-response' | 'bad-redirect'

export interface SimResponse {
  responded: boolean
  status: number
  type: BodyType
  body: string
  redirect?: string
  logs: string[]
  warnings: WarningCode[]
  error?: { kind: ErrorKind; message: string; blockId?: string }
  /** Último bloque ejecutado (solo con código instrumentado): permite señalarlo en el editor. */
  lastBlockId?: string
  steps: number
}

/** IP de documentación (RFC 5737): el simulador nunca expone una IP real. */
export const SIMULATED_IP = '203.0.113.24'
export const STEP_LIMIT = 200_000

class LoopLimit extends Error {}

const TYPES: Record<string, BodyType> = {
  html: 'html', 'text/html': 'html', json: 'json', 'application/json': 'json',
  text: 'text', 'text/plain': 'text', plain: 'text', xml: 'xml', 'application/xml': 'xml', 'text/xml': 'xml',
  csv: 'csv', 'text/csv': 'csv',
}
const normType = (t: unknown): BodyType => TYPES[String(t).toLowerCase()] ?? 'text'

export function formatValue(v: unknown): string {
  if (typeof v === 'string') return v
  if (v === undefined) return 'undefined'
  try { return JSON.stringify(v) ?? String(v) } catch { return String(v) }
}

function classify(e: unknown): { kind: ErrorKind; message: string } {
  if (e instanceof LoopLimit) return { kind: 'loop', message: e.message }
  const message = e instanceof Error ? e.message : String(e)
  if (e instanceof SyntaxError) return { kind: 'syntax', message }
  if (e instanceof TypeError && /undefined|null/.test(message)) return { kind: 'undefined-value', message }
  if (e instanceof TypeError && /is not a function/.test(message)) return { kind: 'not-function', message }
  if (e instanceof ReferenceError) return { kind: 'not-defined', message }
  return { kind: 'other', message }
}

export function executeService(code: string, request: SimRequest): SimResponse {
  const logs: string[] = []
  const warnings: WarningCode[] = []
  const state = { responded: false, status: 200, type: undefined as BodyType | undefined, body: '', redirect: undefined as string | undefined }
  let lastBlockId: string | undefined
  let steps = 0

  const warn = (w: WarningCode) => { if (!warnings.includes(w)) warnings.push(w) }
  const finish = (body: unknown, fallbackType: BodyType) => {
    if (state.responded) { warn('double-response'); return }
    state.responded = true
    if (body !== null && typeof body === 'object') { state.type ??= 'json'; state.body = JSON.stringify(body, null, 2) }
    else { state.type ??= fallbackType; state.body = body === undefined || body === null ? '' : String(body) }
  }

  const res = {
    status(n: unknown) { if (state.responded) warn('after-response'); const v = Number(n); state.status = Number.isInteger(v) && v >= 100 && v <= 599 ? v : 500; return res },
    type(t: unknown) { if (state.responded) warn('after-response'); state.type = normType(t); return res },
    send(v: unknown) { finish(v, 'html'); return res },
    json(v: unknown) { if (!state.responded) state.type = 'json'; finish(v === undefined ? null : v, 'json'); if (state.body === '') state.body = 'null'; return res },
    redirect(url: unknown) {
      if (state.responded) { warn('double-response'); return res }
      const target = String(url ?? '')
      if (!/^https?:\/\//i.test(target) && !target.startsWith('/')) warn('bad-redirect')
      state.responded = true; state.status = 302; state.redirect = target; state.type = 'text'; state.body = ''
      return res
    },
  }

  const headers: Record<string, string> = {}
  for (const [k, v] of Object.entries(request.headers ?? {})) headers[k.toLowerCase()] = String(v)
  const req = Object.freeze({
    method: request.method,
    query: Object.freeze({ ...request.query }),
    body: request.method === 'POST' ? request.body ?? {} : {},
    headers: Object.freeze(headers),
    ip: SIMULATED_IP,
    get: (name: string) => headers[String(name).toLowerCase()],
  })

  const out = (...a: unknown[]) => { if (logs.length < 200) logs.push(a.map(formatValue).join(' ')) }
  const sandboxConsole = Object.freeze({ log: out, info: out, warn: out, error: out })
  const trace = (id: string) => { lastBlockId = id; if (++steps > STEP_LIMIT) throw new LoopLimit('step limit') }
  const loop = () => { if (++steps > STEP_LIMIT) throw new LoopLimit('step limit') }

  let error: SimResponse['error']
  try {
    // Los parámetros sombrean los globales más comunes; el aislamiento real lo dan el Worker y su CSP.
    // eslint-disable-next-line no-new-func
    const fn = new Function('req', 'res', 'console', '__trace', '__loop', 'self', 'globalThis', 'window', 'postMessage', 'fetch', 'importScripts', 'XMLHttpRequest',
      '"use strict";\n' + code)
    fn(req, res, sandboxConsole, trace, loop)
  } catch (e) {
    error = { ...classify(e), blockId: lastBlockId }
  }

  return {
    responded: state.responded,
    status: error && !state.responded ? 500 : state.status,
    type: state.type ?? 'html',
    body: state.body,
    redirect: state.redirect,
    logs, warnings, error, lastBlockId, steps,
  }
}
