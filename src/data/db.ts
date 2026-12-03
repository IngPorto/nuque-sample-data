/**
 * Acceso a Firestore. Cada función hace lo mínimo de lecturas y escrituras para cuidar la cuota gratuita
 * (ver docs/adr/0005): listeners solo en la vista activa, consultas por dueño, sin listar colecciones enteras.
 */
import {
  arrayRemove, arrayUnion, collection, runTransaction, deleteDoc, deleteField, doc, getDoc, getDocs, onSnapshot, query, setDoc, updateDoc, where, writeBatch,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '../firebase/firestore'
import type { Method } from '../runtime/execute'
import type { Group, JoinCode, Member, Progress, ProgressEntry, Project, Published, Service, UserDoc } from './types'

const now = () => Date.now()
const byUpdated = <T extends { updatedAt: number }>(a: T, b: T) => b.updatedAt - a.updatedAt
const withId = <T,>(id: string, data: unknown) => ({ id, ...(data as object) }) as T
export const newId = (prefix = '') => prefix + crypto.randomUUID().replace(/-/g, '').slice(0, 20)

// ───────── perfil ─────────
export const userRef = (uid: string) => doc(db, 'users', uid)

export async function ensureProfile(uid: string, lang: UserDoc['lang']): Promise<void> {
  const snap = await getDoc(userRef(uid))
  if (!snap.exists()) await setDoc(userRef(uid), { alias: '', lang, groups: [], createdAt: now(), updatedAt: now() } satisfies UserDoc)
}
export const watchProfile = (uid: string, cb: (u: UserDoc | null) => void): Unsubscribe =>
  onSnapshot(userRef(uid), s => cb(s.exists() ? (s.data() as UserDoc) : null), () => cb(null))
export const updateProfile = (uid: string, patch: Partial<Pick<UserDoc, 'alias' | 'lang'>>) => updateDoc(userRef(uid), { ...patch, updatedAt: now() })

// ───────── proyectos ─────────
export function watchProjects(uid: string, cb: (p: Project[]) => void, onError?: (e: Error) => void): Unsubscribe {
  return onSnapshot(query(collection(db, 'projects'), where('owner', '==', uid)),
    s => cb(s.docs.map(d => withId<Project>(d.id, d.data())).sort(byUpdated)), onError)
}
export async function createProject(uid: string, name: string, description: string): Promise<string> {
  const id = newId('p')
  await setDoc(doc(db, 'projects', id), { owner: uid, name, description, createdAt: now(), updatedAt: now() })
  return id
}
export const updateProject = (id: string, patch: Partial<Pick<Project, 'name' | 'description'>>) => updateDoc(doc(db, 'projects', id), { ...patch, updatedAt: now() })

export async function deleteProject(uid: string, id: string) {
  const services = await getDocs(query(collection(db, 'services'), where('owner', '==', uid), where('projectId', '==', id)))
  const batch = writeBatch(db)
  for (const s of services.docs) {
    batch.delete(s.ref)
    if ((s.data() as Service).publishedAt) batch.delete(doc(db, 'published', s.id))
  }
  batch.delete(doc(db, 'projects', id))
  await batch.commit()
}

// ───────── servicios ─────────
export function watchServices(uid: string, projectId: string, cb: (s: Service[]) => void, onError?: (e: Error) => void): Unsubscribe {
  return onSnapshot(query(collection(db, 'services'), where('owner', '==', uid), where('projectId', '==', projectId)),
    s => cb(s.docs.map(d => withId<Service>(d.id, d.data())).sort(byUpdated)), onError)
}
export const watchService = (id: string, cb: (s: Service | null) => void, onError?: (e: Error) => void): Unsubscribe =>
  onSnapshot(doc(db, 'services', id), s => cb(s.exists() ? withId<Service>(s.id, s.data()) : null), onError)

export async function createService(uid: string, projectId: string, init: { name: string; description: string; method: Method; workspace?: string; code?: string; params?: string[] }): Promise<string> {
  const id = newId('s')
  await setDoc(doc(db, 'services', id), {
    owner: uid, projectId, name: init.name, description: init.description, method: init.method,
    workspace: init.workspace ?? '', code: init.code ?? '', params: init.params ?? [], createdAt: now(), updatedAt: now(),
  })
  await updateProject(projectId, {})
  return id
}
export const saveWorkspace = (id: string, data: { workspace: string; code: string; params: string[] }) =>
  updateDoc(doc(db, 'services', id), { ...data, updatedAt: now() })
export const updateService = (id: string, patch: Partial<Pick<Service, 'name' | 'description' | 'method' | 'projectId'>>) =>
  updateDoc(doc(db, 'services', id), { ...patch, updatedAt: now() })

export async function duplicateService(uid: string, s: Service, copyLabel: string): Promise<string> {
  return createService(uid, s.projectId, { name: `${s.name} (${copyLabel})`.slice(0, 80), description: s.description, method: s.method, workspace: s.workspace, code: s.code, params: s.params })
}

export async function deleteService(s: Service) {
  const batch = writeBatch(db)
  if (s.publishedAt) batch.delete(doc(db, 'published', s.id))
  batch.delete(doc(db, 'services', s.id))
  await batch.commit()
}

/** Publica la versión actual: copia el código a published/{id} (lectura pública) y marca el servicio. */
export async function publishService(s: Service, code: string, params: string[]) {
  const at = now()
  // Primero el documento público (la regla comprueba que el servicio sea de quien publica), luego la marca.
  await setDoc(doc(db, 'published', s.id), { owner: s.owner, name: s.name, description: s.description, method: s.method, code, params, publishedAt: at } satisfies Published)
  await updateDoc(doc(db, 'services', s.id), { publishedAt: at, publishedCode: code, updatedAt: at })
}
export async function unpublishService(s: Service) {
  await deleteDoc(doc(db, 'published', s.id))
  await updateDoc(doc(db, 'services', s.id), { publishedAt: deleteField(), publishedCode: deleteField(), updatedAt: now() })
}
/** Versión publicada en vivo: si el autor la retira o la actualiza, la página lo refleja sin recargar. */
export const watchPublished = (id: string, cb: (p: Published | null) => void): Unsubscribe =>
  onSnapshot(doc(db, 'published', id), s => cb(s.exists() ? (s.data() as Published) : null), () => cb(null))

export async function getPublished(id: string): Promise<Published | null> {
  const s = await getDoc(doc(db, 'published', id))
  return s.exists() ? (s.data() as Published) : null
}

// ───────── progreso ─────────
const progressCol = (uid: string) => collection(db, 'users', uid, 'progress')
/**
 * Progreso de los retos. Solo entrega datos confirmados por el servidor (no una caché vacía) y los errores van
 * aparte: tratar un error como «sin progreso» haría que abrir un reto sobrescribiera uno ya resuelto.
 */
export const watchProgress = (uid: string, cb: (p: Record<string, Progress>) => void, onError?: (e: Error) => void): Unsubscribe =>
  onSnapshot(progressCol(uid), { includeMetadataChanges: true }, s => {
    if (s.metadata.fromCache) return
    cb(Object.fromEntries(s.docs.map(d => [d.id, d.data() as Progress])))
  }, e => onError?.(e))

const entryOf = (p: Progress): ProgressEntry => {
  const e: ProgressEntry = { status: p.status, attempts: p.attempts, failed: p.failed, hints: p.hints, timeMs: p.timeMs }
  if (p.solvedAt) e.solvedAt = p.solvedAt
  return e
}

/** Guarda el progreso de un reto y lo refleja en los grupos a los que pertenece la persona (lo ve su docente). */
/**
 * Fusiona con el documento del servidor en una transacción: los contadores nunca bajan y un reto resuelto
 * sigue resuelto (con su tiempo y fecha originales), aunque otra pestaña o una vista vieja guarde después.
 * Sin conexión la transacción falla y no queda ninguna escritura en cola.
 */
export function mergeProgress(server: Progress | undefined, p: Omit<Progress, 'updatedAt'>): Progress {
  const merged: Progress = { ...p, updatedAt: now() }
  if (!server) return merged
  merged.attempts = Math.max(server.attempts ?? 0, p.attempts)
  merged.failed = Math.max(server.failed ?? 0, p.failed)
  merged.hints = Math.max(server.hints ?? 0, p.hints)
  if (server.startedAt) merged.startedAt = Math.min(server.startedAt, p.startedAt ?? server.startedAt)
  if (server.status === 'solved') {
    merged.status = 'solved'
    merged.timeMs = server.timeMs
    if (server.solvedAt) merged.solvedAt = server.solvedAt
  } else if (p.status !== 'solved') merged.timeMs = Math.max(server.timeMs ?? 0, p.timeMs)
  return merged
}

export async function saveProgress(uid: string, challengeId: string, p: Omit<Progress, 'updatedAt'>, groups: string[]) {
  const ref = doc(progressCol(uid), challengeId)
  const data = await runTransaction(db, async tx => {
    const snap = await tx.get(ref)
    const merged = mergeProgress(snap.exists() ? (snap.data() as Progress) : undefined, p)
    tx.set(ref, merged)
    return merged
  })
  await Promise.all(groups.map(gid =>
    updateDoc(doc(db, 'groups', gid, 'members', uid), { [`progress.${challengeId}`]: entryOf(data), updatedAt: now() }).catch(() => undefined),
  ))
}

// ───────── grupos ─────────
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // sin 0/O ni 1/I/L: se dictan en voz alta en clase
const makeCode = () => Array.from(crypto.getRandomValues(new Uint32Array(6)), n => CODE_CHARS[n % CODE_CHARS.length]).join('')

export async function createGroup(uid: string, ownerName: string, name: string, challenges: string[]): Promise<string> {
  let code = makeCode()
  for (let i = 0; i < 5 && (await getDoc(doc(db, 'joinCodes', code))).exists(); i++) code = makeCode()
  const gid = newId('g')
  await setDoc(doc(db, 'groups', gid), { owner: uid, ownerName, name, joinCode: code, challenges, createdAt: now(), updatedAt: now() })
  await setDoc(doc(db, 'joinCodes', code), { owner: uid, gid, name, challenges } satisfies JoinCode)
  return gid
}
export function watchMyGroups(uid: string, cb: (g: Group[]) => void, onError?: (e: Error) => void): Unsubscribe {
  return onSnapshot(query(collection(db, 'groups'), where('owner', '==', uid)), s => cb(s.docs.map(d => withId<Group>(d.id, d.data())).sort(byUpdated)), onError)
}
export const watchGroup = (gid: string, cb: (g: Group | null) => void, onError?: (e: Error) => void): Unsubscribe =>
  onSnapshot(doc(db, 'groups', gid), s => cb(s.exists() ? withId<Group>(s.id, s.data()) : null), onError)
export const watchMembers = (gid: string, cb: (m: Member[]) => void, onError?: (e: Error) => void): Unsubscribe =>
  onSnapshot(collection(db, 'groups', gid, 'members'), s => cb(s.docs.map(d => withId<Member>(d.id, d.data())).sort((a, b) => a.alias.localeCompare(b.alias))), onError)

export async function updateGroup(g: Group, patch: { name: string; challenges: string[] }) {
  await updateDoc(doc(db, 'groups', g.id), { ...patch, updatedAt: now() })
  await updateDoc(doc(db, 'joinCodes', g.joinCode), patch)
}
export async function deleteGroup(g: Group) {
  const members = await getDocs(collection(db, 'groups', g.id, 'members'))
  const batch = writeBatch(db)
  members.docs.forEach(m => batch.delete(m.ref))
  batch.delete(doc(db, 'joinCodes', g.joinCode))
  batch.delete(doc(db, 'groups', g.id))
  await batch.commit()
}
export const removeMember = (gid: string, uid: string) => deleteDoc(doc(db, 'groups', gid, 'members', uid))

export async function lookupJoinCode(code: string): Promise<JoinCode | null> {
  const s = await getDoc(doc(db, 'joinCodes', code.toUpperCase()))
  return s.exists() ? (s.data() as JoinCode) : null
}
export async function joinGroup(uid: string, code: string, gid: string, alias: string, progress: Record<string, Progress>) {
  const entries = Object.fromEntries(Object.entries(progress).map(([k, v]) => [k, entryOf(v)]))
  await setDoc(doc(db, 'groups', gid, 'members', uid), { alias, joinCode: code.toUpperCase(), joinedAt: now(), progress: entries, updatedAt: now() })
  await updateDoc(userRef(uid), { groups: arrayUnion(gid), alias, updatedAt: now() })
}
export async function leaveGroup(uid: string, gid: string) {
  await deleteDoc(doc(db, 'groups', gid, 'members', uid)).catch(() => undefined)
  await updateDoc(userRef(uid), { groups: arrayRemove(gid), updatedAt: now() })
}
/** Nombre y retos de un grupo del que se es miembro. */
export async function getGroup(gid: string): Promise<Group | null> {
  const s = await getDoc(doc(db, 'groups', gid)).catch(() => null)
  return s?.exists() ? withId<Group>(s.id, s.data()) : null
}

// ───────── borrar mis datos ─────────
export async function deleteAllMyData(uid: string, profile: UserDoc | null) {
  for (const gid of profile?.groups ?? []) await deleteDoc(doc(db, 'groups', gid, 'members', uid)).catch(() => undefined)
  const owned = await getDocs(query(collection(db, 'groups'), where('owner', '==', uid)))
  for (const g of owned.docs) await deleteGroup(withId<Group>(g.id, g.data()))
  const projects = await getDocs(query(collection(db, 'projects'), where('owner', '==', uid)))
  for (const p of projects.docs) await deleteProject(uid, p.id)
  const progress = await getDocs(progressCol(uid))
  const batch = writeBatch(db)
  progress.docs.forEach(d => batch.delete(d.ref))
  batch.delete(userRef(uid))
  await batch.commit()
}

export async function getProject(id: string): Promise<Project | null> {
  const s = await getDoc(doc(db, 'projects', id)).catch(() => null)
  return s?.exists() ? withId<Project>(s.id, s.data()) : null
}
