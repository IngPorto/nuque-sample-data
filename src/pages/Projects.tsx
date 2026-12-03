import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Footer } from '../components/Layout'
import { ActionMenu, ConfirmDialog, Dialog, EmptyState, Field, Notice, Spinner, focusFirstInvalid, toast } from '../components/ui'
import { Plus } from '../components/Glyphs'
import {
  createProject, createService, deleteProject, deleteService, duplicateService, updateProject, updateService, watchProjects, watchServices,
} from '../data/db'
import type { Project, Service } from '../data/types'
import { useEnsureUser } from '../firebase/auth'
import { relativeTime, useLang } from '../i18n'
import type { Method } from '../runtime/execute'

export default function Projects() {
  const { pid } = useParams()
  const { L } = useLang()
  const navigate = useNavigate()
  const { user, error } = useEnsureUser()
  const [projects, setProjects] = useState<Project[] | null>(null)
  const [newProject, setNewProject] = useState(false)

  useEffect(() => { document.title = `${L('Mis proyectos', 'My projects')} · Nuque` }, [L])
  useEffect(() => { if (user) return watchProjects(user.uid, setProjects, () => setProjects([])) }, [user])
  // sin proyecto elegido, abre el más reciente
  useEffect(() => { if (!pid && projects?.length) navigate(`/proyectos/${projects[0].id}`, { replace: true }) }, [pid, projects, navigate])

  if (error) return <div className="page"><Notice tone="error" title={L('No se pudo iniciar la sesión', 'Could not start the session')}>{L('Revisa tu conexión y recarga la página.', 'Check your connection and reload the page.')}</Notice></div>
  if (!projects) return <div className="loading-page"><Spinner label={L('Cargando tus proyectos…', 'Loading your projects…')} /></div>
  const current = projects.find(p => p.id === pid)

  return (
    <>
      <div className="page">
        {projects.length === 0 ? (
          <EmptyState as="h1" title={L('Crea tu primer proyecto', 'Create your first project')}
            action={<>
              <button className="btn btn-primary" onClick={() => setNewProject(true)}><Plus size={18} /> {L('Nuevo proyecto', 'New project')}</button>
              <Link className="btn btn-secondary" to="/aprender">{L('Prefiero empezar por los retos', 'I would rather start with the challenges')}</Link>
            </>}>
            {L('Un proyecto agrupa servicios relacionados, por ejemplo «Tienda de postres» con un servicio para el catálogo y otro para los pedidos.',
              'A project groups related services, for example "Dessert shop" with one service for the catalog and another for orders.')}
          </EmptyState>
        ) : (
          <div className="projects-layout">
            <nav className="project-list" aria-label={L('Tus proyectos', 'Your projects')}>
              <button className="btn btn-primary btn-block" onClick={() => setNewProject(true)}><Plus size={18} /> {L('Nuevo proyecto', 'New project')}</button>
              <h2>{L('Tus proyectos', 'Your projects')}</h2>
              <ul>{projects.map(p => <li key={p.id}><Link to={`/proyectos/${p.id}`} aria-current={p.id === pid ? 'page' : undefined}>{p.name}</Link></li>)}</ul>
            </nav>
            {current ? <ProjectView project={current} projects={projects} uid={user!.uid} /> : pid ? (
              <EmptyState title={L('Este proyecto no existe', 'This project does not exist')}>{L('Elige otro en la lista.', 'Choose another one from the list.')}</EmptyState>
            ) : null}
          </div>
        )}
      </div>
      <Footer />
      {user && <ProjectDialog open={newProject} onClose={() => setNewProject(false)} onSave={async (name, description) => {
        const id = await createProject(user.uid, name, description)
        navigate(`/proyectos/${id}`)
      }} />}
    </>
  )
}

function ProjectView({ project, projects, uid }: { project: Project; projects: Project[]; uid: string }) {
  const { L, lang } = useLang()
  const navigate = useNavigate()
  const [services, setServices] = useState<Service[] | null>(null)
  const [editing, setEditing] = useState(false)
  const [creating, setCreating] = useState(false)
  const [renaming, setRenaming] = useState<Service | null>(null)
  const [moving, setMoving] = useState<Service | null>(null)
  const [deleting, setDeleting] = useState<Service | null>(null)
  const [deletingProject, setDeletingProject] = useState(false)

  useEffect(() => { setServices(null); return watchServices(uid, project.id, setServices, () => setServices([])) }, [uid, project.id])

  return (
    <section aria-labelledby="project-title">
      <div className="page-head">
        <div>
          <p className="eyebrow">{L('Proyecto', 'Project')}</p>
          <h1 id="project-title">{project.name}</h1>
          {project.description ? <p>{project.description}</p> : <p><button className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }} onClick={() => setEditing(true)}>{L('+ Agregar una descripción', '+ Add a description')}</button></p>}
        </div>
        <div className="row">
          <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>{L('Editar proyecto', 'Edit project')}</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setDeletingProject(true)}>{L('Eliminar proyecto', 'Delete project')}</button>
        </div>
      </div>

      {!services ? <Spinner label={L('Cargando servicios…', 'Loading services…')} /> : (
        <div className="services-grid">
          <button className="new-card" onClick={() => setCreating(true)}><Plus size={26} /> {L('Nuevo servicio', 'New service')}</button>
          {services.map(s => (
            <article className="service-card" key={s.id}>
              <div className="spread" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
                <h3><Link to={`/proyectos/${project.id}/servicios/${s.id}`}>{s.name}</Link></h3>
                <ActionMenu label={L(`Acciones para ${s.name}`, `Actions for ${s.name}`)} items={[
                  { label: L('Renombrar', 'Rename'), onSelect: () => setRenaming(s) },
                  { label: L('Duplicar', 'Duplicate'), onSelect: async () => { await duplicateService(uid, s, L('copia', 'copy')); toast(L('Servicio duplicado.', 'Service duplicated.')) } },
                  ...(projects.length > 1 ? [{ label: L('Mover a otro proyecto', 'Move to another project'), onSelect: () => setMoving(s) }] : []),
                  { label: L('Eliminar', 'Delete'), danger: true, onSelect: () => setDeleting(s) },
                ]} />
              </div>
              {s.description && <p className="small muted">{s.description}</p>}
              <div className="service-card-foot">
                <span className={`method method-${s.method}`}>{s.method}</span>
                {s.publishedAt ? <span className="badge badge-ok">{L('Publicado', 'Published')}</span> : <span className="badge badge-neutral">{L('Sin publicar', 'Not published')}</span>}
                <span>{L('Editado', 'Edited')} {relativeTime(s.updatedAt, lang)}</span>
              </div>
            </article>
          ))}
        </div>
      )}
      {services?.length === 0 && <p className="muted small" style={{ marginTop: 14 }}>{L('Un servicio responde a una petición: por ejemplo, devolver el menú del día o registrar un pedido.', 'A service responds to a request: for example, returning the menu of the day or registering an order.')}</p>}

      <ProjectDialog open={editing} project={project} onClose={() => setEditing(false)} onSave={async (name, description) => { await updateProject(project.id, { name, description }); toast(L('Proyecto actualizado.', 'Project updated.')) }} />
      <NewServiceDialog open={creating} onClose={() => setCreating(false)} onSave={async (name, description, method) => {
        const id = await createService(uid, project.id, { name, description, method })
        navigate(`/proyectos/${project.id}/servicios/${id}`)
      }} />
      <RenameDialog service={renaming} onClose={() => setRenaming(null)} />
      <MoveDialog service={moving} projects={projects.filter(p => p.id !== project.id)} onClose={() => setMoving(null)} />
      <ConfirmDialog open={!!deleting} danger title={L(`¿Eliminar «${deleting?.name}»?`, `Delete "${deleting?.name}"?`)} confirmLabel={L('Eliminar', 'Delete')}
        message={deleting?.publishedAt ? L('Se borran sus bloques y su enlace público deja de funcionar. No se puede deshacer.', 'Its blocks are deleted and its public link stops working. This cannot be undone.') : L('Se borran sus bloques. No se puede deshacer.', 'Its blocks are deleted. This cannot be undone.')}
        onCancel={() => setDeleting(null)} onConfirm={async () => { const s = deleting!; setDeleting(null); await deleteService(s); toast(L('Servicio eliminado.', 'Service deleted.')) }} />
      <ConfirmDialog open={deletingProject} danger title={L(`¿Eliminar «${project.name}»?`, `Delete "${project.name}"?`)} confirmLabel={L('Eliminar proyecto', 'Delete project')}
        message={L(`Se borran el proyecto y sus ${services?.length ?? 0} servicios, incluidos los publicados. No se puede deshacer.`, `The project and its ${services?.length ?? 0} services are deleted, including published ones. This cannot be undone.`)}
        onCancel={() => setDeletingProject(false)} onConfirm={async () => { setDeletingProject(false); await deleteProject(uid, project.id); toast(L('Proyecto eliminado.', 'Project deleted.')); navigate('/proyectos') }} />
    </section>
  )
}

function ProjectDialog({ open, onClose, onSave, project }: { open: boolean; onClose: () => void; onSave: (name: string, description: string) => Promise<void>; project?: Project }) {
  const { L } = useLang()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { if (open) { setName(project?.name ?? ''); setDescription(project?.description ?? ''); setError('') } }, [open, project])
  const submit = async () => {
    if (!name.trim()) { setError(L('Escribe un nombre para el proyecto.', 'Enter a name for the project.')); focusFirstInvalid(); return }
    setBusy(true)
    try { await onSave(name.trim().slice(0, 80), description.trim().slice(0, 500)); onClose() }
    catch { toast(L('No se pudo guardar. Revisa tu conexión.', 'Could not save. Check your connection.'), 'error') }
    finally { setBusy(false) }
  }
  return (
    <Dialog open={open} onClose={onClose} title={project ? L('Editar proyecto', 'Edit project') : L('Nuevo proyecto', 'New project')}
      footer={<><button className="btn btn-secondary" onClick={onClose}>{L('Cancelar', 'Cancel')}</button><button className="btn btn-primary" onClick={submit} disabled={busy}>{busy ? L('Guardando…', 'Saving…') : project ? L('Guardar', 'Save') : L('Crear proyecto', 'Create project')}</button></>}>
      <form className="stack" onSubmit={e => { e.preventDefault(); void submit() }}>
        <Field label={L('Nombre', 'Name')} htmlFor="proj-name" error={error} hint={`${name.length}/80`}>
          <input id="proj-name" className="input" value={name} maxLength={80} onChange={e => setName(e.target.value)} aria-invalid={!!error} placeholder={L('Tienda de postres', 'Dessert shop')} data-autofocus />
        </Field>
        <Field label={L('Descripción', 'Description')} htmlFor="proj-desc" optional={L('opcional', 'optional')} hint={L('Para qué sirve. Te ayuda a retomarlo después.', 'What it is for. Helps you pick it up later.')}>
          <textarea id="proj-desc" className="textarea" value={description} maxLength={500} onChange={e => setDescription(e.target.value)} />
        </Field>
      </form>
    </Dialog>
  )
}

function NewServiceDialog({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (name: string, description: string, method: Method) => Promise<void> }) {
  const { L } = useLang()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [method, setMethod] = useState<Method>('GET')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { if (open) { setName(''); setDescription(''); setMethod('GET'); setError('') } }, [open])
  const submit = async () => {
    if (!name.trim()) { setError(L('Escribe un nombre para el servicio.', 'Enter a name for the service.')); focusFirstInvalid(); return }
    setBusy(true)
    try { await onSave(name.trim().slice(0, 80), description.trim().slice(0, 500), method); onClose() }
    catch { toast(L('No se pudo crear. Revisa tu conexión.', 'Could not create it. Check your connection.'), 'error') }
    finally { setBusy(false) }
  }
  return (
    <Dialog open={open} onClose={onClose} title={L('Nuevo servicio', 'New service')}
      footer={<><button className="btn btn-secondary" onClick={onClose}>{L('Cancelar', 'Cancel')}</button><button className="btn btn-primary" onClick={submit} disabled={busy}>{busy ? L('Creando…', 'Creating…') : L('Crear y abrir', 'Create and open')}</button></>}>
      <form className="stack" onSubmit={e => { e.preventDefault(); void submit() }}>
        <Field label={L('Nombre', 'Name')} htmlFor="new-svc-name" error={error} hint={`${name.length}/80`}>
          <input id="new-svc-name" className="input" value={name} maxLength={80} onChange={e => setName(e.target.value)} aria-invalid={!!error} placeholder={L('Menú del día', 'Menu of the day')} data-autofocus />
        </Field>
        <Field label={L('Descripción', 'Description')} htmlFor="new-svc-desc" optional={L('opcional', 'optional')}>
          <textarea id="new-svc-desc" className="textarea" value={description} maxLength={500} onChange={e => setDescription(e.target.value)} />
        </Field>
        <div className="field">
          <span className="label" id="new-method">{L('¿Cómo llegan los datos?', 'How does the data arrive?')}</span>
          <div className="checks" role="radiogroup" aria-labelledby="new-method">
            <label className="check"><input type="radio" name="method" checked={method === 'GET'} onChange={() => setMethod('GET')} /><span><strong>GET</strong> · {L('en la URL, para consultar algo', 'in the URL, to look something up')}</span></label>
            <label className="check"><input type="radio" name="method" checked={method === 'POST'} onChange={() => setMethod('POST')} /><span><strong>POST</strong> · {L('en el cuerpo, para enviar o crear algo', 'in the body, to send or create something')}</span></label>
          </div>
        </div>
      </form>
    </Dialog>
  )
}

function RenameDialog({ service, onClose }: { service: Service | null; onClose: () => void }) {
  const { L } = useLang()
  const [name, setName] = useState('')
  useEffect(() => { if (service) setName(service.name) }, [service])
  const submit = async () => { if (!service || !name.trim()) return; await updateService(service.id, { name: name.trim().slice(0, 80) }); toast(L('Servicio renombrado.', 'Service renamed.')); onClose() }
  return (
    <Dialog open={!!service} onClose={onClose} title={L('Renombrar servicio', 'Rename service')} size="sm"
      footer={<><button className="btn btn-secondary" onClick={onClose}>{L('Cancelar', 'Cancel')}</button><button className="btn btn-primary" onClick={submit} disabled={!name.trim()}>{L('Guardar', 'Save')}</button></>}>
      <form onSubmit={e => { e.preventDefault(); void submit() }}>
        <Field label={L('Nombre', 'Name')} htmlFor="rename" hint={`${name.length}/80`}><input id="rename" className="input" value={name} maxLength={80} onChange={e => setName(e.target.value)} data-autofocus /></Field>
      </form>
    </Dialog>
  )
}

function MoveDialog({ service, projects, onClose }: { service: Service | null; projects: Project[]; onClose: () => void }) {
  const { L } = useLang()
  const [target, setTarget] = useState('')
  useEffect(() => { if (service) setTarget(projects[0]?.id ?? '') }, [service, projects])
  const submit = async () => { if (!service || !target) return; await updateService(service.id, { projectId: target }); toast(L('Servicio movido.', 'Service moved.')); onClose() }
  return (
    <Dialog open={!!service} onClose={onClose} title={L('Mover a otro proyecto', 'Move to another project')} size="sm"
      footer={<><button className="btn btn-secondary" onClick={onClose}>{L('Cancelar', 'Cancel')}</button><button className="btn btn-primary" onClick={submit}>{L('Mover', 'Move')}</button></>}>
      <Field label={L('Proyecto de destino', 'Destination project')} htmlFor="move-to">
        <select id="move-to" className="select" value={target} onChange={e => setTarget(e.target.value)} data-autofocus>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </Field>
    </Dialog>
  )
}
