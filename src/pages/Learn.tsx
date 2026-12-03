import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Footer } from '../components/Layout'
import { ConfirmDialog, ErrorText, toast } from '../components/ui'
import { Check, ClockGlyph } from '../components/Glyphs'
import { CHALLENGES } from '../learn/challenges'
import { getGroup, leaveGroup, watchProgress } from '../data/db'
import type { Group, Progress } from '../data/types'
import { useAuth } from '../firebase/auth'
import { duration, useLang } from '../i18n'

/** Progreso propio; `null` mientras carga (no se muestra «0 de 8» antes de saberlo). */
export function useMyProgress() {
  const { user, ready } = useAuth()
  const [progress, setProgress] = useState<Record<string, Progress> | null>(null)
  useEffect(() => {
    if (!ready) return
    if (!user) { setProgress({}); return }
    setProgress(null)
    // Sin respuesta del servidor (sin conexión) se muestra la ruta igual, sin estados, en vez de cargar sin fin.
    const t = window.setTimeout(() => setProgress(p => p ?? {}), 6000)
    const stop = watchProgress(user.uid, p => { clearTimeout(t); setProgress(p) }, () => setProgress({}))
    return () => { clearTimeout(t); stop() }
  }, [user, ready])
  return progress
}

export function useMyGroups() {
  const { profile } = useAuth()
  const [groups, setGroups] = useState<Group[]>([])
  const key = (profile?.groups ?? []).join(',')
  useEffect(() => {
    if (!key) { setGroups([]); return }
    let alive = true
    Promise.all(key.split(',').map(getGroup)).then(gs => { if (alive) setGroups(gs.filter((g): g is Group => !!g)) })
    return () => { alive = false }
  }, [key])
  return groups
}

export default function Learn() {
  const { L, lang, pick } = useLang()
  const { user, ensureUser } = useAuth()
  const navigate = useNavigate()
  const loaded = useMyProgress()
  const progress = loaded ?? {}
  const groups = useMyGroups()
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [leaving, setLeaving] = useState<Group | null>(null)
  useEffect(() => { document.title = `${L('Aprender', 'Learn')} · Nuque` }, [L])

  const solved = CHALLENGES.filter(c => progress[c.id]?.status === 'solved').length
  const assigned = new Map<string, string[]>()
  groups.forEach(g => g.challenges.forEach(c => assigned.set(c, [...(assigned.get(c) ?? []), g.name])))
  const next = CHALLENGES.find(c => progress[c.id]?.status !== 'solved')

  return (
    <>
      <div className="page page-narrow">
        <div className="page-head">
          <div>
            <p className="eyebrow">{L('Ruta de retos', 'Challenge path')}</p>
            <h1>{L('Aprende a crear servicios web', 'Learn to build web services')}</h1>
            <p>{L('Si ya sabes lógica (variables, condiciones, ciclos) pero nunca has hecho un servicio web, esta ruta es para ti. Cada reto enseña un concepto y se comprueba solo.',
              'If you already know logic (variables, conditions, loops) but have never built a web service, this path is for you. Each challenge teaches one concept and checks itself.')}</p>
          </div>
          {loaded && next && <Link className="btn btn-primary" to={`/aprender/${next.id}`}>{solved ? L('Seguir con el siguiente', 'Continue with the next one') : L('Empezar el primer reto', 'Start the first challenge')}</Link>}
        </div>

        <div className="stack-sm" style={{ marginBottom: 20 }}>
          <div className="spread small"><span aria-live="polite">{loaded ? L(`${solved} de ${CHALLENGES.length} retos resueltos`, `${solved} of ${CHALLENGES.length} challenges solved`) : L('Cargando tu progreso…', 'Loading your progress…')}</span></div>
          <div className="progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={CHALLENGES.length} aria-valuenow={solved} aria-label={L('Progreso de la ruta', 'Path progress')}><span style={{ width: `${(solved / CHALLENGES.length) * 100}%` }} /></div>
        </div>

        <ol className="path">
          {CHALLENGES.map((c, i) => {
            const p = progress[c.id]
            const state = p?.status === 'solved' ? 'solved' : p ? 'started' : ''
            return (
              <li key={c.id} className={`path-item ${state}`}>
                <span className="step-num" aria-hidden>{state === 'solved' ? <Check size={20} /> : i + 1}</span>
                <div>
                  <h2 className="h3" style={{ fontSize: '1.05rem' }}>
                    <Link className="cover" to={`/aprender/${c.id}`} aria-label={`${i + 1}. ${pick(c.title)}`} />
                    {pick(c.title)}
                  </h2>
                  <p className="small muted" style={{ marginTop: 2 }}>{pick(c.concept)}</p>
                  <div className="path-meta">
                    <span className="row" style={{ gap: 4 }}><ClockGlyph size={14} aria-hidden /> ~{c.minutes} min</span>
                    <span className={`method method-${c.method}`}>{c.method}</span>
                    {c.source && <span>{L('De la tesis', 'From the thesis')}</span>}
                    {assigned.has(c.id) && <span className="badge badge-info">{L('Asignado', 'Assigned')}: {assigned.get(c.id)!.join(', ')}</span>}
                  </div>
                </div>
                <span className="small" style={{ textAlign: 'right' }}>
                  {state === 'solved' ? <span className="badge badge-ok">{L('Resuelto', 'Solved')} · {duration(p!.timeMs, lang)}</span>
                    : state === 'started' ? <span className="badge badge-warn">{L('En curso', 'In progress')}</span> : null}
                </span>
              </li>
            )
          })}
        </ol>

        <section className="card" style={{ marginTop: 32 }} aria-labelledby="groups-title">
          <h2 id="groups-title" style={{ fontSize: '1.1rem' }}>{L('¿Tu docente te dio un código?', 'Did your teacher give you a code?')}</h2>
          {groups.length > 0 && (
            <ul className="stack-sm" style={{ listStyle: 'none', padding: 0, margin: '12px 0' }}>
              {groups.map(g => (
                <li key={g.id} className="spread"><span>{L('Estás en', 'You are in')} <strong>{g.name}</strong> · {g.ownerName}</span>
                  <button className="btn btn-ghost btn-sm" onClick={() => setLeaving(g)}>{L('Salir del grupo', 'Leave group')}</button></li>
              ))}
            </ul>
          )}
          <form className="join-form" style={{ marginTop: 12 }} onSubmit={async e => {
            e.preventDefault()
            const v = code.trim().toUpperCase()
            setCodeError('')
            try {
              await ensureUser()
              const { lookupJoinCode } = await import('../data/db')
              if (await lookupJoinCode(v)) navigate(`/unirse/${v}`)
              else setCodeError(L('Ese código no corresponde a ningún grupo. Revisa que esté bien escrito.', 'That code does not match any group. Check that it is typed correctly.'))
            } catch { setCodeError(L('No se pudo comprobar el código. Revisa tu conexión.', 'Could not check the code. Check your connection.')) }
          }}>
            <label className="label" htmlFor="join-code">{L('Código del grupo (6 letras y números)', 'Group code (6 letters and numbers)')}</label>
            <div className="row" style={{ alignItems: 'stretch' }}>
              <input id="join-code" className="input mono" value={code} maxLength={6} onChange={e => { setCode(e.target.value.toUpperCase()); setCodeError('') }} style={{ maxWidth: 180, letterSpacing: '.15em' }} autoComplete="off" aria-invalid={!!codeError} aria-describedby={codeError ? 'join-code-error' : undefined} />
              <button className="btn btn-secondary" type="submit" disabled={code.trim().length !== 6}>{L('Unirme', 'Join')}</button>
            </div>
            {codeError && <ErrorText id="join-code-error">{codeError}</ErrorText>}
          </form>
        </section>
      </div>
      <Footer />
      <ConfirmDialog open={!!leaving} title={L(`¿Salir de «${leaving?.name}»?`, `Leave "${leaving?.name}"?`)} confirmLabel={L('Salir', 'Leave')}
        message={L('Tu docente dejará de ver tu progreso. Tu progreso no se borra.', 'Your teacher will stop seeing your progress. Your progress is not deleted.')}
        onCancel={() => setLeaving(null)} onConfirm={async () => { const g = leaving!; setLeaving(null); if (user) { await leaveGroup(user.uid, g.id); toast(L('Saliste del grupo.', 'You left the group.')) } }} />
    </>
  )
}
