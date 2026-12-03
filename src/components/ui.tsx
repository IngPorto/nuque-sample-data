import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CircleAlert, CloseGlyph, MoreGlyph } from './Glyphs'
import { PuzzleMark } from './Logo'
import { useLang } from '../i18n'

// Componentes base reutilizados de la demo de Tabica (diálogo accesible, toasts, confirmación, campos).

export const initials = (name: string) =>
  name.trim().split(/\s+/).filter(w => /^\p{L}/u.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?'

/** Estado vacío: el motivo de pieza de Nuque, un título y qué hacer a continuación. */
export function EmptyState({ title, children, action, as: Tag = 'h2' }: { title: string; children?: ReactNode; action?: ReactNode; as?: 'h1' | 'h2' | 'h3' }) {
  return (
    <div className="empty">
      <PuzzleMark size={72} />
      <Tag>{title}</Tag>
      {children && <div className="empty-body">{children}</div>}
      {action && <div className="empty-action">{action}</div>}
    </div>
  )
}

export function ErrorText({ children, id }: { children: ReactNode; id?: string }) {
  return <span className="error" role="alert" id={id}><CircleAlert className="icon" size={16} aria-hidden />{children}</span>
}

export function Notice({ tone = 'info', title, children, icon }: { tone?: 'info' | 'warn' | 'ok' | 'error'; title?: string; children: ReactNode; icon?: ReactNode }) {
  return (
    <div className={`notice notice-${tone}`} role={tone === 'error' ? 'alert' : undefined}>
      {icon && <span className="notice-icon" aria-hidden>{icon}</span>}
      <div>{title && <strong className="notice-title">{title}</strong>}{children}</div>
    </div>
  )
}

export function Spinner({ label }: { label: string }) {
  return <span className="spinner" role="status"><span className="spinner-dot" aria-hidden /><span>{label}</span></span>
}

export function focusFirstInvalid() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const root: ParentNode = document.querySelector('[role="dialog"]') ?? document
    const el = root.querySelector<HTMLElement>('[aria-invalid="true"]')
    el?.focus({ preventScroll: true })
    el?.scrollIntoView({ block: 'center' })
  }))
}

// ───────── toasts ─────────
type Toast = { id: number; msg: string; tone: 'ok' | 'error' }
type Listener = (t: Omit<Toast, 'id'>) => void
const toastListeners = new Set<Listener>()
export const toast = (msg: string, tone: Toast['tone'] = 'ok') => toastListeners.forEach(l => l({ msg, tone }))

export function ToastRegion() {
  const [items, setItems] = useState<Toast[]>([])
  useEffect(() => {
    const l: Listener = t => {
      const id = Date.now() + Math.random()
      setItems(i => [...i, { ...t, id }])
      setTimeout(() => setItems(i => i.filter(x => x.id !== id)), t.tone === 'error' ? 6000 : 3200)
    }
    toastListeners.add(l)
    return () => { toastListeners.delete(l) }
  }, [])
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {items.map(i => <div key={i.id} className={`toast toast-${i.tone}`}>{i.msg}</div>)}
    </div>
  )
}

// ───────── diálogo accesible ─────────
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

interface DialogProps { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; size?: 'sm' | 'md' | 'lg' }

/** Cierra con Esc o al pulsar el fondo, atrapa el foco y lo devuelve al elemento que abrió el diálogo. */
export function Dialog({ open, onClose, title, children, footer, size = 'md' }: DialogProps) {
  const { L } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const node = ref.current
    const first = node?.querySelector<HTMLElement>('[data-autofocus]') ?? node?.querySelector<HTMLElement>(FOCUSABLE)
    first?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); return }
      if (e.key !== 'Tab' || !node) return
      const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)]
      if (!items.length) return
      const a = items[0], z = items[items.length - 1]
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      // Se decide en el siguiente cuadro: la acción del diálogo puede quitar o deshabilitar el botón que lo abrió.
      requestAnimationFrame(() => {
        // Si la acción abrió otro diálogo (p. ej. «Retirar publicación» → confirmación), el foco es suyo.
        if (document.activeElement?.closest('[role="dialog"]') || document.querySelector('[role="dialog"][aria-modal="true"]')) return
        const usable = previous && previous !== document.body && previous.isConnected && !(previous as HTMLButtonElement).disabled && previous.offsetParent !== null
        const target = usable ? previous : document.getElementById('contenido')
        target?.focus?.()
      })
    }
  }, [open])

  if (!open) return null
  return createPortal(
    <div className="scrim" onMouseDown={e => { if (e.target === e.currentTarget) closeRef.current() }}>
      <div className={`dialog dialog-${size}`} role="dialog" aria-modal="true" aria-labelledby={titleId} ref={ref}>
        <div className="dialog-head">
          <h2 id={titleId}>{title}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label={L('Cerrar', 'Close')}><CloseGlyph size={20} /></button>
        </div>
        <div className="dialog-body">{children}</div>
        {footer && <div className="dialog-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export function ConfirmDialog({ open, title, message, confirmLabel, danger, busy, onConfirm, onCancel }: {
  open: boolean; title: string; message: ReactNode; confirmLabel: string; danger?: boolean; busy?: boolean; onConfirm: () => void; onCancel: () => void
}) {
  const { L } = useLang()
  return (
    <Dialog open={open} onClose={onCancel} title={title} size="sm"
      footer={<>
        <button className="btn btn-secondary" onClick={onCancel} data-autofocus>{L('Cancelar', 'Cancel')}</button>
        <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm} disabled={busy}>{confirmLabel}</button>
      </>}>
      <div className="stack-sm">{typeof message === 'string' ? <p>{message}</p> : message}</div>
    </Dialog>
  )
}

export function Field({ label, hint, error, children, htmlFor, optional }: { label: string; hint?: string; error?: string; children: ReactNode; htmlFor?: string; optional?: string }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label className="label" htmlFor={htmlFor}>{label}{optional && <span className="optional"> · {optional}</span>}</label>
      {children}
      {hint && !error && <span className="hint">{hint}</span>}
      {error && <ErrorText>{error}</ErrorText>}
    </div>
  )
}

/** Menú de acciones accesible (botón «⋯»): se cierra con Esc, al salir con Tab o al pulsar fuera. */
export function ActionMenu({ label, items }: { label: string; items: { label: string; onSelect: () => void; danger?: boolean }[] }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); ref.current?.querySelector<HTMLElement>('button')?.focus() } }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey) }
  }, [open])
  const move = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const list = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])]
    const i = list.indexOf(document.activeElement as HTMLElement)
    list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length]?.focus()
  }
  return (
    <div className="menu" ref={ref} onBlur={e => { if (!ref.current?.contains(e.relatedTarget as Node)) setOpen(false) }}>
      <button className="btn btn-ghost btn-icon" aria-label={label} aria-haspopup="menu" aria-expanded={open} aria-controls={id} onClick={e => { e.preventDefault(); e.stopPropagation(); setOpen(o => !o) }}>
        <MoreGlyph size={20} />
      </button>
      {open && (
        <div className="menu-list" role="menu" id={id} onKeyDown={move}>
          {items.map(it => (
            <button key={it.label} role="menuitem" className={it.danger ? 'danger' : ''} onClick={e => { e.preventDefault(); e.stopPropagation(); setOpen(false); it.onSelect() }}>{it.label}</button>
          ))}
        </div>
      )}
    </div>
  )
}
