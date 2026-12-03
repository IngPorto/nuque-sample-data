import { Suspense, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { flushPending, pendingEntries, subscribePending } from '../data/progressQueue'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Logo } from './Logo'
import { BookGlyph, CloseGlyph, FlaskGlyph, FolderGlyph, MenuGlyph, UsersGlyph } from './Glyphs'
import { ConfirmDialog, Dialog, Field, Notice, Spinner, ToastRegion, initials, toast } from './ui'
import { useLang } from '../i18n'
import { useAuth } from '../firebase/auth'
import type { AuthCredential } from 'firebase/auth'

export function Layout() {
  const { L } = useLang()
  const [menuOpen, setMenuOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => setMenuOpen(false), [loc.pathname])
  const nav: [string, string, ReactNode][] = [
    ['/aprender', L('Aprender', 'Learn'), <BookGlyph size={18} key="b" />],
    ['/proyectos', L('Mis proyectos', 'My projects'), <FolderGlyph size={18} key="f" />],
    ['/docente', L('Docentes', 'Teachers'), <UsersGlyph size={18} key="u" />],
    ['/investigacion', L('Investigación', 'Research'), <FlaskGlyph size={18} key="r" />],
  ]
  return (
    <>
      <a className="skip-link" href="#contenido">{L('Saltar al contenido', 'Skip to content')}</a>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand-link" aria-label={L('Nuque, inicio', 'Nuque, home')}><Logo /></Link>
          <nav className={`mainnav${menuOpen ? ' open' : ''}`} id="mainnav" aria-label={L('Principal', 'Main')}>
            {nav.map(([to, label, icon]) => <NavLink key={to} to={to}>{icon}{label}</NavLink>)}
          </nav>
          <div className="topbar-tools">
            <LangSwitch />
            <AccountButton />
            <button className="btn btn-ghost btn-icon menu-toggle" aria-expanded={menuOpen} aria-controls="mainnav" aria-label={L('Menú', 'Menu')} onClick={() => setMenuOpen(o => !o)}>
              {menuOpen ? <CloseGlyph size={22} /> : <MenuGlyph size={22} />}
            </button>
          </div>
        </div>
      </header>
      <PendingBanner />
      <main id="contenido" tabIndex={-1}>
        <Suspense fallback={<div className="loading-page"><Spinner label={L('Cargando…', 'Loading…')} /></div>}><Outlet /></Suspense>
      </main>
      <ToastRegion />
    </>
  )
}

export function Footer() {
  const { L } = useLang()
  return (
    <footer className="footer">
      <div className="footer-inner">
        <span>{L('Nuque · proyecto de grado de la Maestría en Ingeniería de Software (2019), reconstruido en 2026.', 'Nuque · Master in Software Engineering graduation project (2019), rebuilt in 2026.')}</span>
        <span className="row">
          <Link to="/acerca">{L('Acerca de esta versión', 'About this version')}</Link>
          <Link to="/investigacion">{L('Investigación', 'Research')}</Link>
          <a href="https://github.com/IngPorto/nuque-sample-data">{L('Código', 'Source code')}</a>
        </span>
      </div>
    </footer>
  )
}

function LangSwitch() {
  const { lang, setLang, L } = useLang()
  return (
    <div className="lang-switch" role="group" aria-label={L('Idioma', 'Language')}>
      <button aria-pressed={lang === 'es'} onClick={() => setLang('es')} lang="es">ES</button>
      <button aria-pressed={lang === 'en'} onClick={() => setLang('en')} lang="en">EN</button>
    </div>
  )
}

function AccountButton() {
  const { L } = useLang()
  const { user, profile } = useAuth()
  const [open, setOpen] = useState(false)
  if (!user) return null
  const name = user.isAnonymous ? (profile?.alias || L('Invitado', 'Guest')) : (user.displayName || profile?.alias || user.email || '')
  return (
    <>
      <button className="account-btn" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className={`avatar${user.isAnonymous ? ' guest' : ''}`} aria-hidden>{initials(name)}</span>
        <span className="account-name">{name}</span>
      </button>
      <AccountDialog open={open} onClose={() => setOpen(false)} />
    </>
  )
}

export function AccountDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { L } = useLang()
  const { user, profile, linkGoogle, switchToGoogle, logout, deleteEverything } = useAuth()
  const navigate = useNavigate()
  const [alias, setAlias] = useState('')
  const [busy, setBusy] = useState(false)
  const [conflict, setConflict] = useState<AuthCredential | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  useEffect(() => { if (open) setAlias(profile?.alias ?? '') }, [open, profile?.alias])
  if (!user) return null

  const saveAlias = async () => {
    const v = alias.trim().slice(0, 40)
    if (v === (profile?.alias ?? '')) return
    await import('../data/db').then(m => m.updateProfile(user.uid, { alias: v })).then(() => toast(L('Nombre actualizado.', 'Name updated.'))).catch(() => toast(L('No se pudo guardar el nombre.', 'Could not save the name.'), 'error'))
  }
  const link = async () => {
    setBusy(true)
    try {
      const r = await linkGoogle()
      if (r.ok) toast(L('Cuenta de Google vinculada. Tu trabajo quedó en ella.', 'Google account linked. Your work is now in it.'))
      else if ('conflict' in r) setConflict(r.conflict)
    } catch { toast(L('No se pudo vincular la cuenta. Revisa que el navegador permita ventanas emergentes.', 'Could not link the account. Check that the browser allows pop-ups.'), 'error') }
    finally { setBusy(false) }
  }

  return (
    <>
      <Dialog open={open && !conflict && !confirmDelete} onClose={onClose} title={L('Tu cuenta', 'Your account')}
        footer={<button className="btn btn-secondary" onClick={onClose}>{L('Listo', 'Done')}</button>}>
        <div className="stack">
          {user.isAnonymous ? (
            <Notice tone="info" title={L('Estás como invitado', 'You are a guest')}>
              {L('Tus proyectos y tu progreso se guardan, pero solo en este navegador. Vincula una cuenta de Google para no perderlos y para crear grupos como docente.',
                'Your projects and progress are saved, but only in this browser. Link a Google account to keep them and to create groups as a teacher.')}
            </Notice>
          ) : (
            <p>{L('Sesión con Google:', 'Signed in with Google:')} <strong>{user.email}</strong></p>
          )}
          <Field label={L('Nombre que ve tu docente', 'Name your teacher sees')} htmlFor="alias" hint={L('Solo se muestra en los grupos a los que te unas. Nunca se comparte tu correo.', 'Only shown in groups you join. Your email is never shared.')}>
            <input id="alias" className="input" value={alias} maxLength={40} onChange={e => setAlias(e.target.value)} onBlur={saveAlias} />
          </Field>
          <div className="row">
            {user.isAnonymous
              ? <button className="btn btn-brand" onClick={link} disabled={busy}>{L('Vincular cuenta de Google', 'Link Google account')}</button>
              : <button className="btn btn-secondary" onClick={async () => { await logout(); onClose(); navigate('/') }}>{L('Cerrar sesión', 'Sign out')}</button>}
            <button className="btn btn-ghost" onClick={() => setConfirmDelete(true)}>{L('Borrar mis datos', 'Delete my data')}</button>
          </div>
        </div>
      </Dialog>

      <ConfirmDialog open={!!conflict} title={L('Esa cuenta ya tiene trabajo en Nuque', 'That account already has work in Nuque')}
        message={L('Puedes entrar con ella, pero lo que hiciste como invitado en este navegador no se mueve a esa cuenta.', 'You can sign in with it, but what you did as a guest in this browser does not move to that account.')}
        confirmLabel={L('Entrar con esa cuenta', 'Sign in with that account')}
        onCancel={() => setConflict(null)}
        onConfirm={async () => { const c = conflict!; setConflict(null); await switchToGoogle(c); onClose(); toast(L('Sesión iniciada.', 'Signed in.')) }} />

      <ConfirmDialog open={confirmDelete} danger busy={busy} title={L('¿Borrar todos tus datos?', 'Delete all your data?')}
        message={<>
          <p>{L('Se borran tus proyectos, servicios publicados, progreso, grupos que creaste y tu participación en grupos. No se puede deshacer.', 'This deletes your projects, published services, progress, groups you created and your membership in groups. It cannot be undone.')}</p>
        </>}
        confirmLabel={L('Borrar todo', 'Delete everything')}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setBusy(true)
          try { await deleteEverything(); toast(L('Tus datos se borraron.', 'Your data was deleted.')); setConfirmDelete(false); onClose(); navigate('/') }
          catch { toast(L('No se pudo borrar todo. Intenta de nuevo.', 'Could not delete everything. Try again.'), 'error') }
          finally { setBusy(false) }
        }} />
    </>
  )
}

/**
 * Progreso de retos pendiente de guardar (cola global, ver data/progressQueue.ts): aviso visible en toda la app,
 * reintento al volver la red y cada 15 s, y advertencia si se intenta cerrar la pestaña.
 */
function PendingBanner() {
  const { L } = useLang()
  const { user } = useAuth()
  const entries = useSyncExternalStore(subscribePending, pendingEntries)
  const mine = entries.filter(e => e.uid === user?.uid)
  const [now, setNow] = useState(Date.now())
  const [retrying, setRetrying] = useState(false)
  useEffect(() => {
    if (!user) return
    void flushPending(user.uid)
    const retry = () => { void flushPending(user.uid) }
    const t = setInterval(() => { setNow(Date.now()); retry() }, 15000)
    const tick = setInterval(() => setNow(Date.now()), 1000)
    window.addEventListener('online', retry)
    return () => { clearInterval(t); clearInterval(tick); window.removeEventListener('online', retry) }
  }, [user])
  useEffect(() => {
    if (!mine.length) return
    const onBefore = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', onBefore)
    return () => window.removeEventListener('beforeunload', onBefore)
  }, [mine.length])
  // Aviso inmediato sin conexión; con conexión, solo si tarda más de 1,5 s (una escritura normal no lo muestra).
  const show = mine.length > 0 && (!navigator.onLine || mine.some(e => now - e.since > 1500))
  if (!show) return null
  return (
    <div className="pending-banner" role="status">
      <span>{L(`Progreso sin guardar (${mine.length === 1 ? '1 reto' : `${mine.length} retos`}).`, `Unsaved progress (${mine.length === 1 ? '1 challenge' : `${mine.length} challenges`}).`)}
        <span className="hide-sm"> {L('Se guardará solo al volver la conexión; no borres los datos del navegador.', 'It will save on its own when you are back online; do not clear the browser data.')}</span></span>
      <button className="btn btn-secondary btn-sm" disabled={retrying} onClick={async () => {
        setRetrying(true)
        await flushPending(user?.uid)
        setRetrying(false)
        if (pendingEntries().some(e => e.uid === user?.uid)) toast(L('Todavía sin conexión. Se reintentará solo.', 'Still offline. It will retry on its own.'), 'error')
      }}>{retrying ? L('Reintentando…', 'Retrying…') : L('Reintentar ahora', 'Retry now')}</button>
    </div>
  )
}
