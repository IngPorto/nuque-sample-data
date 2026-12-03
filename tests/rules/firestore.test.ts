/**
 * Pruebas de firestore.rules contra el emulador (npm run test:rules). Cubren las garantías de docs/adr/0006.
 */
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc, updateDoc, collection, getDocs, query, where, deleteDoc } from 'firebase/firestore'

let env: RulesTestEnvironment
const now = Date.now()

const google = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'google.com' } } as never).firestore()
const anon = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } } as never).firestore()
const nobody = () => env.unauthenticatedContext().firestore()

const project = (owner: string) => ({ owner, name: 'Tienda', description: '', createdAt: now, updatedAt: now })
const service = (owner: string, projectId: string) => ({ owner, projectId, name: 'Menú', description: '', method: 'GET', workspace: '', code: '', params: [], createdAt: now, updatedAt: now })
const published = (owner: string) => ({ owner, name: 'Menú', description: '', method: 'GET', code: "res.send('hola');", params: [], publishedAt: now })

beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-nuque', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 } })
})
afterAll(async () => { await env?.cleanup() })
beforeEach(async () => { await env.clearFirestore() })

describe('proyectos y servicios', () => {
  it('cada quien crea y lee lo suyo', async () => {
    const ana = anon('ana')
    await assertSucceeds(setDoc(doc(ana, 'projects/p1'), project('ana')))
    await assertSucceeds(getDoc(doc(ana, 'projects/p1')))
    await assertSucceeds(setDoc(doc(ana, 'services/s1'), service('ana', 'p1')))
    await assertSucceeds(getDocs(query(collection(ana, 'services'), where('owner', '==', 'ana'), where('projectId', '==', 'p1'))))
  })
  it('nadie lee ni lista lo ajeno', async () => {
    await assertSucceeds(setDoc(doc(anon('ana'), 'projects/p1'), project('ana')))
    const luis = anon('luis')
    await assertFails(getDoc(doc(luis, 'projects/p1')))
    await assertFails(getDocs(collection(luis, 'projects')))
    await assertFails(getDocs(query(collection(luis, 'projects'), where('owner', '==', 'ana'))))
  })
  it('no se puede crear a nombre de otro ni cambiar el dueño', async () => {
    await assertFails(setDoc(doc(anon('luis'), 'projects/p2'), project('ana')))
    await assertSucceeds(setDoc(doc(anon('ana'), 'projects/p1'), project('ana')))
    await assertFails(updateDoc(doc(anon('ana'), 'projects/p1'), { owner: 'luis' }))
  })
  it('un servicio solo puede ir en un proyecto propio', async () => {
    await assertSucceeds(setDoc(doc(anon('ana'), 'projects/p1'), project('ana')))
    await assertFails(setDoc(doc(anon('luis'), 'services/s9'), service('luis', 'p1')))
  })
  it('rechaza campos desconocidos y tamaños fuera de límite', async () => {
    await assertFails(setDoc(doc(anon('ana'), 'projects/p1'), { ...project('ana'), admin: true }))
    await assertFails(setDoc(doc(anon('ana'), 'projects/p1'), { ...project('ana'), name: 'x'.repeat(81) }))
  })
})

describe('publicados', () => {
  beforeEach(async () => {
    const ana = anon('ana')
    await setDoc(doc(ana, 'projects/p1'), project('ana'))
    await setDoc(doc(ana, 'services/s1'), service('ana', 'p1'))
  })
  it('el dueño publica y cualquiera lo lee por id, incluso sin sesión', async () => {
    await assertSucceeds(setDoc(doc(anon('ana'), 'published/s1'), published('ana')))
    await assertSucceeds(getDoc(doc(nobody(), 'published/s1')))
  })
  it('no se pueden listar ni publicar servicios ajenos', async () => {
    await assertFails(getDocs(collection(nobody(), 'published')))
    await assertFails(setDoc(doc(anon('luis'), 'published/s1'), published('luis')))
  })
})

describe('grupos docentes', () => {
  const group = (owner: string) => ({ owner, ownerName: 'Profe', name: 'Grupo 2', joinCode: 'ABC234', challenges: ['genero'], createdAt: now, updatedAt: now })
  const member = (code = 'ABC234') => ({ alias: 'Ana', joinCode: code, joinedAt: now, progress: {}, updatedAt: now })

  it('una sesión anónima no puede crear grupos', async () => {
    await assertFails(setDoc(doc(anon('ana'), 'groups/g1'), group('ana')))
  })
  it('con Google se crea el grupo y su código', async () => {
    const profe = google('profe')
    await assertSucceeds(setDoc(doc(profe, 'groups/g1'), group('profe')))
    await assertSucceeds(setDoc(doc(profe, 'joinCodes/ABC234'), { owner: 'profe', gid: 'g1', name: 'Grupo 2', challenges: ['genero'] }))
  })

  describe('con un grupo creado', () => {
    beforeEach(async () => {
      const profe = google('profe')
      await setDoc(doc(profe, 'groups/g1'), group('profe'))
      await setDoc(doc(profe, 'joinCodes/ABC234'), { owner: 'profe', gid: 'g1', name: 'Grupo 2', challenges: ['genero'] })
    })
    it('quien conoce el código se une; los códigos no se listan', async () => {
      const ana = anon('ana')
      await assertSucceeds(getDoc(doc(ana, 'joinCodes/ABC234')))
      await assertFails(getDocs(collection(ana, 'joinCodes')))
      await assertSucceeds(setDoc(doc(ana, 'groups/g1/members/ana'), member()))
      await assertSucceeds(getDoc(doc(ana, 'groups/g1')))
    })
    it('no se puede unir con un código falso ni escribir por otro', async () => {
      await assertFails(setDoc(doc(anon('ana'), 'groups/g1/members/ana'), member('ZZZ999')))
      await assertFails(setDoc(doc(anon('ana'), 'groups/g1/members/luis'), member()))
    })
    it('quien no es miembro no ve el grupo', async () => {
      await assertFails(getDoc(doc(anon('luis'), 'groups/g1')))
    })
    it('el docente ve a los miembros; un estudiante no ve a los demás', async () => {
      await setDoc(doc(anon('ana'), 'groups/g1/members/ana'), member())
      await setDoc(doc(anon('luis'), 'groups/g1/members/luis'), { ...member(), alias: 'Luis' })
      await assertSucceeds(getDocs(collection(google('profe'), 'groups/g1/members')))
      await assertFails(getDocs(collection(anon('ana'), 'groups/g1/members')))
      await assertFails(getDoc(doc(anon('ana'), 'groups/g1/members/luis')))
    })
    it('otro docente no ve el grupo ni sus miembros', async () => {
      await assertFails(getDoc(doc(google('otra'), 'groups/g1')))
      await assertFails(getDocs(collection(google('otra'), 'groups/g1/members')))
    })
    it('el estudiante actualiza su progreso y puede salir; el docente puede retirarlo', async () => {
      const ana = anon('ana')
      await setDoc(doc(ana, 'groups/g1/members/ana'), member())
      await assertSucceeds(updateDoc(doc(ana, 'groups/g1/members/ana'), { 'progress.genero': { status: 'solved', attempts: 2, failed: 1, hints: 0, timeMs: 60000 }, updatedAt: now }))
      await assertFails(updateDoc(doc(ana, 'groups/g1/members/ana'), { joinCode: 'XYZ234' }))
      await assertSucceeds(deleteDoc(doc(google('profe'), 'groups/g1/members/ana')))
    })
  })
})

describe('perfil y progreso', () => {
  it('cada quien escribe su perfil y su progreso', async () => {
    const ana = anon('ana')
    await assertSucceeds(setDoc(doc(ana, 'users/ana'), { alias: '', lang: 'es', groups: [], createdAt: now, updatedAt: now }))
    await assertSucceeds(setDoc(doc(ana, 'users/ana/progress/genero'), { status: 'started', attempts: 0, failed: 0, hints: 0, timeMs: 0, startedAt: now, updatedAt: now }))
    await assertFails(getDoc(doc(anon('luis'), 'users/ana')))
    await assertFails(getDoc(doc(anon('luis'), 'users/ana/progress/genero')))
    await assertFails(setDoc(doc(anon('luis'), 'users/ana/progress/genero'), { status: 'solved', attempts: 0, failed: 0, hints: 0, timeMs: 0, updatedAt: now }))
  })
})

describe('progreso resuelto', () => {
  it('no se puede bajar de «resuelto» a «en curso»', async () => {
    const ana = anon('ana')
    const base = { attempts: 1, failed: 0, hints: 0, timeMs: 1000, updatedAt: now }
    await assertSucceeds(setDoc(doc(ana, 'users/ana/progress/genero'), { ...base, status: 'solved', solvedAt: now }))
    await assertFails(setDoc(doc(ana, 'users/ana/progress/genero'), { ...base, status: 'started' }))
    await assertSucceeds(setDoc(doc(ana, 'users/ana/progress/genero'), { ...base, attempts: 2, status: 'solved' }))
  })
})
