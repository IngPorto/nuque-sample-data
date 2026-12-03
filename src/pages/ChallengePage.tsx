import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BlocklyEditor, replaceState } from '../components/BlocklyEditor'
import { AdviceList, useShortcuts, useWorkbench } from '../components/Workbench'
import { ResponseView, Simulator, useRuntimeText } from '../components/Response'
import { ConfirmDialog, EmptyState, Notice, Spinner } from '../components/ui'
import { BulbGlyph, Check, CircleAlert, Play } from '../components/Glyphs'
import { generateCode, saveOf } from '../blocks/definitions'
import { CHALLENGES, challengeById, type Challenge, type ChallengeTest } from '../learn/challenges'
import { grade, type TestResult } from '../learn/grade'
import { runService } from '../runtime/sandbox'
import { saveProgress, watchProgress } from '../data/db'
import type { Progress } from '../data/types'
import { useEnsureUser } from '../firebase/auth'
import { duration, useLang } from '../i18n'

const SOLUTION_LEVEL = 4 // pistas ≥ 4: se vio la solución (pistas reales = pistas − 4)

export default function ChallengePage() {
  const { cid = '' } = useParams()
  const challenge = challengeById(cid)
  const { L } = useLang()
  if (!challenge) return <div className="page"><EmptyState as="h1" title={L('Este reto no existe', 'This challenge does not exist')} action={<Link className="btn btn-primary" to="/aprender">{L('Ver todos los retos', 'See all challenges')}</Link>} /></div>
  return <ChallengeWorkbench key={challenge.id} challenge={challenge} />
}

function ChallengeWorkbench({ challenge }: { challenge: Challenge }) {
  const { L, lang, pick } = useLang()
  const t = useRuntimeText()
  const { user, profile, error } = useEnsureUser()
  const wb = useWorkbench()
  const [progress, setProgress] = useState<Progress | null | undefined>(undefined)
  const [initial, setInitial] = useState<string | undefined>(undefined)
  const [tab, setTab] = useState<'goal' | 'try' | 'code'>('goal')
  const [results, setResults] = useState<TestResult[] | null>(null)
  const [checking, setChecking] = useState(false)
  const [confirmSolution, setConfirmSolution] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [loadError, setLoadError] = useState<Error | null>(null)
  const [retry, setRetry] = useState(0)

  // tiempo activo: solo cuenta con la pestaña visible (como el cronómetro de la prueba de la tesis)
  const baseMs = useRef(0)
  const since = useRef<number | null>(null)
  const elapsed = () => baseMs.current + (since.current !== null ? performance.now() - since.current : 0)
  const stateRef = useRef<Progress | null>(null)
  const saveTimer = useRef<number>()
  // No se escribe nada hasta tener el progreso confirmado por el servidor (ver ronda 2 del crítico).
  const loadedRef = useRef(false)
  const pendingRef = useRef<Omit<Progress, 'updatedAt'> | null>(null)
  const [unsaved, setUnsaved] = useState(false)
  const groupsRef = useRef<string[]>([])
  groupsRef.current = profile?.groups ?? []

  useEffect(() => { document.title = `${pick(challenge.title)} · Nuque` }, [challenge, pick])

  useEffect(() => {
    if (!user) return
    let first = true
    setLoadError(null)
    // Sin respuesta del servidor en 12 s (sin conexión): se ofrece reintentar en vez de un indicador eterno.
    const timeout = window.setTimeout(() => { if (first) setLoadError(new Error('timeout')) }, 12000)
    const stop = watchProgress(user.uid, all => {
      const p = all[challenge.id] ?? null
      setProgress(p)
      stateRef.current = p
      if (first) {
        first = false
        loadedRef.current = true
        baseMs.current = p?.timeMs ?? 0
        setInitial(p?.workspace ?? '')
      }
    }, e => setLoadError(e))
    return () => { clearTimeout(timeout); stop() }
  }, [user, challenge.id, retry])

  const solved = progress?.status === 'solved'
  useEffect(() => {
    if (progress === undefined || solved) { since.current = null; return }
    const onVis = () => {
      if (document.visibilityState === 'visible') since.current = performance.now()
      else if (since.current !== null) { baseMs.current += performance.now() - since.current; since.current = null }
    }
    onVis()
    document.addEventListener('visibilitychange', onVis)
    return () => { document.removeEventListener('visibilitychange', onVis); if (since.current !== null) { baseMs.current += performance.now() - since.current; since.current = null } }
  }, [progress === undefined, solved])

  const write = useCallback(async (patch: Partial<Progress>) => {
    if (!user || !loadedRef.current) return
    const cur = stateRef.current
    const ws = wb.wsRef.current
    const base: Omit<Progress, 'updatedAt'> = {
      status: cur?.status ?? 'started', attempts: cur?.attempts ?? 0, failed: cur?.failed ?? 0, hints: cur?.hints ?? 0,
      timeMs: cur?.status === 'solved' ? cur.timeMs : Math.round(elapsed()), startedAt: cur?.startedAt ?? Date.now(),
    }
    if (cur?.solvedAt) base.solvedAt = cur.solvedAt
    if (ws) base.workspace = saveOf(ws)
    const next = { ...base, ...patch } as Omit<Progress, 'updatedAt'>
    stateRef.current = { ...next, updatedAt: Date.now() }
    setProgress(stateRef.current)
    // saveProgress fusiona con lo que haya en el servidor y nunca baja de «resuelto».
    // Si falla (sin conexión), queda pendiente, se avisa y se reintenta al volver la red.
    pendingRef.current = next
    try {
      await Promise.race([
        saveProgress(user.uid, challenge.id, next, groupsRef.current),
        new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000)),
      ])
      if (pendingRef.current === next) { pendingRef.current = null; setUnsaved(false) }
    } catch { setUnsaved(true) }
  }, [user, challenge.id, wb.wsRef])
  const writeRef = useRef(write)
  writeRef.current = write

  // reintento al reconectar y aviso si se intenta cerrar con progreso sin guardar
  useEffect(() => {
    const retryPending = () => { const p = pendingRef.current; if (p && user) void saveProgress(user.uid, challenge.id, p, groupsRef.current).then(() => { if (pendingRef.current === p) { pendingRef.current = null; setUnsaved(false) } }).catch(() => setUnsaved(true)) }
    const onBefore = (e: BeforeUnloadEvent) => { if (pendingRef.current) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('online', retryPending)
    window.addEventListener('beforeunload', onBefore)
    return () => { window.removeEventListener('online', retryPending); window.removeEventListener('beforeunload', onBefore) }
  }, [user, challenge.id])

  // crea el registro «en curso» al abrir el reto por primera vez (solo con datos del servidor)
  useEffect(() => { if (user && progress === null && loadedRef.current) void write({}) }, [user, progress, write])
  // guarda al salir (una sola vez, al desmontar)
  useEffect(() => () => { clearTimeout(saveTimer.current); void writeRef.current({}) }, [])

  const onChange = useCallback(() => {
    wb.refresh()
    clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => { void write({}) }, 4000)
  }, [wb, write])

  const check = useCallback(async () => {
    const ws = wb.wsRef.current
    if (!ws) return
    setChecking(true)
    setTab('goal')
    try {
      const r = await grade(challenge, generateCode(ws, 'run'), lang, runService)
      setResults(r)
      const ok = r.every(x => x.pass)
      const cur = stateRef.current
      const already = cur?.status === 'solved'
      await write({
        attempts: (cur?.attempts ?? 0) + 1,
        failed: (cur?.failed ?? 0) + (ok ? 0 : 1),
        ...(ok && !already ? { status: 'solved', solvedAt: Date.now(), timeMs: Math.round(elapsed()) } : {}),
      })
      requestAnimationFrame(() => document.getElementById('results-title')?.focus())
    } finally { setChecking(false) }
  }, [challenge, lang, wb.wsRef, write])

  useShortcuts({ save: () => { void write({}) }, run: () => { void check() } })

  if (error) return <div className="page"><Notice tone="error" title={L('No se pudo iniciar la sesión', 'Could not start the session')}>{L('Revisa tu conexión y recarga la página.', 'Check your connection and reload the page.')}</Notice></div>
  if (loadError && (progress === undefined || initial === undefined)) return (
    <div className="page page-narrow"><p className="eyebrow"><Link to="/aprender">{L('Aprender', 'Learn')}</Link></p><h1 style={{ margin: '6px 0 16px' }}>{pick(challenge.title)}</h1><Notice tone="error" title={L('No se pudo cargar tu progreso', 'Could not load your progress')}>
      <p>{L('Revisa tu conexión. Mientras tu progreso no cargue, este reto no guarda nada, así que no se sobrescribe lo que ya tenías.', 'Check your connection. Until your progress loads, this challenge saves nothing, so what you had is not overwritten.')}</p>
      <button className="btn btn-secondary btn-sm" style={{ marginTop: 10 }} onClick={() => setRetry(r => r + 1)}>{L('Reintentar', 'Retry')}</button>
    </Notice></div>
  )
  if (progress === undefined || initial === undefined) return <div className="loading-page"><Spinner label={L('Preparando el reto…', 'Preparing the challenge…')} /></div>

  const index = CHALLENGES.findIndex(c => c.id === challenge.id)
  const nextChallenge = CHALLENGES[index + 1]
  const hintsShown = Math.min((progress?.hints ?? 0) % SOLUTION_LEVEL, 3)
  const sawSolution = (progress?.hints ?? 0) >= SOLUTION_LEVEL
  const canSeeSolution = !!challenge.solution && ((progress?.failed ?? 0) >= 2 || hintsShown >= 3 || sawSolution)
  const allPass = results?.every(r => r.pass)

  return (
    <div className="workbench">
      <div className="workbench-bar">
        <div className="workbench-title">
          <nav className="crumbs" aria-label={L('Ruta', 'Breadcrumb')}>
            <Link to="/aprender">{L('Aprender', 'Learn')}</Link><span aria-hidden>›</span>
            <span>{L(`Reto ${index + 1} de ${CHALLENGES.length}`, `Challenge ${index + 1} of ${CHALLENGES.length}`)}</span>
          </nav>
          <div className="row" style={{ gap: 10 }}>
            <h1>{pick(challenge.title)}</h1>
            <span className={`method method-${challenge.method}`}>{challenge.method}</span>
            {solved && <span className="badge badge-ok"><Check size={14} /> {L('Resuelto', 'Solved')}</span>}
            {unsaved && <span className="save-state error" role="status">{L('Progreso sin guardar: se guardará al reconectar; no cierres la pestaña', 'Progress not saved: it will save when back online; keep this tab open')}</span>}
            {solved && nextChallenge && !(results?.every(r => r.pass)) && <Link className="small" to={`/aprender/${nextChallenge.id}`}>{L('Siguiente reto', 'Next challenge')} →</Link>}
          </div>
        </div>
        <div className="workbench-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => setTab('try')}><Play size={14} /> {L('Probar a mano', 'Try by hand')}</button>
          <button className="btn btn-primary btn-sm" onClick={check} disabled={checking}><Check size={16} /> {L('Comprobar', 'Check')} <span className="kbd-hint">Ctrl+Enter</span></button>
        </div>
      </div>

      <BlocklyEditor lang={lang} categories={challenge.categories} initial={initial} onChange={onChange} onReady={wb.onReady} label={L('Área de bloques del reto', 'Challenge block area')} />

      <aside className="side" aria-label={L('Reto', 'Challenge')}>
        <div className="tabs" role="tablist">
          {([['goal', L('Reto', 'Challenge')], ['try', L('Probar', 'Run')], ['code', 'JavaScript']] as const).map(([id, label]) => (
            <button key={id} role="tab" id={`tab-${id}`} aria-controls={`panel-${id}`} aria-selected={tab === id} className="tab" onClick={() => setTab(id)}>{label}</button>
          ))}
        </div>
        <div className="side-body" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === 'goal' && (
            <div className="stack">
              {results && (
                <section aria-labelledby="results-title" className="stack-sm">
                  <h2 id="results-title" tabIndex={-1} style={{ fontSize: '1rem' }}>
                    {allPass ? L('Todas las pruebas pasan', 'All tests pass') : L(`${results.filter(r => r.pass).length} de ${results.length} pruebas pasan`, `${results.filter(r => r.pass).length} of ${results.length} tests pass`)}
                  </h2>
                  {allPass && solved && (
                    <Notice tone="ok" title={L('Reto resuelto', 'Challenge solved')}>
                      <p>{L(`Tiempo: ${duration(progress!.timeMs, lang)} · comprobaciones: ${progress!.attempts}.`, `Time: ${duration(progress!.timeMs, lang)} · checks: ${progress!.attempts}.`)}</p>
                      {nextChallenge && <Link className="btn btn-primary btn-sm" style={{ marginTop: 10 }} to={`/aprender/${nextChallenge.id}`}>{L('Siguiente reto', 'Next challenge')}: {pick(nextChallenge.title)}</Link>}
                    </Notice>
                  )}
                  {sameFailure(results) ? (
                    <ul className="results">
                      <ResultItem r={results[0]} test={challenge.tests[0]} onGoTo={wb.goTo} errorText={t.error} noResponse={t.noResponse} />
                      <li className="small muted">{L(`Lo mismo ocurre en las ${results.length} pruebas.`, `The same happens in all ${results.length} tests.`)}</li>
                    </ul>
                  ) : (
                    <ul className="results">
                      {results.map(r => <ResultItem key={r.index} r={r} test={challenge.tests[r.index]} onGoTo={wb.goTo} errorText={t.error} noResponse={t.noResponse} />)}
                    </ul>
                  )}
                </section>
              )}
              <section className="stack-sm" aria-labelledby="goal-title">
                <h2 id="goal-title" className="eyebrow">{L('Objetivo', 'Goal')}</h2>
                <p className="goal">{pick(challenge.goal)}</p>
                <p className="concept">{pick(challenge.concept)}</p>
                {challenge.source && <p className="source">{pick(challenge.source)}</p>}
              </section>

              <section className="stack-sm" aria-labelledby="hints-title">
                <h2 id="hints-title" className="eyebrow">{L('Pistas', 'Hints')}</h2>
                {challenge.hints.slice(0, hintsShown).map((h, i) => (
                  <div key={i} className="hint-card"><strong>{L(`Pista ${i + 1}`, `Hint ${i + 1}`)}</strong>{pick(h)}</div>
                ))}
                {hintsShown < 3 && (
                  <button className="btn btn-secondary btn-sm" onClick={() => { void write({ hints: (progress?.hints ?? 0) + 1 }) }}>
                    <BulbGlyph size={16} /> {hintsShown === 0 ? L('Ver una pista', 'Show a hint') : L('Otra pista', 'Another hint')}
                  </button>
                )}
                {challenge.solution && (canSeeSolution
                  ? <button className="btn btn-ghost btn-sm" onClick={() => setConfirmSolution(true)}>{L('Ver la solución', 'Show the solution')}</button>
                  : <p className="small muted">{L('La solución se habilita tras dos comprobaciones fallidas o las tres pistas.', 'The solution unlocks after two failed checks or all three hints.')}</p>)}
              </section>

              <section className="stack-sm" aria-labelledby="advice-title">
                <h2 id="advice-title" className="eyebrow">{L('Consejos', 'Advice')}</h2>
                <AdviceList advice={wb.advice} onGoTo={wb.goTo} />
              </section>
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(true)}>{L('Empezar de nuevo', 'Start over')}</button>
            </div>
          )}
          {tab === 'try' && (
            <div className="stack">
              <Simulator method={challenge.method} inputs={wb.inputs} path={`/${challenge.id}`} busy={wb.running} onRun={req => { void wb.run(req) }} initialQuery={challenge.tests[0]?.request.query} shortcut={false} />
              {wb.result && <ResponseView res={wb.result} onGoToBlock={wb.goTo} />}
            </div>
          )}
          {tab === 'code' && <pre className="code-view" tabIndex={0} aria-label={L('Código JavaScript generado', 'Generated JavaScript')}>{wb.code || L('// Arrastra bloques para ver el código', '// Drag blocks to see the code')}</pre>}
        </div>
      </aside>

      <ConfirmDialog open={confirmSolution} title={L('¿Ver la solución?', 'Show the solution?')} confirmLabel={L('Ver la solución', 'Show the solution')}
        message={L('Reemplaza tus bloques por una solución de referencia (puedes deshacer con Ctrl+Z). Queda registrado que la viste.', 'Replaces your blocks with a reference solution (you can undo with Ctrl+Z). It is recorded that you saw it.')}
        onCancel={() => setConfirmSolution(false)}
        onConfirm={() => { setConfirmSolution(false); if (wb.wsRef.current && challenge.solution) { replaceState(wb.wsRef.current, challenge.solution(lang)); void write({ hints: sawSolution ? progress!.hints : (progress?.hints ?? 0) + SOLUTION_LEVEL }) } }} />
      <ConfirmDialog open={confirmReset} title={L('¿Empezar de nuevo?', 'Start over?')} confirmLabel={L('Vaciar el área', 'Clear the area')}
        message={L('Quita todos los bloques del área. Puedes deshacerlo con Ctrl+Z. Tu tiempo y tus intentos se conservan.', 'Removes all blocks from the area. You can undo it with Ctrl+Z. Your time and attempts are kept.')}
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => { setConfirmReset(false); if (wb.wsRef.current) replaceState(wb.wsRef.current, undefined) }} />
    </div>
  )
}

/** Todas fallan por la misma causa general (sin respuesta o el mismo tipo de error): se muestra una sola vez. */
function sameFailure(results: TestResult[]) {
  if (results.length < 2 || results.some(r => r.pass)) return false
  const key = (r: TestResult) => (r.reason === 'error' ? `error:${r.response.error?.kind}` : r.reason)
  return (results[0].reason === 'no-response' || results[0].reason === 'error') && results.every(r => key(r) === key(results[0]))
}

function describeRequest(test: ChallengeTest) {
  const r = test.request
  if (r.method === 'POST') return `POST ${JSON.stringify(r.body ?? {})}`
  const qs = new URLSearchParams(r.query).toString()
  return `GET ${qs ? `?${qs}` : '(sin parámetros)'}`
}

function ResultItem({ r, test, onGoTo, errorText, noResponse }: {
  r: TestResult; test: ChallengeTest; onGoTo: (id?: string) => void; errorText: (k: NonNullable<TestResult['response']['error']>['kind']) => string; noResponse: string
}) {
  const { L } = useLang()
  const req = describeRequest(test).replace('(sin parámetros)', L('(sin parámetros)', '(no parameters)'))
  const show = (v?: string) => <code>{v === undefined || v === '' ? L('(vacío)', '(empty)') : v}</code>
  let detail: React.ReactNode = null
  switch (r.reason) {
    case 'error': detail = <>{errorText(r.response.error!.kind)}{r.response.error?.blockId && <> <button className="btn btn-ghost btn-sm" onClick={() => onGoTo(r.response.error!.blockId)}>{L('Ver el bloque', 'Show the block')}</button></>}</>; break
    case 'no-response': detail = noResponse; break
    case 'status': detail = <>{L('Esperaba el código', 'Expected status')} {show(r.expected)} {L('y respondió', 'and got')} {show(r.actual)}.</>; break
    case 'body': detail = <>{L('Esperaba', 'Expected')} {show(r.expected)} {L('y respondió', 'and got')} {show(r.actual)}.</>; break
    case 'includes': detail = <>{L('La respuesta debía contener', 'The response had to contain')} {show(r.expected)}; {L('respondió', 'it got')} {show(r.actual)}.</>; break
    case 'not-json': detail = <>{L('Esperaba un JSON y respondió', 'Expected JSON and got')} {show(r.actual)}. {L('Usa «responder JSON».', 'Use "respond JSON".')}</>; break
    case 'json': detail = <>{L('En el campo', 'In the field')} {show(r.field)} {L('esperaba', 'expected')} {show(r.expected)} {L('y llegó', 'and got')} {show(r.actual)}.
      {r.actual?.startsWith('"') && !r.expected?.startsWith('"') && <> {L('Parece un texto y no un número: prueba con «a número».', 'It looks like text, not a number: try "to number".')}</>}</>; break
    case 'redirect': detail = <>{L('Esperaba redirigir a', 'Expected a redirect to')} {show(r.expected)}; {L('redirige a', 'it redirects to')} {show(r.actual)}.</>; break
    case 'type': detail = <>{L('Esperaba el tipo', 'Expected type')} {show(r.expected)} {L('y respondió', 'and got')} {show(r.actual)}.</>; break
  }
  return (
    <li className={`result ${r.pass ? 'pass' : 'fail'}`}>
      <div className="result-title">{r.pass ? <Check size={16} aria-hidden /> : <CircleAlert size={16} aria-hidden />}<span>{r.pass ? L('Pasa', 'Pass') : L('No pasa', 'Fails')}: <code>{req}</code></span></div>
      {detail && <p style={{ marginTop: 4 }}>{detail}</p>}
    </li>
  )
}
