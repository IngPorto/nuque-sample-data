import { useMemo, useState } from 'react'
import type { SimRequest, SimResponse } from '../runtime/execute'
import type { Method } from '../runtime/execute'
import { useLang } from '../i18n'
import { CircleAlert, ExternalGlyph, Play } from './Glyphs'
import { Notice } from './ui'

// ───────── textos de estado y errores en lenguaje llano (heurística 9) ─────────
export function useRuntimeText() {
  const { L } = useLang()
  return useMemo(() => ({
    status: (s: number) => ({
      200: 'OK', 201: L('Creado', 'Created'), 302: L('Redirección', 'Redirect'), 400: L('Petición inválida', 'Bad request'),
      404: L('No encontrado', 'Not found'), 500: L('Error del servidor', 'Server error'),
    } as Record<number, string>)[s] ?? '',
    error: (kind: NonNullable<SimResponse['error']>['kind']) => ({
      'undefined-value': L('Se usó un valor que no existe («undefined»). Suele pasar al leer un campo que no llegó en la petición o una variable que todavía no tiene valor.',
        'A value that does not exist ("undefined") was used. This usually happens when reading a field that was not sent or a variable that has no value yet.'),
      'not-defined': L('Se usó algo que no está definido. Revisa que cada variable reciba un valor antes de usarla.', 'Something that is not defined was used. Check that each variable gets a value before it is used.'),
      'not-function': L('Se intentó usar como función algo que no lo es.', 'Something that is not a function was used as one.'),
      loop: L('El servicio repitió demasiadas veces y se detuvo. Revisa la condición del ciclo: puede que nunca deje de cumplirse.', 'The service repeated too many times and was stopped. Check the loop condition: it may never stop being true.'),
      timeout: L('El servicio tardó más de 1,5 segundos y se detuvo. Puede haber un ciclo que no termina.', 'The service took more than 1.5 seconds and was stopped. There may be a loop that never ends.'),
      syntax: L('El código generado no es válido. Revisa si hay bloques incompletos.', 'The generated code is not valid. Check for incomplete blocks.'),
      other: L('El servicio falló al ejecutarse.', 'The service failed while running.'),
    })[kind],
    noResponse: L('El servicio terminó sin responder. Agrega «responder con» en el camino que siguió la petición.', 'The service finished without responding. Add "respond with" on the path the request took.'),
    warning: (w: SimResponse['warnings'][number]) => ({
      'double-response': L('Se respondió más de una vez: solo cuenta la primera respuesta.', 'It responded more than once: only the first response counts.'),
      'after-response': L('Se cambió el código o el tipo después de responder, cuando ya no tiene efecto. Ponlos antes de «responder con».', 'The status or type was changed after responding, when it no longer has any effect. Put them before "respond with".'),
      'bad-redirect': L('La dirección de una redirección debe empezar por https:// o por /.', 'A redirect address must start with https:// or /.'),
    })[w],
  }), [L])
}

/** Muestra una respuesta simulada. El HTML se pinta en un iframe aislado sin scripts. */
export function ResponseView({ res, onGoToBlock, visitor }: { res: SimResponse; onGoToBlock?: (id: string) => void; visitor?: boolean }) {
  const { L } = useLang()
  const t = useRuntimeText()
  const [raw, setRaw] = useState(false)
  const statusClass = `status status-${String(res.status)[0]}`
  const safeRedirect = res.redirect && /^https?:\/\//i.test(res.redirect) ? res.redirect : undefined

  return (
    <div className="stack-sm">
      {res.error && (
        <Notice tone="error" icon={<CircleAlert size={18} />} title={L('El servicio falló', 'The service failed')}>
          <p>{t.error(res.error.kind)}</p>
          {res.error.kind !== 'timeout' && res.error.kind !== 'loop' && <p className="small"><code>{res.error.message}</code></p>}
          {res.error.blockId && onGoToBlock && <button className="btn btn-secondary btn-sm" style={{ marginTop: 8 }} onClick={() => onGoToBlock(res.error!.blockId!)}>{L('Ver el bloque donde falló', 'Show the block where it failed')}</button>}
        </Notice>
      )}
      {!res.error && !res.responded && <Notice tone="warn" title={L('Sin respuesta', 'No response')}>{t.noResponse}</Notice>}
      {res.warnings.map(w => <Notice key={w} tone="warn">{t.warning(w)}</Notice>)}

      {res.responded && (
        <section className="response" aria-label={L('Respuesta', 'Response')}>
          <div className="response-head">
            <span className={statusClass}>{res.status} {t.status(res.status)}</span>
            {!res.redirect && <span className="muted">{res.type.toUpperCase()}</span>}
            {res.type === 'html' && !res.redirect && res.body && (
              <button className="btn btn-ghost btn-sm" style={{ marginLeft: 'auto' }} onClick={() => setRaw(r => !r)} aria-pressed={raw}>
                {raw ? L('Ver como página', 'Show as page') : L('Ver el texto', 'Show raw text')}
              </button>
            )}
          </div>
          <div className="response-body">
            {res.redirect ? (
              <p>{L('Redirige a', 'Redirects to')} {safeRedirect
                ? <a href={safeRedirect} target="_blank" rel="noopener noreferrer nofollow">{safeRedirect} <ExternalGlyph size={14} aria-label={L('(se abre en otra pestaña)', '(opens in a new tab)')} /></a>
                : <code>{res.redirect || '""'}</code>}</p>
            ) : res.body === '' ? (
              <p className="muted">{L('(respuesta vacía)', '(empty response)')}</p>
            ) : res.type === 'html' && !raw ? (
              <iframe className="response-frame" title={L('Respuesta en HTML', 'HTML response')} sandbox="" srcDoc={`<!doctype html><meta charset="utf-8"><style>body{font:16px/1.5 system-ui,sans-serif;margin:12px;color:#1d2733}</style>${res.body}`} />
            ) : (
              <pre>{res.body}</pre>
            )}
          </div>
        </section>
      )}
      {(!visitor || res.logs.length > 0) && <ConsoleView logs={res.logs} />}
    </div>
  )
}

export function ConsoleView({ logs }: { logs: string[] }) {
  const { L } = useLang()
  return (
    <div>
      <h3 className="small muted" style={{ fontWeight: 600, marginBottom: 6 }}>{L('Consola', 'Console')}</h3>
      <div className="console" aria-live="polite">
        {logs.length ? logs.map((l, i) => <div key={i}>{l}</div>) : <div className="console-empty">{L('Usa «mostrar en consola» para ver valores aquí.', 'Use "log to console" to see values here.')}</div>}
      </div>
    </div>
  )
}

// ───────── simulador de peticiones ─────────
export interface SimInputs { query: string[]; body: string[] }

export function buildUrl(path: string, query: Record<string, string>) {
  const qs = new URLSearchParams(Object.entries(query).filter(([, v]) => v !== '')).toString()
  return qs ? `${path}?${qs}` : path
}

export function Simulator({ method, inputs, path, onRun, busy, initialQuery, shortcut = true }: {
  method: Method; inputs: SimInputs; path: string; onRun: (req: SimRequest) => void; busy?: boolean; initialQuery?: Record<string, string>; shortcut?: boolean
}) {
  const { L } = useLang()
  const [query, setQuery] = useState<Record<string, string>>(initialQuery ?? {})
  const [bodyText, setBodyText] = useState('')
  const [bodyError, setBodyError] = useState('')
  const template = useMemo(() => JSON.stringify(Object.fromEntries(inputs.body.map(k => [k, ''])), null, 2), [inputs.body])
  const body = bodyText || template

  const run = () => {
    if (method === 'POST') {
      let parsed: unknown
      try { parsed = JSON.parse(body || '{}') } catch { setBodyError(L('El cuerpo no es un JSON válido. Revisa comillas y comas.', 'The body is not valid JSON. Check quotes and commas.')); return }
      setBodyError('')
      onRun({ method, query, body: parsed })
    } else onRun({ method, query })
  }

  return (
    <form className="sim-form" onSubmit={e => { e.preventDefault(); run() }} aria-label={L('Probar el servicio', 'Try the service')}>
      <div className="sim-url" aria-label={L('Petición', 'Request')}><span className={`method method-${method}`}>{method}</span> {buildUrl(path, query)}</div>
      {inputs.query.length > 0 && inputs.query.map(name => (
        <div className="field" key={name}>
          <label className="label" htmlFor={`q-${name}`}>{L('Parámetro', 'Parameter')} <code>{name}</code></label>
          <input id={`q-${name}`} className="input" value={query[name] ?? ''} onChange={e => setQuery(q => ({ ...q, [name]: e.target.value }))} autoComplete="off" />
        </div>
      ))}
      {method === 'POST' && (
        <div className="field">
          <label className="label" htmlFor="sim-body">{L('Cuerpo (JSON)', 'Body (JSON)')}</label>
          <textarea id="sim-body" className="textarea mono" rows={5} value={body} onChange={e => setBodyText(e.target.value)} aria-invalid={!!bodyError} spellCheck={false} />
          {bodyError ? <span className="error" role="alert">{bodyError}</span> : <span className="hint">{L('Los números van sin comillas: {"cantidad": 3}', 'Numbers go without quotes, e.g. {"cantidad": 3}')}</span>}
        </div>
      )}
      {method === 'GET' && inputs.query.length === 0 && <p className="small muted">{L('Este servicio no lee parámetros de la URL.', 'This service reads no URL parameters.')}</p>}
      <button className="btn btn-brand" type="submit" disabled={busy}><Play size={16} /> {L('Probar', 'Run')} {shortcut && <span className="kbd-hint">Ctrl+Enter</span>}</button>
    </form>
  )
}
