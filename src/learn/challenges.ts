/**
 * Ruta de retos (ver docs/adr/0008). Los primeros reproducen los ejercicios del proyecto de grado:
 * «Hola Mundo» (Figs. 31-32), la tarea de la prueba de usabilidad CP02 (parámetro `genero`), la tarea de la
 * entrevista (sumar longitudes de nombre y contraseña) y el escenario de pedidos de postres.
 * Cada reto: objetivo en lenguaje llano, concepto web que enseña, cajón reducido, pruebas automáticas,
 * tres pistas progresivas y una solución de referencia.
 */
import type { BodyType, Method, SimRequest } from '../runtime/execute'
import type { Lang } from '../blocks/messages'
import {
  arith, b, body, cmp, eq, getVar, ifElse, join, json, length, not, num, objNew, objSet, query, send, seq, setVar, status, text, workspace,
  type WorkspaceJson,
} from './build'

export type L10n = Record<Lang, string>
export type CategoryId = 'frequent' | 'web' | 'logic' | 'loops' | 'math' | 'text' | 'lists' | 'objects' | 'variables' | 'functions'

export interface Expectation {
  status?: number
  /** Cuerpo exacto (se comparan sin mayúsculas, tildes ni espacios sobrantes). */
  body?: string | L10n
  /** El cuerpo debe contener este texto (misma normalización). */
  includes?: string | L10n
  /** Campos que debe tener el JSON de la respuesta (comparación estricta de valores). */
  json?: Record<string, unknown>
  redirect?: string
  type?: BodyType
  /** Basta con que el servicio responda algo sin error. */
  responds?: true
}

export interface ChallengeTest { request: SimRequest; expect: Expectation }

export interface Challenge {
  id: string
  title: L10n
  /** Qué construir, en una o dos frases. */
  goal: L10n
  /** Concepto de servicios web que se aprende. */
  concept: L10n
  /** De dónde sale el ejercicio (tesis) cuando aplica. */
  source?: L10n
  method: Method
  categories: CategoryId[]
  tests: ChallengeTest[]
  hints: [L10n, L10n, L10n]
  solution?: (lang: Lang) => WorkspaceJson
  /** Minutos estimados, para que la persona sepa a qué se compromete. */
  minutes: number
}

const get = (q: Record<string, string> = {}): SimRequest => ({ method: 'GET', query: q })
const post = (bodyJson: Record<string, unknown>): SimRequest => ({ method: 'POST', query: {}, body: bodyJson })

export const CHALLENGES: Challenge[] = [
  {
    id: 'hola-mundo',
    minutes: 3,
    title: { es: 'Hola, mundo', en: 'Hello, world' },
    goal: { es: 'Haz un servicio que responda con un saludo que diga «Hola».', en: 'Build a service that responds with a greeting that says "Hello".' },
    concept: {
      es: 'Un servicio web recibe una petición y devuelve una respuesta. Lo mínimo que hace es responder.',
      en: 'A web service receives a request and returns a response. The least it does is respond.',
    },
    source: { es: 'Ejemplo «HolaMundo» de la tesis (Figs. 31-32).', en: '"HolaMundo" example from the thesis (Figs. 31-32).' },
    method: 'GET',
    categories: ['web', 'text'],
    tests: [{ request: get(), expect: { status: 200, includes: { es: 'hola', en: 'hello' } } }],
    hints: [
      { es: 'Busca en la categoría «Web» el bloque que envía la respuesta.', en: 'Look in the "Web" category for the block that sends the response.' },
      { es: 'Usa «responder con» y conéctale un bloque de texto de la categoría «Texto».', en: 'Use "respond with" and plug a text block from the "Text" category into it.' },
      { es: 'Escribe «Hola, mundo» en el bloque de texto y pulsa «Probar».', en: 'Type "Hello, world" in the text block and press "Run".' },
    ],
    solution: lang => workspace([send(text(lang === 'es' ? 'Hola, mundo' : 'Hello, world'))]),
  },
  {
    id: 'saludo',
    minutes: 5,
    title: { es: 'Saluda por nombre', en: 'Greet by name' },
    goal: {
      es: 'Lee el parámetro «nombre» de la URL y responde «Hola, » seguido del nombre. Con ?nombre=Ana debe responder «Hola, Ana».',
      en: 'Read the "nombre" URL parameter and respond "Hello, " followed by the name. With ?nombre=Ana it must respond "Hello, Ana".',
    },
    concept: {
      es: 'Los parámetros de la URL (lo que va después de «?») son la forma más simple de enviarle datos a un servicio.',
      en: 'URL parameters (what comes after "?") are the simplest way to send data to a service.',
    },
    method: 'GET',
    categories: ['web', 'text'],
    tests: [
      { request: get({ nombre: 'Ana' }), expect: { body: { es: 'Hola, Ana', en: 'Hello, Ana' } } },
      { request: get({ nombre: 'Luis' }), expect: { body: { es: 'Hola, Luis', en: 'Hello, Luis' } } },
    ],
    hints: [
      { es: 'El bloque «parámetro … de la URL» lee lo que llega después de «?».', en: 'The "URL parameter …" block reads what comes after "?".' },
      { es: 'Para unir dos textos usa «crear texto con» de la categoría «Texto».', en: 'To join two texts use "create text with" from the "Text" category.' },
      { es: 'Une el texto «Hola, » (con espacio) y el parámetro «nombre», y responde con eso.', en: 'Join the text "Hello, " (with a space) and the "nombre" parameter, and respond with that.' },
    ],
    solution: lang => workspace([send(join(text(lang === 'es' ? 'Hola, ' : 'Hello, '), query('nombre')))]),
  },
  {
    id: 'genero',
    minutes: 8,
    title: { es: 'Decide según un valor', en: 'Decide based on a value' },
    goal: {
      es: 'Lee el parámetro «genero» y responde «hombre» si es 0, «mujer» si es 1, «otro» si es 2 y «valor inválido» con cualquier otro valor.',
      en: 'Read the "genero" parameter and respond "man" if it is 0, "woman" if it is 1, "other" if it is 2, and "invalid value" for anything else.',
    },
    concept: {
      es: 'Un servicio decide qué responder según lo que recibe, y también debe responder cuando el dato no es válido.',
      en: 'A service decides what to respond based on what it receives, and must also respond when the data is not valid.',
    },
    source: {
      es: 'Es la tarea de la prueba de usabilidad CP02 de la tesis: 5 participantes la resolvieron en 17 minutos de media.',
      en: 'This is the CP02 usability test task from the thesis: 5 participants solved it in 17 minutes on average.',
    },
    method: 'GET',
    categories: ['web', 'logic', 'text'],
    tests: [
      { request: get({ genero: '0' }), expect: { body: { es: 'hombre', en: 'man' } } },
      { request: get({ genero: '1' }), expect: { body: { es: 'mujer', en: 'woman' } } },
      { request: get({ genero: '2' }), expect: { body: { es: 'otro', en: 'other' } } },
      { request: get({ genero: '7' }), expect: { body: { es: 'valor inválido', en: 'invalid value' } } },
      { request: get(), expect: { body: { es: 'valor inválido', en: 'invalid value' } } },
    ],
    hints: [
      { es: 'Necesitas el bloque «si … hacer … sino» de «Lógica»: ya viene con la rama «sino» a la vista.', en: 'You need the "if … do … else" block from "Logic": it comes with the "else" branch visible.' },
      { es: 'Pulsa el engranaje del bloque «si» para agregar ramas «sino si». Compara el parámetro con «=» y un texto «0».', en: 'Press the gear on the "if" block to add "else if" branches. Compare the parameter with "=" and a text "0".' },
      { es: 'Tres ramas «si / sino si» (0, 1 y 2), cada una con su «responder con», y la rama «sino» responde «valor inválido».', en: 'Three "if / else if" branches (0, 1 and 2), each with its own "respond with", and the "else" branch responds "invalid value".' },
    ],
    solution: lang => {
      const w = lang === 'es' ? ['hombre', 'mujer', 'otro', 'valor inválido'] : ['man', 'woman', 'other', 'invalid value']
      return workspace([ifElse(
        [[eq(query('genero'), text('0')), send(text(w[0]))], [eq(query('genero'), text('1')), send(text(w[1]))], [eq(query('genero'), text('2')), send(text(w[2]))]],
        send(text(w[3])),
      )])
    },
  },
  {
    id: 'codigo',
    minutes: 8,
    title: { es: 'Datos que no van en la URL', en: 'Data that does not go in the URL' },
    goal: {
      es: 'Este servicio recibe un POST con «nombre» y «contrasena» en el cuerpo. Responde «código en el sistema » seguido de la suma de las longitudes de ambos. Con «Ana» y «secreto1» responde «código en el sistema 11».',
      en: 'This service receives a POST with "nombre" and "contrasena" in the body. Respond "system code " followed by the sum of both lengths. With "Ana" and "secreto1" it responds "system code 11".',
    },
    concept: {
      es: 'Las contraseñas nunca van en la URL: quedan en el historial y en los registros. Se envían en el cuerpo de una petición POST.',
      en: 'Passwords never go in the URL: they end up in history and logs. They are sent in the body of a POST request.',
    },
    source: {
      es: 'Adaptado de la tarea cronometrada de las entrevistas de la tesis, que pedía sumar las longitudes de nombre y contraseña.',
      en: 'Adapted from the timed task in the thesis interviews, which asked to add up the lengths of name and password.',
    },
    method: 'POST',
    categories: ['web', 'text', 'math'],
    tests: [
      { request: post({ nombre: 'Ana', contrasena: 'secreto1' }), expect: { body: { es: 'código en el sistema 11', en: 'system code 11' } } },
      { request: post({ nombre: 'Jorge', contrasena: 'abc' }), expect: { body: { es: 'código en el sistema 8', en: 'system code 8' } } },
    ],
    hints: [
      { es: 'Usa «campo … del cuerpo» (no «parámetro de la URL») para leer «nombre» y «contrasena».', en: 'Use "body field …" (not "URL parameter") to read "nombre" and "contrasena".' },
      { es: '«longitud de» (Texto) da cuántas letras tiene un texto; súmalas con el bloque «+» de «Matemáticas».', en: '"length of" (Text) gives how many letters a text has; add them with the "+" block from "Math".' },
      { es: 'Responde con «crear texto con»: el texto «código en el sistema » y la suma de las dos longitudes.', en: 'Respond with "create text with": the text "system code " and the sum of both lengths.' },
    ],
    solution: lang => workspace([send(join(text(lang === 'es' ? 'código en el sistema ' : 'system code '), arith('ADD', length(body('nombre')), length(body('contrasena')))))]),
  },
  {
    id: 'postres',
    minutes: 10,
    title: { es: 'Pedido de postres', en: 'Dessert order' },
    goal: {
      es: 'Una repostera recibe pedidos por la web. Cada porción cuesta 8000. Recibe un POST con «cantidad» y responde un JSON con la cantidad y el total: con 3 porciones, {"cantidad": 3, "total": 24000}.',
      en: 'A baker takes orders on the web. Each slice costs 8000. Receive a POST with "cantidad" and respond with JSON holding the amount and the total: for 3 slices, {"cantidad": 3, "total": 24000}.',
    },
    concept: {
      es: 'Las aplicaciones se hablan en JSON: objetos con campos y valores. Un servicio arma un objeto y lo devuelve.',
      en: 'Applications talk to each other in JSON: objects with fields and values. A service builds an object and returns it.',
    },
    source: {
      es: 'Escenario de las entrevistas de la tesis: una persona que vende postres para eventos y quiere recibir pedidos por la web.',
      en: 'Scenario from the thesis interviews: someone who sells desserts for events and wants to take orders on the web.',
    },
    method: 'POST',
    categories: ['web', 'objects', 'variables', 'math', 'text'],
    tests: [
      { request: post({ cantidad: 3 }), expect: { type: 'json', json: { cantidad: 3, total: 24000 } } },
      { request: post({ cantidad: 1 }), expect: { type: 'json', json: { cantidad: 1, total: 8000 } } },
    ],
    hints: [
      { es: 'Crea una variable «pedido» y guárdale un «objeto vacío» (categoría «Objetos»).', en: 'Create a "pedido" variable and store an "empty object" in it ("Objects" category).' },
      { es: 'Con «en pedido poner … = …» agrega el campo «cantidad» (del cuerpo) y el campo «total».', en: 'With "in pedido set … = …" add the "cantidad" field (from the body) and the "total" field.' },
      { es: 'El total es la cantidad × 8000. Al final, «responder JSON» con la variable «pedido».', en: 'The total is the amount × 8000. At the end, "respond JSON" with the "pedido" variable.' },
    ],
    solution: () => workspace([seq(
      setVar('pedido', objNew()),
      objSet('pedido', 'cantidad', body('cantidad')),
      objSet('pedido', 'total', arith('MULTIPLY', body('cantidad'), num(8000))),
      json(getVar('pedido')),
    )], ['pedido']),
  },
  {
    id: 'validar',
    minutes: 10,
    title: { es: 'Rechaza pedidos inválidos', en: 'Reject invalid orders' },
    goal: {
      es: 'Mejora el pedido: si «cantidad» no llega o no es mayor que 0, responde con código 400. Si es válida, responde con código 201 y un JSON con el total.',
      en: 'Improve the order: if "cantidad" is missing or not greater than 0, respond with status 400. If it is valid, respond with status 201 and JSON with the total.',
    },
    concept: {
      es: 'Los códigos de estado dicen cómo salió la petición: 201 «creado», 400 «la petición está mal». Otras aplicaciones los leen antes que el cuerpo.',
      en: 'Status codes say how the request went: 201 "created", 400 "the request is wrong". Other applications read them before the body.',
    },
    method: 'POST',
    categories: ['web', 'logic', 'objects', 'variables', 'math', 'text'],
    tests: [
      { request: post({ cantidad: 2 }), expect: { status: 201, json: { total: 16000 } } },
      { request: post({}), expect: { status: 400 } },
      { request: post({ cantidad: 0 }), expect: { status: 400 } },
      { request: post({ cantidad: -4 }), expect: { status: 400 } },
    ],
    hints: [
      { es: 'Empieza con «si … sino». La condición es que la cantidad NO sea mayor que 0 (bloque «no» de «Lógica»).', en: 'Start with "if … else". The condition is that the amount is NOT greater than 0 ("not" block from "Logic").' },
      { es: 'En la rama del error: «código de estado 400» y luego «responder con» un mensaje. El código va antes de responder.', en: 'In the error branch: "status code 400" and then "respond with" a message. The status goes before responding.' },
      { es: 'En la rama «sino» arma el objeto como en el reto anterior, pon «código de estado 201» y «responder JSON».', en: 'In the "else" branch build the object as in the previous challenge, set "status code 201" and "respond JSON".' },
    ],
    solution: lang => workspace([ifElse(
      [[not(cmp('GT', body('cantidad'), num(0))), seq(status(400), send(text(lang === 'es' ? 'La cantidad debe ser mayor que 0' : 'The amount must be greater than 0')))]],
      seq(setVar('pedido', objNew()), objSet('pedido', 'total', arith('MULTIPLY', body('cantidad'), num(8000))), status(201), json(getVar('pedido'))),
    )], ['pedido']),
  },
  {
    id: 'redirigir',
    minutes: 6,
    title: { es: 'Envía a otra dirección', en: 'Send to another address' },
    goal: {
      es: 'Si el parámetro «sitio» es «mdn», redirige a https://developer.mozilla.org/. Con cualquier otro valor responde con código 404 y el texto «Sitio desconocido».',
      en: 'If the "sitio" parameter is "mdn", redirect to https://developer.mozilla.org/. For any other value respond with status 404 and the text "Unknown site".',
    },
    concept: {
      es: 'Una redirección (302) le dice al navegador «lo que buscas está en otra dirección». El 404 dice «aquí no hay nada con ese nombre».',
      en: 'A redirect (302) tells the browser "what you are looking for is at another address". A 404 says "there is nothing here with that name".',
    },
    method: 'GET',
    categories: ['web', 'logic', 'text'],
    tests: [
      { request: get({ sitio: 'mdn' }), expect: { status: 302, redirect: 'https://developer.mozilla.org/' } },
      { request: get({ sitio: 'otro' }), expect: { status: 404, body: { es: 'Sitio desconocido', en: 'Unknown site' } } },
    ],
    hints: [
      { es: 'Usa «si … sino» comparando el parámetro «sitio» con el texto «mdn».', en: 'Use "if … else" comparing the "sitio" parameter with the text "mdn".' },
      { es: 'En la primera rama usa «redirigir a» con la dirección completa, incluido «https://».', en: 'In the first branch use "redirect to" with the full address, including "https://".' },
      { es: 'En la rama «sino»: «código de estado 404» y después «responder con» el texto.', en: 'In the "else" branch: "status code 404" and then "respond with" the text.' },
    ],
    solution: lang => workspace([ifElse(
      [[eq(query('sitio'), text('mdn')), b('nq_redirect', undefined, { URL: text('https://developer.mozilla.org/') })]],
      seq(status(404), send(text(lang === 'es' ? 'Sitio desconocido' : 'Unknown site'))),
    )]),
  },
  {
    id: 'libre',
    minutes: 15,
    title: { es: 'Tu propio servicio', en: 'Your own service' },
    goal: {
      es: 'Diseña un servicio para un problema tuyo: un catálogo, una calculadora, una encuesta. Se da por resuelto cuando responde sin errores.',
      en: 'Design a service for a problem of your own: a catalog, a calculator, a survey. It counts as solved when it responds without errors.',
    },
    concept: {
      es: 'Entrada, proceso y salida: así describe la tesis cada servicio. Piensa primero qué recibe y qué devuelve.',
      en: 'Input, process and output: that is how the thesis describes every service. Think first about what it receives and what it returns.',
    },
    method: 'GET',
    categories: ['frequent', 'web', 'logic', 'loops', 'math', 'text', 'lists', 'objects', 'variables', 'functions'],
    tests: [{ request: get(), expect: { responds: true } }],
    hints: [
      { es: 'Escribe en una frase qué recibe tu servicio y qué responde.', en: 'Write in one sentence what your service receives and what it responds.' },
      { es: 'Empieza por la respuesta fija y después reemplaza partes por parámetros.', en: 'Start with a fixed response and then replace parts with parameters.' },
      { es: 'Agrega una validación: ¿qué pasa si falta el dato?', en: 'Add a validation: what happens if the data is missing?' },
    ],
  },
]

export const challengeById = (id: string) => CHALLENGES.find(c => c.id === id)
