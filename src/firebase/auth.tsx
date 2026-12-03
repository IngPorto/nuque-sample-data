import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  GoogleAuthProvider, deleteUser, linkWithPopup, onAuthStateChanged, signInAnonymously, signInWithCredential, signInWithPopup, signOut,
  type AuthCredential, type User,
} from 'firebase/auth'
import { auth } from './app'
import { useEmulators } from './config'
// Firestore se carga bajo demanda: la portada solo necesita Auth.
const db = () => import('../data/db')
import type { UserDoc } from '../data/types'
import { useLang } from '../i18n'

/**
 * Sesión (ver docs/adr/0005). La sesión anónima se crea solo cuando hace falta guardar algo (abrir un reto,
 * crear un proyecto): la portada, la investigación y los servicios publicados no crean usuarios.
 * Vincular Google conserva el mismo uid, así que el trabajo hecho como invitado no se pierde.
 */
export type LinkResult = { ok: true } | { ok: false; conflict: AuthCredential } | { ok: false; cancelled: true }

interface AuthCtx {
  user: User | null
  profile: UserDoc | null
  ready: boolean
  ensureUser: () => Promise<User>
  linkGoogle: () => Promise<LinkResult>
  switchToGoogle: (cred: AuthCredential) => Promise<void>
  signInGoogle: () => Promise<boolean>
  logout: () => Promise<void>
  deleteEverything: () => Promise<void>
}

const Ctx = createContext<AuthCtx | null>(null)
const provider = () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p }
const cancelled = (e: unknown) => ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes((e as { code?: string }).code ?? '')

export function AuthProvider({ children }: { children: ReactNode }) {
  const { lang } = useLang()
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserDoc | null>(null)
  const [ready, setReady] = useState(false)
  const pending = useRef<Promise<User> | null>(null)

  useEffect(() => onAuthStateChanged(auth, u => { setUser(u); setReady(true) }), [])

  useEffect(() => {
    if (!user) { setProfile(null); return }
    let stop = () => {}
    let alive = true
    db().then(async m => { await m.ensureProfile(user.uid, lang).catch(() => undefined); if (alive) stop = m.watchProfile(user.uid, setProfile) })
    return () => { alive = false; stop() }
    // el idioma solo se usa al crear el perfil
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid])

  const ensureUser = useCallback(async () => {
    // Antes de decidir que no hay sesión hay que esperar a que Firebase restaure la guardada; si no, un enlace
    // abierto en frío (p. ej. /unirse/CODIGO) reemplazaba la sesión de Google por una anónima nueva.
    await auth.authStateReady()
    if (auth.currentUser) return auth.currentUser
    pending.current ??= signInAnonymously(auth).then(c => c.user).finally(() => { pending.current = null })
    return pending.current
  }, [])

  const linkGoogle = useCallback(async (): Promise<LinkResult> => {
    const u = await ensureUser()
    try {
      await linkWithPopup(u, provider())
      await u.reload(); setUser(auth.currentUser)
      return { ok: true }
    } catch (e) {
      if (cancelled(e)) return { ok: false, cancelled: true }
      const cred = GoogleAuthProvider.credentialFromError(e as never)
      if ((e as { code?: string }).code === 'auth/credential-already-in-use' && cred) return { ok: false, conflict: cred }
      throw e
    }
  }, [ensureUser])

  const switchToGoogle = useCallback(async (cred: AuthCredential) => { await signInWithCredential(auth, cred) }, [])

  const signInGoogle = useCallback(async () => {
    try { await signInWithPopup(auth, provider()); return true } catch (e) { if (cancelled(e)) return false; throw e }
  }, [])

  const logout = useCallback(() => signOut(auth), [])

  const deleteEverything = useCallback(async () => {
    const u = auth.currentUser
    if (!u) return
    await (await db()).deleteAllMyData(u.uid, profile)
    try { await deleteUser(u) } catch { await signOut(auth) }
  }, [profile])

  const value = useMemo(() => ({ user, profile, ready, ensureUser, linkGoogle, switchToGoogle, signInGoogle, logout, deleteEverything }),
    [user, profile, ready, ensureUser, linkGoogle, switchToGoogle, signInGoogle, logout, deleteEverything])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// Solo con emuladores (pruebas locales): vincula una cuenta de Google ficticia sin ventana emergente.
// En producción `useEmulators` es falso y Vite elimina este bloque del paquete.
if (useEmulators) {
  ;(window as unknown as Record<string, unknown>).__nuqueTestLinkGoogle = async (email: string, mode: 'link' | 'signin' = 'link') => {
    const { linkWithCredential } = await import('firebase/auth')
    const cred = GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true, name: email.split('@')[0] }))
    if (mode === 'signin') await signInWithCredential(auth, cred)
    else await linkWithCredential(auth.currentUser ?? (await signInAnonymously(auth)).user, cred)
    location.reload()
  }
}

export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth fuera de AuthProvider')
  return c
}

/** Dispara la sesión anónima al entrar a una vista que guarda datos. */
export function useEnsureUser() {
  const a = useAuth()
  const [error, setError] = useState<Error | null>(null)
  useEffect(() => { if (a.ready && !a.user) a.ensureUser().catch(setError) }, [a.ready, a.user, a.ensureUser])
  return { ...a, error }
}
