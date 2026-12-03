import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BlocklyEditor } from '../components/BlocklyEditor'
import { AdviceList, useShortcuts, useWorkbench } from '../components/Workbench'
import { ResponseView, Simulator } from '../components/Response'
import { ConfirmDialog, Dialog, EmptyState, Field, Notice, Spinner, toast } from '../components/ui'
import { CopyGlyph, ExternalGlyph, SaveGlyph } from '../components/Glyphs'
import { generateCode, saveOf } from '../blocks/definitions'
import { ALL_CATEGORIES } from '../blocks/toolbox'
import { getProject, publishService, saveWorkspace, unpublishService, updateService, watchService } from '../data/db'
import type { Project, Service } from '../data/types'
import { useEnsureUser } from '../firebase/auth'
import { relativeTime, useLang } from '../i18n'
import type { Method } from '../runtime/execute'

type SaveState = 'saved' | 'dirty' | 'saving' | 'error'

function useOnline() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false)
    window.addEventListener('online', on); window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])
  return online
}

export default function ServiceEditor() {
  const { pid = '', sid = '' } = useParams()
  const { L, lang } = useLang()
  const { user } = useEnsureUser()
  const [service, setService] = useState<Service | null | undefined>(undefined)
  const [project, setProject] = useState<Project | null>(null)
  const [initial, setInitial] = useState<string | undefined>(undefined)
  const [tab, setTab] = useState<'try' | 'code' | 'advice'>('try')
  const [save, setSave] = useState<SaveState>('saved')
  const [publishOpen, setPublishOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [confirmUnpublish, setConfirmUnpublish] = useState(false)
  const wb = useWorkbench()
  const online = useOnline()
  const saveTimer = useRef<number>()
  const dirtyRef = useRef(false)
  const pendingRef = useRef(false)

  useEffect(() => {
    if (!user) return
    return watchService(sid, s => {
      setService(s)
      if (s) setInitial(prev => prev ?? (s.workspace || ''))
    }, () => setService(null))
  }, [user, sid])
  useEffect(() => { if (user) getProject(pid).then(setProject) }, [user, pid])
  useEffect(() => { if (service) document.title = `${service.name} · Nuque` }, [service?.name])

  const persist = useCallback(async () => {
    const ws = wb.wsRef.current
    if (!ws || !dirtyRef.current) return
    clearTimeout(saveTimer.current)
    dirtyRef.current = false
    pendingRef.current = true
    setSave('saving')
    const inputs = [...new Set([...wb.inputs.query, ...wb.inputs.body])]
    // Sin confirmación del servidor en 10 s: se avisa (Firestore la reintenta sola mientras la pestaña siga abierta).
    const slow = window.setTimeout(() => setSave(s => (s === 'saving' ? 'error' : s)), 10000)
    try {
      await saveWorkspace(sid, { workspace: saveOf(ws), code: generateCode(ws, 'publish'), params: inputs.slice(0, 20) })
      pendingRef.current = false
      setSave(dirtyRef.current ? 'dirty' : 'saved')
    } catch {
      pendingRef.current = false
      dirtyRef.current = true
      setSave('error')
    } finally { clearTimeout(slow) }
  }, [sid, wb.wsRef, wb.inputs])

  const onChange = useCallback(() => {
    wb.refresh()
    dirtyRef.current = true
    setSave('dirty')
    clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => { void persist() }, 2000)
  }, [wb, persist])

  // guardar al salir de la página y avisar si el navegador se cierra con cambios
  useEffect(() => {
    const onBefore = (e: BeforeUnloadEvent) => { if (dirtyRef.current || pendingRef.current) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', onBefore)
    return () => { window.removeEventListener('beforeunload', onBefore); void persist() }
  }, [persist])

  useShortcuts({
    save: () => { void persist().then(() => toast(L('Guardado.', 'Saved.'))) },
    run: () => { setTab('try'); requestAnimationFrame(() => document.querySelector<HTMLFormElement>('form.sim-form')?.requestSubmit()) },
  })

  if (service === undefined) return <div className="loading-page"><Spinner label={L('Abriendo el servicio…', 'Opening the service…')} /></div>
  if (service === null) return (
    <div className="page"><EmptyState as="h1" title={L('No encontramos este servicio', 'We could not find this service')} action={<Link className="btn btn-primary" to="/proyectos">{L('Ir a mis proyectos', 'Go to my projects')}</Link>}>
      {L('Puede que se haya eliminado o que pertenezca a otra cuenta.', 'It may have been deleted or belong to another account.')}
    </EmptyState></div>
  )

  const currentPublishCode = wb.wsRef.current ? generateCode(wb.wsRef.current, 'publish') : service.code
  const published = !!service.publishedAt
  const hasUnpublished = published && service.publishedCode !== currentPublishCode
  const publicPath = `/s/${service.id}`
  const saveLabel = !online && save !== 'saved'
    ? L('Sin conexión: se guardará al reconectar', 'Offline: will save when back online')
    : { saved: L('Guardado', 'Saved'), dirty: L('Cambios sin guardar', 'Unsaved changes'), saving: L('Guardando…', 'Saving…'), error: L('Sin confirmar: revisa tu conexión y no cierres la pestaña', 'Not confirmed: check your connection and keep this tab open') }[save]

  const publish = async () => {
    const ws = wb.wsRef.current
    if (!ws) return
    await persist()
    const inputs = [...new Set([...wb.inputs.query, ...wb.inputs.body])].slice(0, 20)
    try {
      await publishService(service, generateCode(ws, 'publish'), inputs)
      setPublishOpen(true)
    } catch { toast(L('No se pudo publicar. Revisa tu conexión.', 'Could not publish. Check your connection.'), 'error') }
  }

  return (
    <div className="workbench">
      <div className="workbench-bar">
        <div className="workbench-title">
          <nav className="crumbs" aria-label={L('Ruta', 'Breadcrumb')}>
            <Link to="/proyectos">{L('Mis proyectos', 'My projects')}</Link><span aria-hidden>›</span>
            <Link to={`/proyectos/${pid}`}>{project?.name ?? '…'}</Link>
          </nav>
          <div className="row" style={{ gap: 10 }}>
            <h1>{service.name}</h1>
            <span className={`method method-${service.method}`}>{service.method}</span>
            <span className={`save-state ${!online && save !== 'saved' ? 'error' : save}`} role="status">{saveLabel}</span>
          </div>
        </div>
        <div className="workbench-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => setSettingsOpen(true)}>{L('Ajustes', 'Settings')}</button>
          <button className="btn btn-secondary btn-sm" onClick={() => { void persist() }} disabled={save === 'saved' || save === 'saving' || (save === 'error' && pendingRef.current)} title="Ctrl+S" aria-label={L('Guardar (Ctrl+S)', 'Save (Ctrl+S)')}><SaveGlyph size={16} /> <span className="hide-sm">{L('Guardar', 'Save')}</span></button>
          {published && <Link className="btn btn-secondary btn-sm" to={publicPath} target="_blank" aria-label={L('Ver publicado (se abre en otra pestaña)', 'View published (opens in a new tab)')}><ExternalGlyph size={16} /> <span className="hide-sm">{L('Ver publicado', 'View published')}</span></Link>}
          <button className="btn btn-primary btn-sm" onClick={publish} disabled={!online || save === 'saving' || save === 'error' || (published && !hasUnpublished)} title={!online || save === 'error' ? L('Sin conexión confirmada: espera a que se guarde', 'Connection not confirmed: wait until it saves') : published && !hasUnpublished ? L('No hay cambios sin publicar', 'No unpublished changes') : undefined}>
            {!published ? L('Publicar', 'Publish') : hasUnpublished ? L('Publicar cambios', 'Publish changes') : L('Publicado', 'Published')}
          </button>
          {published && <button className="btn btn-ghost btn-sm hide-sm" disabled={!online || save === 'error'} onClick={() => setConfirmUnpublish(true)}>{L('Retirar', 'Unpublish')}</button>}
        </div>
      </div>

      <BlocklyEditor lang={lang} categories={ALL_CATEGORIES} initial={initial} onChange={onChange} onReady={wb.onReady} label={L('Área de bloques del servicio', 'Service block area')} key={initial === undefined ? 'wait' : 'ready'} />

      <aside className="side" aria-label={L('Probar y revisar', 'Run and review')}>
        <div className="tabs" role="tablist">
          {([['try', L('Probar', 'Run')], ['code', 'JavaScript'], ['advice', L('Consejos', 'Advice')]] as const).map(([id, label]) => (
            <button key={id} role="tab" id={`tab-${id}`} aria-controls={`panel-${id}`} aria-selected={tab === id} className="tab" onClick={() => setTab(id)}>
              {label}{id === 'advice' && wb.advice.length > 0 && <span className="count">{wb.advice.length}</span>}
            </button>
          ))}
        </div>
        <div className="side-body" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === 'try' && (
            <div className="stack">
              <Simulator method={service.method} inputs={wb.inputs} path={publicPath} busy={wb.running} onRun={req => { void wb.run(req) }} />
              {wb.result ? <ResponseView res={wb.result} onGoToBlock={wb.goTo} /> : <p className="small muted">{L('La respuesta aparece aquí. Se ejecuta en tu navegador, aislada: no toca tus datos ni la red.', 'The response shows up here. It runs in your browser, isolated: it does not touch your data or the network.')}</p>}
            </div>
          )}
          {tab === 'code' && (
            <div className="stack-sm">
              <p className="small muted">{L('Esto es lo que escriben tus bloques. Es el cuerpo de una función que recibe la petición (req) y la respuesta (res), como en Express.', 'This is what your blocks write. It is the body of a function that receives the request (req) and the response (res), as in Express.')}</p>
              <pre className="code-view" tabIndex={0} aria-label={L('Código JavaScript generado', 'Generated JavaScript')}>{wb.code || L('// Arrastra bloques para ver el código', '// Drag blocks to see the code')}</pre>
            </div>
          )}
          {tab === 'advice' && <AdviceList advice={wb.advice} onGoTo={wb.goTo} />}
        </div>
        {published && (
          <div className="side-foot small">
            {hasUnpublished
              ? <span className="badge badge-warn">{L('Hay cambios sin publicar', 'There are unpublished changes')}</span>
              : <span className="badge badge-ok">{L('Publicado', 'Published')} {relativeTime(service.publishedAt!, lang)}</span>}
          </div>
        )}
      </aside>

      <PublishedDialog open={publishOpen} onClose={() => setPublishOpen(false)} path={publicPath} params={wb.inputs.query} onUnpublish={() => { setPublishOpen(false); setConfirmUnpublish(true) }} />
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} service={service} onUnpublish={published ? () => { setSettingsOpen(false); setConfirmUnpublish(true) } : undefined} />
      <ConfirmDialog open={confirmUnpublish} title={L('¿Retirar la publicación?', 'Unpublish?')} confirmLabel={L('Retirar', 'Unpublish')} danger
        message={L('El enlace público dejará de funcionar. Tus bloques no se borran y puedes volver a publicar cuando quieras.', 'The public link will stop working. Your blocks are not deleted and you can publish again whenever you want.')}
        onCancel={() => setConfirmUnpublish(false)}
        onConfirm={async () => {
          setConfirmUnpublish(false)
          await unpublishService(service)
          toast(L('Publicación retirada.', 'Unpublished.'))
          // el botón «Retirar» desaparece: el foco pasa a «Publicar», que ocupa su lugar
          requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.workbench-actions .btn-primary')?.focus()))
        }} />
    </div>
  )
}

function PublishedDialog({ open, onClose, path, params, onUnpublish }: { open: boolean; onClose: () => void; path: string; params: string[]; onUnpublish: () => void }) {
  const { L } = useLang()
  const url = `${location.origin}${path}${params.length ? `?${params.map(p => `${encodeURIComponent(p)}=`).join('&')}` : ''}`
  return (
    <Dialog open={open} onClose={onClose} title={L('Tu servicio está publicado', 'Your service is published')}
      footer={<>
        <button className="btn btn-ghost" onClick={onUnpublish}>{L('Retirar publicación', 'Unpublish')}</button>
        <a className="btn btn-secondary" href={path} target="_blank" rel="noopener"><ExternalGlyph size={16} /> {L('Abrir', 'Open')}</a>
        <button className="btn btn-primary" data-autofocus onClick={() => { void navigator.clipboard.writeText(url).then(() => toast(L('Enlace copiado.', 'Link copied.'))) }}><CopyGlyph size={16} /> {L('Copiar enlace', 'Copy link')}</button>
      </>}>
      <div className="stack">
        <p className="sim-url">{url}</p>
        <p>{L('Cualquiera con el enlace puede abrirlo y probarlo, sin cuenta. Si cambias los bloques, vuelve a publicar para que se vean los cambios.', 'Anyone with the link can open and try it, no account needed. If you change the blocks, publish again for the changes to show.')}</p>
        <Notice tone="info" title={L('Se ejecuta en el navegador de quien lo abre', 'It runs in the browser of whoever opens it')}>
          {L('Esta versión de Nuque usa solo el plan gratuito de Firebase, que no ejecuta código en servidores. Por eso el enlace abre una página que corre el servicio y muestra la respuesta; no es una API que otro programa pueda llamar. ', 'This version of Nuque uses only the free Firebase plan, which does not run code on servers. So the link opens a page that runs the service and shows the response; it is not an API another program can call. ')}
          <Link to="/acerca#limites">{L('Por qué', 'Why')}</Link>
        </Notice>
      </div>
    </Dialog>
  )
}

function SettingsDialog({ open, onClose, service, onUnpublish }: { open: boolean; onClose: () => void; service: Service; onUnpublish?: () => void }) {
  const { L } = useLang()
  const [name, setName] = useState(service.name)
  const [description, setDescription] = useState(service.description)
  const [method, setMethod] = useState<Method>(service.method)
  const [error, setError] = useState('')
  useEffect(() => { if (open) { setName(service.name); setDescription(service.description); setMethod(service.method); setError('') } }, [open, service])
  const submit = async () => {
    if (!name.trim()) { setError(L('Escribe un nombre.', 'Enter a name.')); return }
    await updateService(service.id, { name: name.trim().slice(0, 80), description: description.trim().slice(0, 500), method })
    toast(L('Ajustes guardados.', 'Settings saved.'))
    onClose()
  }
  return (
    <Dialog open={open} onClose={onClose} title={L('Ajustes del servicio', 'Service settings')}
      footer={<>
        {onUnpublish && <button className="btn btn-ghost" onClick={onUnpublish} style={{ marginRight: 'auto' }}>{L('Retirar publicación', 'Unpublish')}</button>}
        <button className="btn btn-secondary" onClick={onClose}>{L('Cancelar', 'Cancel')}</button>
        <button className="btn btn-primary" onClick={submit}>{L('Guardar', 'Save')}</button>
      </>}>
      <form className="stack" onSubmit={e => { e.preventDefault(); void submit() }}>
        <Field label={L('Nombre', 'Name')} htmlFor="svc-name" error={error} hint={`${name.length}/80`}>
          <input id="svc-name" className="input" value={name} maxLength={80} onChange={e => setName(e.target.value)} aria-invalid={!!error} data-autofocus />
        </Field>
        <Field label={L('Descripción', 'Description')} htmlFor="svc-desc" optional={L('opcional', 'optional')}>
          <textarea id="svc-desc" className="textarea" value={description} maxLength={500} onChange={e => setDescription(e.target.value)} />
        </Field>
        <div className="field">
          <span className="label" id="method-label">{L('Método', 'Method')}</span>
          <div className="segmented" role="group" aria-labelledby="method-label">
            {(['GET', 'POST'] as const).map(m => <button type="button" key={m} aria-pressed={method === m} onClick={() => setMethod(m)}>{m}</button>)}
          </div>
          <span className="hint">{method === 'GET' ? L('GET: los datos llegan en la URL. Para consultar.', 'GET: data comes in the URL. For queries.') : L('POST: los datos llegan en el cuerpo. Para enviar o crear algo.', 'POST: data comes in the body. For sending or creating something.')}</span>
        </div>
      </form>
    </Dialog>
  )
}
