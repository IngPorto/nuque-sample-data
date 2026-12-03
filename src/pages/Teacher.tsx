import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Footer } from '../components/Layout'
import { ConfirmDialog, Dialog, EmptyState, Field, Notice, Spinner, focusFirstInvalid, toast } from '../components/ui'
import { CopyGlyph, DownloadGlyph, Plus } from '../components/Glyphs'
import { CHALLENGES } from '../learn/challenges'
import { createGroup, deleteGroup, removeMember, updateGroup, watchGroup, watchMembers, watchMyGroups } from '../data/db'
import type { Group, Member } from '../data/types'
import { useAuth } from '../firebase/auth'
import { count, duration, relativeTime, useLang } from '../i18n'

/** Exige una cuenta de Google: un grupo no puede depender de la sesión de un navegador. */
function useTeacherGate() {
  const { user, ready, linkGoogle, signInGoogle } = useAuth()
  const { L } = useLang()
  const [busy, setBusy] = useState(false)
  const allowed = !!user && !user.isAnonymous
  const gate = ready && !allowed ? (
    <div className="page page-narrow">
      <EmptyState as="h1" title={L('Crea grupos y sigue el avance de tu clase', 'Create groups and follow your class')}
        action={<button className="btn btn-primary" disabled={busy} onClick={async () => {
          setBusy(true)
          try { if (user?.isAnonymous) await linkGoogle(); else await signInGoogle() }
          catch { toast(L('No se pudo iniciar sesión. Revisa que el navegador permita ventanas emergentes.', 'Could not sign in. Check that the browser allows pop-ups.'), 'error') }
          finally { setBusy(false) }
        }}>{L('Continuar con Google', 'Continue with Google')}</button>}>
        <p>{L('Creas un grupo, eliges qué retos asignar y compartes un código. Ves el estado, el tiempo y los intentos de cada estudiante por reto, con el nombre que cada quien elige; nunca su correo.',
          'You create a group, choose which challenges to assign and share a code. You see each student\'s status, time and attempts per challenge, under the name each one chooses; never their email.')}</p>
        <p style={{ marginTop: 8 }}>{L('Para crear grupos necesitas una cuenta de Google, para no perderlos si cambias de navegador. Tus estudiantes no la necesitan.', 'To create groups you need a Google account, so you do not lose them if you change browsers. Your students do not need one.')}</p>
      </EmptyState>
    </div>
  ) : null
  return { user, ready, allowed, gate }
}

export function TeacherHome() {
  const { L, lang } = useLang()
  const navigate = useNavigate()
  const { user, ready, allowed, gate } = useTeacherGate()
  const [groups, setGroups] = useState<Group[] | null>(null)
  const [creating, setCreating] = useState(false)
  useEffect(() => { document.title = `${L('Docentes', 'Teachers')} · Nuque` }, [L])
  useEffect(() => { if (allowed) return watchMyGroups(user!.uid, setGroups, () => setGroups([])) }, [allowed, user])

  if (!ready) return <div className="loading-page"><Spinner label={L('Cargando…', 'Loading…')} /></div>
  if (gate) return <>{gate}<Footer /></>

  return (
    <>
      <div className="page">
        <div className="page-head">
          <div>
            <p className="eyebrow">{L('Docentes', 'Teachers')}</p>
            <h1>{L('Tus grupos', 'Your groups')}</h1>
            <p>{L('Cada grupo tiene un código para unirse y una lista de retos asignados.', 'Each group has a join code and a list of assigned challenges.')}</p>
          </div>
          <button className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={18} /> {L('Nuevo grupo', 'New group')}</button>
        </div>
        {!groups ? <Spinner label={L('Cargando grupos…', 'Loading groups…')} /> : groups.length === 0 ? (
          <EmptyState title={L('Todavía no tienes grupos', 'You have no groups yet')} action={<button className="btn btn-secondary" onClick={() => setCreating(true)}>{L('Crear el primero', 'Create the first one')}</button>}>
            {L('Por ejemplo «Desarrollo web · grupo 2». Tus estudiantes se unen con el código, sin crear cuenta.', 'For example "Web development · group 2". Your students join with the code, without creating an account.')}
          </EmptyState>
        ) : (
          <div className="services-grid">
            {groups.map(g => (
              <article className="service-card" key={g.id}>
                <h3><Link to={`/docente/${g.id}`}>{g.name}</Link></h3>
                <p className="small muted">{count(g.challenges.length, L('reto asignado', 'challenge assigned'), L('retos asignados', 'challenges assigned'))}</p>
                <div className="service-card-foot"><code>{g.joinCode}</code><span>{L('Creado', 'Created')} {relativeTime(g.createdAt, lang)}</span></div>
              </article>
            ))}
          </div>
        )}
      </div>
      <Footer />
      <GroupDialog open={creating} onClose={() => setCreating(false)} onSave={async (name, challenges) => {
        const gid = await createGroup(user!.uid, user!.displayName || L('Docente', 'Teacher'), name, challenges)
        navigate(`/docente/${gid}`)
      }} />
    </>
  )
}

export function TeacherGroup() {
  const { gid = '' } = useParams()
  const { L, lang, pick } = useLang()
  const navigate = useNavigate()
  const { ready, allowed, gate } = useTeacherGate()
  const [group, setGroup] = useState<Group | null | undefined>(undefined)
  const [members, setMembers] = useState<Member[] | null>(null)
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [removing, setRemoving] = useState<Member | null>(null)

  useEffect(() => { if (allowed) return watchGroup(gid, setGroup, () => setGroup(null)) }, [allowed, gid])
  useEffect(() => { if (allowed && group) return watchMembers(gid, setMembers, () => setMembers([])) }, [allowed, gid, !!group])
  useEffect(() => { if (group) document.title = `${group.name} · Nuque` }, [group?.name])

  const assigned = useMemo(() => CHALLENGES.filter(c => group?.challenges.includes(c.id)), [group])
  const joinUrl = group ? `${location.origin}/unirse/${group.joinCode}` : ''

  if (!ready) return <div className="loading-page"><Spinner label={L('Cargando…', 'Loading…')} /></div>
  if (gate) return <>{gate}<Footer /></>
  if (group === undefined) return <div className="loading-page"><Spinner label={L('Cargando el grupo…', 'Loading the group…')} /></div>
  if (group === null) return <div className="page"><EmptyState as="h1" title={L('No encontramos este grupo', 'We could not find this group')} action={<Link className="btn btn-primary" to="/docente">{L('Ver tus grupos', 'See your groups')}</Link>} /></div>

  const solvedBy = (cid: string) => (members ?? []).filter(m => m.progress?.[cid]?.status === 'solved')
  const median = (xs: number[]) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }

  const exportCsv = () => {
    const head = ['alias', ...assigned.flatMap(c => [`${c.id}_estado`, `${c.id}_tiempo_s`, `${c.id}_comprobaciones`, `${c.id}_fallidas`, `${c.id}_pistas`])]
    const rows = (members ?? []).map(m => [m.alias, ...assigned.flatMap(c => {
      const p = m.progress?.[c.id]
      return (p ? [p.status, Math.round(p.timeMs / 1000), p.attempts, p.failed, p.hints] : ['', '', '', '', '']).map(String)
    })])
    const esc = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`
    const csv = [head, ...rows].map(r => r.map(esc).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `nuque-${group.joinCode}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <>
      <div className="page">
        <nav className="crumbs" aria-label={L('Ruta', 'Breadcrumb')}><Link to="/docente">{L('Tus grupos', 'Your groups')}</Link><span aria-hidden>›</span><span aria-current="page">{group.name}</span></nav>
        <div className="page-head">
          <div>
            <h1>{group.name}</h1>
            <p>{count(members?.length ?? 0, L('estudiante', 'student'), L('estudiantes', 'students'))} · {count(assigned.length, L('reto asignado', 'challenge assigned'), L('retos asignados', 'challenges assigned'))}</p>
          </div>
          <div className="row">
            <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>{L('Editar grupo', 'Edit group')}</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setDeleting(true)}>{L('Eliminar grupo', 'Delete group')}</button>
          </div>
        </div>

        <section className="card" aria-labelledby="share-title" style={{ marginBottom: 24 }}>
          <div className="spread" style={{ alignItems: 'center' }}>
            <div className="stack-sm">
              <h2 id="share-title" style={{ fontSize: '1rem' }}>{L('Para unirse', 'To join')}</h2>
              <p className="small muted">{L('Comparte el enlace o dicta el código: se escribe en «Aprender». No hace falta crear cuenta.', 'Share the link or read out the code: it is entered in "Learn". No account needed.')}</p>
            </div>
            <span className="join-code" aria-label={L(`Código ${group.joinCode.split('').join(' ')}`, `Code ${group.joinCode.split('').join(' ')}`)}>{group.joinCode}</span>
            <button className="btn btn-brand" onClick={() => { void navigator.clipboard.writeText(joinUrl).then(() => toast(L('Enlace copiado.', 'Link copied.'))) }}><CopyGlyph size={16} /> {L('Copiar enlace', 'Copy link')}</button>
          </div>
        </section>

        <div className="spread" style={{ marginBottom: 12 }}>
          <h2>{L('Progreso', 'Progress')}</h2>
          <button className="btn btn-secondary btn-sm" onClick={exportCsv} disabled={!members?.length}><DownloadGlyph size={16} /> {L('Exportar CSV', 'Export CSV')}</button>
        </div>
        {!members ? <Spinner label={L('Cargando estudiantes…', 'Loading students…')} /> : members.length === 0 ? (
          <Notice tone="info" title={L('Nadie se ha unido todavía', 'Nobody has joined yet')}>{L('Cuando alguien se una con el código aparecerá aquí, con su avance en tiempo real.', 'When someone joins with the code they will show up here, with their progress in real time.')}</Notice>
        ) : (
          <div className="table-wrap" tabIndex={0} role="region" aria-label={L('Tabla de progreso (se desplaza en horizontal)', 'Progress table (scrolls horizontally)')}>
            <table className="grid">
              <caption className="sr-only">{L('Progreso por estudiante y reto: estado, tiempo y comprobaciones', 'Progress by student and challenge: status, time and checks')}</caption>
              <thead><tr><th scope="col">{L('Estudiante', 'Student')}</th>{assigned.map(c => <th scope="col" key={c.id}>{pick(c.title)}</th>)}<th scope="col"><span className="sr-only">{L('Acciones', 'Actions')}</span></th></tr></thead>
              <tbody>
                {members.map(m => (
                  <tr key={m.id}>
                    <th scope="row">{m.alias}<div className="small muted" style={{ fontWeight: 400 }}>{L('Se unió', 'Joined')} {relativeTime(m.joinedAt, lang)}</div></th>
                    {assigned.map(c => {
                      const p = m.progress?.[c.id]
                      if (!p) return <td key={c.id} className="cell-none">{L('Sin empezar', 'Not started')}</td>
                      if (p.status === 'solved') return (
                        <td key={c.id} className="cell-solved">{L('Resuelto', 'Solved')}<div className="small" style={{ fontWeight: 400 }}>{duration(p.timeMs, lang)} · {L(`${p.attempts} comprob.`, `${p.attempts} checks`)}{p.hints % 4 ? ` · ${L(`${p.hints % 4} pistas`, `${p.hints % 4} hints`)}` : ''}{p.hints >= 4 ? ` · ${L('vio la solución', 'saw solution')}` : ''}</div></td>
                      )
                      return <td key={c.id} className="cell-started">{L('En curso', 'In progress')}<div className="small" style={{ fontWeight: 400 }}>{count(p.failed, L('fallida', 'failed'), L('fallidas', 'failed'))}{p.hints >= 4 ? ` · ${L('vio la solución', 'saw solution')}` : ''}</div></td>
                    })}
                    <td><button className="btn btn-ghost btn-sm" onClick={() => setRemoving(m)}>{L('Retirar', 'Remove')}</button></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">{L('Resueltos · mediana', 'Solved · median')}</th>
                  {assigned.map(c => { const s = solvedBy(c.id); const med = median(s.map(m => m.progress[c.id].timeMs)); return <td key={c.id}>{s.length}/{members.length}{med !== null && <div className="small" style={{ fontWeight: 400 }}>{duration(med, lang)}</div>}</td> })}
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
        <p className="small muted" style={{ marginTop: 10 }}>{L('El tiempo cuenta solo mientras el reto está abierto y visible, como el cronómetro de la prueba de usabilidad de la tesis.', 'Time only counts while the challenge is open and visible, like the stopwatch in the thesis usability test.')}</p>
      </div>
      <Footer />

      <GroupDialog open={editing} group={group} onClose={() => setEditing(false)} onSave={async (name, challenges) => { await updateGroup(group, { name, challenges }); toast(L('Grupo actualizado.', 'Group updated.')) }} />
      <ConfirmDialog open={deleting} danger title={L(`¿Eliminar «${group.name}»?`, `Delete "${group.name}"?`)} confirmLabel={L('Eliminar grupo', 'Delete group')}
        message={L('El código deja de funcionar y se pierde el registro de progreso del grupo. El progreso personal de cada estudiante no se borra.', 'The code stops working and the group progress record is lost. Each student\'s personal progress is not deleted.')}
        onCancel={() => setDeleting(false)} onConfirm={async () => { setDeleting(false); await deleteGroup(group); toast(L('Grupo eliminado.', 'Group deleted.')); navigate('/docente') }} />
      <ConfirmDialog open={!!removing} danger title={L(`¿Retirar a ${removing?.alias}?`, `Remove ${removing?.alias}?`)} confirmLabel={L('Retirar', 'Remove')}
        message={L('Deja de aparecer en el grupo. Puede volver a unirse con el código.', 'They stop showing in the group. They can join again with the code.')}
        onCancel={() => setRemoving(null)} onConfirm={async () => { const m = removing!; setRemoving(null); await removeMember(group.id, m.id); toast(L('Estudiante retirado.', 'Student removed.')) }} />
    </>
  )
}

function GroupDialog({ open, onClose, onSave, group }: { open: boolean; onClose: () => void; onSave: (name: string, challenges: string[]) => Promise<void>; group?: Group }) {
  const { L, pick } = useLang()
  const [name, setName] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { if (open) { setName(group?.name ?? ''); setSelected(group?.challenges ?? CHALLENGES.slice(0, 4).map(c => c.id)); setError('') } }, [open, group])
  const submit = async () => {
    if (!name.trim()) { setError(L('Escribe un nombre para el grupo.', 'Enter a name for the group.')); focusFirstInvalid(); return }
    setBusy(true)
    try { await onSave(name.trim().slice(0, 80), CHALLENGES.map(c => c.id).filter(id => selected.includes(id))); onClose() }
    catch { toast(L('No se pudo guardar. Revisa tu conexión.', 'Could not save. Check your connection.'), 'error') }
    finally { setBusy(false) }
  }
  return (
    <Dialog open={open} onClose={onClose} title={group ? L('Editar grupo', 'Edit group') : L('Nuevo grupo', 'New group')} size="lg"
      footer={<><button className="btn btn-secondary" onClick={onClose}>{L('Cancelar', 'Cancel')}</button><button className="btn btn-primary" onClick={submit} disabled={busy}>{busy ? L('Guardando…', 'Saving…') : group ? L('Guardar', 'Save') : L('Crear grupo', 'Create group')}</button></>}>
      <form className="stack" onSubmit={e => { e.preventDefault(); void submit() }}>
        <Field label={L('Nombre del grupo', 'Group name')} htmlFor="group-name" error={error} hint={`${name.length}/80`}>
          <input id="group-name" className="input" value={name} maxLength={80} onChange={e => setName(e.target.value)} aria-invalid={!!error} placeholder={L('Desarrollo web · grupo 2', 'Web development · group 2')} data-autofocus />
        </Field>
        <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="label">{L('Retos asignados', 'Assigned challenges')}</legend>
          <div className="checks" style={{ marginTop: 6 }}>
            {CHALLENGES.map((c, i) => (
              <label className="check" key={c.id}>
                <input type="checkbox" checked={selected.includes(c.id)} onChange={e => setSelected(s => (e.target.checked ? [...s, c.id] : s.filter(x => x !== c.id)))} />
                <span><strong>{i + 1}. {pick(c.title)}</strong> <span className="muted small">· ~{c.minutes} min · {pick(c.concept)}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
      </form>
    </Dialog>
  )
}

export function JoinGroup() {
  const { code = '' } = useParams()
  const { L, pick } = useLang()
  const navigate = useNavigate()
  const { user, profile, ensureUser } = useAuth()
  const [info, setInfo] = useState<{ gid: string; name: string; challenges: string[]; owner: string } | null | undefined>(undefined)
  const [alias, setAlias] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        await ensureUser()
        const { lookupJoinCode } = await import('../data/db')
        const j = await lookupJoinCode(code)
        if (alive) setInfo(j)
      } catch { if (alive) setInfo(null) }
    })()
    return () => { alive = false }
  }, [code, ensureUser])
  useEffect(() => { if (profile?.alias) setAlias(a => a || profile.alias) }, [profile?.alias])
  useEffect(() => { document.title = `${info?.name ?? L('Unirse a un grupo', 'Join a group')} · Nuque` }, [info?.name, L])

  if (info === undefined) return <div className="loading-page"><Spinner label={L('Buscando el grupo…', 'Looking for the group…')} /></div>
  if (info === null) return (
    <><div className="page page-narrow"><EmptyState as="h1" title={L('Ese código no corresponde a ningún grupo', 'That code does not match any group')} action={<Link className="btn btn-primary" to="/aprender">{L('Volver a Aprender', 'Back to Learn')}</Link>}>
      {L('Revisa que esté bien escrito (6 letras y números) o pídeselo de nuevo a tu docente.', 'Check that it is typed correctly (6 letters and numbers) or ask your teacher for it again.')}
    </EmptyState></div><Footer /></>
  )
  const already = profile?.groups.includes(info.gid)
  const own = user?.uid === info.owner
  const join = async () => {
    if (!alias.trim()) { setError(L('Escribe el nombre con el que tu docente te reconocerá.', 'Enter the name your teacher will know you by.')); focusFirstInvalid(); return }
    setBusy(true)
    try {
      const { joinGroup, watchProgress } = await import('../data/db')
      const u = user ?? await ensureUser()
      const progress = await new Promise<Record<string, import('../data/types').Progress>>((res, rej) => { const stop = watchProgress(u.uid, p => { stop(); res(p) }, rej) })
      await joinGroup(u.uid, code, info.gid, alias.trim().slice(0, 40), progress)
      toast(L(`Te uniste a «${info.name}».`, `You joined "${info.name}".`))
      navigate('/aprender')
    } catch { toast(L('No se pudo unir al grupo. Intenta de nuevo.', 'Could not join the group. Try again.'), 'error') }
    finally { setBusy(false) }
  }
  return (
    <>
      <div className="page page-narrow">
        <p className="eyebrow">{L('Unirse a un grupo', 'Join a group')}</p>
        <h1>{info.name}</h1>
        <div className="card stack" style={{ marginTop: 20 }}>
          <div>
            <h2 style={{ fontSize: '1rem' }}>{L('Retos asignados', 'Assigned challenges')}</h2>
            <ol style={{ margin: '8px 0 0', paddingLeft: 20 }}>{CHALLENGES.filter(c => info.challenges.includes(c.id)).map(c => <li key={c.id}>{pick(c.title)}</li>)}</ol>
          </div>
          {own ? (
            <Notice tone="info" title={L('Este grupo es tuyo', 'This is your group')}><Link to={`/docente/${info.gid}`}>{L('Ver el progreso del grupo', 'See the group progress')}</Link></Notice>
          ) : already ? (
            <Notice tone="ok" title={L('Ya estás en este grupo', 'You are already in this group')}><Link to="/aprender">{L('Ir a los retos', 'Go to the challenges')}</Link></Notice>
          ) : (
            <form className="stack" onSubmit={e => { e.preventDefault(); void join() }}>
              <Field label={L('Tu nombre en el grupo', 'Your name in the group')} htmlFor="join-alias" error={error} hint={L('Tu docente verá este nombre junto a tu tiempo, intentos y pistas por reto. No verá tu correo.', 'Your teacher will see this name next to your time, attempts and hints per challenge. They will not see your email.')}>
                <input id="join-alias" className="input" value={alias} maxLength={40} onChange={e => setAlias(e.target.value)} aria-invalid={!!error} autoComplete="name" data-autofocus />
              </Field>
              <div className="row">
                <button className="btn btn-primary" type="submit" disabled={busy}>{L('Unirme al grupo', 'Join the group')}</button>
                <Link className="btn btn-ghost" to="/aprender">{L('Cancelar', 'Cancel')}</Link>
              </div>
            </form>
          )}
        </div>
      </div>
      <Footer />
    </>
  )
}
