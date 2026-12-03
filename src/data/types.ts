import type { Method } from '../runtime/execute'
import type { Lang } from '../blocks/messages'

/** Documentos de Firestore (ver docs/adr/0006). Las fechas son milisegundos (Date.now()). */
export interface UserDoc { alias: string; lang: Lang; groups: string[]; createdAt: number; updatedAt: number }

export interface Project { id: string; owner: string; name: string; description: string; createdAt: number; updatedAt: number }

export interface Service {
  id: string
  owner: string
  projectId: string
  name: string
  description: string
  method: Method
  /** Estado de Blockly serializado (JSON en texto). */
  workspace: string
  /** JavaScript de la versión en edición (modo `publish`). */
  code: string
  params: string[]
  /** Si está publicado: cuándo y con qué código (para saber si hay cambios sin publicar). */
  publishedAt?: number
  publishedCode?: string
  createdAt: number
  updatedAt: number
}

/** Versión publicada: lo único que ve quien abre el enlace público. */
export interface Published { owner: string; name: string; description: string; method: Method; code: string; params: string[]; publishedAt: number }

export interface ProgressEntry {
  status: 'started' | 'solved'
  attempts: number
  failed: number
  hints: number
  timeMs: number
  startedAt?: number
  solvedAt?: number
}
export interface Progress extends ProgressEntry { workspace?: string; updatedAt: number }

export interface Group { id: string; owner: string; ownerName: string; name: string; joinCode: string; challenges: string[]; createdAt: number; updatedAt: number }
export interface JoinCode { owner: string; gid: string; name: string; challenges: string[] }
export interface Member { id: string; alias: string; joinCode: string; joinedAt: number; progress: Record<string, ProgressEntry>; updatedAt: number }
