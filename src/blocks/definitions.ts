/**
 * Lenguaje de bloques de Nuque (ver docs/adr/0007). Parte de los bloques del prototipo de 2019 con dos
 * correcciones (la IP generaba `req.ip;` dentro de una expresión y leer un campo de objeto era una
 * instrucción con notación de punto inválida) y agrega lo que pedían los retos: cuerpo POST, cabeceras,
 * responder JSON, validar campos y convertir a número.
 */
import * as Blockly from 'blockly/core'
import 'blockly/blocks'
import { javascriptGenerator, Order } from 'blockly/javascript'
import * as BlocklyEs from 'blockly/msg/es'
import * as BlocklyEn from 'blockly/msg/en'
import { BLOCK_MSG, type Lang } from './messages'
import { BLOCKLY_A11Y_ES } from './a11y-es'

export { Blockly, javascriptGenerator }

// ───────── idioma ─────────
export function setBlocklyLocale(lang: Lang) {
  Blockly.setLocale((lang === 'es' ? BlocklyEs : BlocklyEn) as unknown as Record<string, string>)
  if (lang === 'es') Object.assign(Blockly.Msg, BLOCKLY_A11Y_ES)
  Object.assign(Blockly.Msg, BLOCK_MSG[lang])
}

// ───────── definiciones ─────────
const web = 'web_blocks', obj = 'object_blocks', dbg = 'debug_blocks'
const statement = { previousStatement: null, nextStatement: null }

Blockly.common.defineBlocksWithJsonArray([
  { type: 'nq_query', message0: '%{BKY_NQ_QUERY}', args0: [{ type: 'field_input', name: 'NAME', text: 'nombre', spellcheck: false }], output: 'String', style: web, tooltip: '%{BKY_NQ_QUERY_TIP}' },
  { type: 'nq_body', message0: '%{BKY_NQ_BODY}', args0: [{ type: 'field_input', name: 'NAME', text: 'campo', spellcheck: false }], output: null, style: web, tooltip: '%{BKY_NQ_BODY_TIP}' },
  { type: 'nq_header', message0: '%{BKY_NQ_HEADER}', args0: [{ type: 'field_input', name: 'NAME', text: 'accept-language', spellcheck: false }], output: 'String', style: web, tooltip: '%{BKY_NQ_HEADER_TIP}' },
  { type: 'nq_ip', message0: '%{BKY_NQ_IP}', output: 'String', style: web, tooltip: '%{BKY_NQ_IP_TIP}' },
  { type: 'nq_method', message0: '%{BKY_NQ_METHOD}', output: 'String', style: web, tooltip: '%{BKY_NQ_METHOD_TIP}' },
  { type: 'nq_send', message0: '%{BKY_NQ_SEND}', args0: [{ type: 'input_value', name: 'VALUE' }], ...statement, style: web, tooltip: '%{BKY_NQ_SEND_TIP}' },
  { type: 'nq_json', message0: '%{BKY_NQ_JSON}', args0: [{ type: 'input_value', name: 'VALUE' }], ...statement, style: web, tooltip: '%{BKY_NQ_JSON_TIP}' },
  {
    type: 'nq_status', message0: '%{BKY_NQ_STATUS}', ...statement, style: web, tooltip: '%{BKY_NQ_STATUS_TIP}',
    args0: [{ type: 'field_dropdown', name: 'CODE', options: [['%{BKY_NQ_STATUS_200}', '200'], ['%{BKY_NQ_STATUS_201}', '201'], ['%{BKY_NQ_STATUS_400}', '400'], ['%{BKY_NQ_STATUS_404}', '404'], ['%{BKY_NQ_STATUS_500}', '500']] }],
  },
  {
    type: 'nq_type', message0: '%{BKY_NQ_TYPE}', ...statement, style: web, tooltip: '%{BKY_NQ_TYPE_TIP}',
    args0: [{ type: 'field_dropdown', name: 'TYPE', options: [['HTML', 'html'], ['JSON', 'json'], ['%{BKY_NQ_TYPE_TEXT}', 'text'], ['XML', 'xml'], ['CSV', 'csv']] }],
  },
  { type: 'nq_redirect', message0: '%{BKY_NQ_REDIRECT}', args0: [{ type: 'input_value', name: 'URL', check: 'String' }], ...statement, style: web, tooltip: '%{BKY_NQ_REDIRECT_TIP}' },
  { type: 'nq_log', message0: '%{BKY_NQ_LOG}', args0: [{ type: 'input_value', name: 'VALUE' }], ...statement, style: dbg, tooltip: '%{BKY_NQ_LOG_TIP}' },
  { type: 'nq_obj_new', message0: '%{BKY_NQ_OBJ_NEW}', output: null, style: obj, tooltip: '%{BKY_NQ_OBJ_NEW_TIP}' },
  {
    type: 'nq_obj_set', message0: '%{BKY_NQ_OBJ_SET}', inputsInline: true, ...statement, style: obj, tooltip: '%{BKY_NQ_OBJ_SET_TIP}',
    args0: [{ type: 'field_variable', name: 'OBJ', variable: 'pedido' }, { type: 'input_value', name: 'KEY', check: ['String', 'Number'] }, { type: 'input_value', name: 'VALUE' }],
  },
  { type: 'nq_obj_get', message0: '%{BKY_NQ_OBJ_GET}', inputsInline: true, args0: [{ type: 'input_value', name: 'KEY', check: ['String', 'Number'] }, { type: 'input_value', name: 'OBJ' }], output: null, style: obj, tooltip: '%{BKY_NQ_OBJ_GET_TIP}' },
  { type: 'nq_obj_has', message0: '%{BKY_NQ_OBJ_HAS}', inputsInline: true, args0: [{ type: 'input_value', name: 'OBJ' }, { type: 'input_value', name: 'KEY', check: ['String', 'Number'] }], output: 'Boolean', style: obj, tooltip: '%{BKY_NQ_OBJ_HAS_TIP}' },
  { type: 'nq_obj_size', message0: '%{BKY_NQ_OBJ_SIZE}', args0: [{ type: 'input_value', name: 'OBJ' }], output: 'Number', style: obj, tooltip: '%{BKY_NQ_OBJ_SIZE_TIP}' },
  { type: 'nq_to_number', message0: '%{BKY_NQ_TO_NUMBER}', args0: [{ type: 'input_value', name: 'VALUE' }], output: 'Number', style: 'math_blocks', tooltip: '%{BKY_NQ_TO_NUMBER_TIP}' },
])

// ───────── generadores (JavaScript estilo Express) ─────────
const g = javascriptGenerator
const name = (b: Blockly.Block) => JSON.stringify(String(b.getFieldValue('NAME') ?? '').trim())
const val = (b: Blockly.Block, input: string, order: number, fallback: string) => g.valueToCode(b, input, order) || fallback

g.forBlock['nq_query'] = b => [`(req.query[${name(b)}] ?? '')`, Order.ATOMIC]
g.forBlock['nq_body'] = b => [`req.body?.[${name(b)}]`, Order.MEMBER]
g.forBlock['nq_header'] = b => [`(req.get(${name(b)}) ?? '')`, Order.ATOMIC]
g.forBlock['nq_ip'] = () => ['req.ip', Order.MEMBER]
g.forBlock['nq_method'] = () => ['req.method', Order.MEMBER]
g.forBlock['nq_send'] = b => `res.send(${val(b, 'VALUE', Order.NONE, "''")});\n`
g.forBlock['nq_json'] = b => `res.json(${val(b, 'VALUE', Order.NONE, 'null')});\n`
g.forBlock['nq_status'] = b => `res.status(${Number(b.getFieldValue('CODE'))});\n`
g.forBlock['nq_type'] = b => `res.type(${JSON.stringify(b.getFieldValue('TYPE'))});\n`
g.forBlock['nq_redirect'] = b => `res.redirect(${val(b, 'URL', Order.NONE, "''")});\n`
g.forBlock['nq_log'] = b => `console.log(${val(b, 'VALUE', Order.NONE, "''")});\n`
g.forBlock['nq_obj_new'] = () => ['{}', Order.ATOMIC]
g.forBlock['nq_obj_set'] = (b, gen) => {
  const v = gen.getVariableName(b.getFieldValue('OBJ'))
  return `${v}[${val(b, 'KEY', Order.NONE, "''")}] = ${val(b, 'VALUE', Order.ASSIGNMENT, 'null')};\n`
}
g.forBlock['nq_obj_get'] = b => [`${val(b, 'OBJ', Order.MEMBER, '{}')}?.[${val(b, 'KEY', Order.NONE, "''")}]`, Order.MEMBER]
g.forBlock['nq_obj_has'] = b => [`(${val(b, 'KEY', Order.NONE, "''")} in Object(${val(b, 'OBJ', Order.NONE, '{}')}))`, Order.ATOMIC]
g.forBlock['nq_obj_size'] = b => [`Object.keys(Object(${val(b, 'OBJ', Order.NONE, '{}')})).length`, Order.MEMBER]
g.forBlock['nq_to_number'] = b => [`Number(${val(b, 'VALUE', Order.NONE, '0')})`, Order.FUNCTION_CALL]

// ───────── generación de código ─────────
/**
 * - `display`: el JavaScript que se muestra junto a los bloques (limpio).
 * - `run`: instrumentado para el editor: registra el último bloque ejecutado y cuenta pasos en los ciclos.
 * - `publish`: lo que se guarda como versión publicada: solo cuenta pasos en los ciclos.
 */
export type CodeMode = 'display' | 'run' | 'publish'

export function generateCode(ws: Blockly.Workspace, mode: CodeMode): string {
  g.STATEMENT_PREFIX = mode === 'run' ? '__trace(%1);\n' : null
  g.INFINITE_LOOP_TRAP = mode === 'display' ? null : '__loop();\n'
  try {
    return g.workspaceToCode(ws)
  } finally {
    g.STATEMENT_PREFIX = null
    g.INFINITE_LOOP_TRAP = null
  }
}

/** Nombres de parámetros de URL y campos del cuerpo que usa el servicio (para el simulador y la página pública). */
export function collectInputs(ws: Blockly.Workspace): { query: string[]; body: string[] } {
  const pick = (type: string) => [...new Set(ws.getBlocksByType(type, false).filter(b => b.isEnabled()).map(b => String(b.getFieldValue('NAME') ?? '').trim()).filter(Boolean))]
  return { query: pick('nq_query'), body: pick('nq_body') }
}

// ───────── análisis estático: buenas prácticas ─────────
export type AdviceCode = 'empty' | 'loose-value' | 'loop-var-modified' | 'loop-direction' | 'no-response' | 'several-stacks' | 'missing-value' | 'unchecked-param' | 'status-after-send'
export interface Advice { code: AdviceCode; blockId?: string; detail?: { from: string; to: string } }

const RESPONDERS = ['nq_send', 'nq_json', 'nq_redirect']

export function analyze(ws: Blockly.Workspace): Advice[] {
  const out: Advice[] = []
  const all = ws.getAllBlocks(false).filter(b => b.isEnabled())
  if (!all.length) return [{ code: 'empty' }]
  if (!all.some(b => RESPONDERS.includes(b.type))) out.push({ code: 'no-response' })
  const loose = ws.getTopBlocks(false).find(b => b.isEnabled() && b.outputConnection && !b.isShadow())
  if (loose) out.push({ code: 'loose-value', blockId: loose.id })
  const stacks = ws.getTopBlocks(false).filter(b => b.isEnabled() && !b.outputConnection)
  if (stacks.length > 1) out.push({ code: 'several-stacks', blockId: stacks[1].id })
  for (const b of all) {
    if (!b.type.startsWith('nq_')) continue
    const empty = b.inputList.find(i => i.connection && i.connection.type === Blockly.ConnectionType.INPUT_VALUE && !i.connection.targetBlock())
    if (empty) { out.push({ code: 'missing-value', blockId: b.id }); break }
  }
  // Solo para el cuerpo (POST): leer un parámetro de la URL sin validar es legítimo en una consulta simple.
  const usesParam = all.some(b => b.type === 'nq_body')
  const hasCheck = all.some(b => b.type === 'controls_if' || b.type === 'logic_ternary')
  if (usesParam && !hasCheck) out.push({ code: 'unchecked-param' })
  // «contar con i desde … hasta …» ya avanza i en cada vuelta: cambiarla también dentro del ciclo la hace saltar valores.
  for (const loop of all.filter(b => b.type === 'controls_for')) {
    const v = loop.getFieldValue('VAR')
    const inner = loop.getInputTargetBlock('DO')?.getDescendants(false) ?? []
    const touch = inner.find(d => (d.type === 'math_change' || d.type === 'variables_set') && d.getFieldValue('VAR') === v)
    if (touch) { out.push({ code: 'loop-var-modified', blockId: touch.id }); break }
  }
  // Con límites que no son números fijos, Blockly decide la dirección al ejecutar: si el inicio supera al final, cuenta hacia atrás.
  const dynamicLoop = all.find(b => b.type === 'controls_for' && ['FROM', 'TO'].some(n => b.getInputTargetBlock(n)?.type !== 'math_number'))
  if (dynamicLoop) {
    const name = (n: string) => {
      const t = dynamicLoop.getInputTargetBlock(n)
      if (!t) return '…'
      if (t.type === 'math_number') return String(t.getFieldValue('NUM'))
      if (t.type === 'variables_get') return t.getField('VAR')?.getText() ?? '…'
      return '…'
    }
    out.push({ code: 'loop-direction', blockId: dynamicLoop.id, detail: { from: name('FROM'), to: name('TO') } })
  }
  for (const b of all) {
    if (b.type !== 'nq_status' && b.type !== 'nq_type') continue
    let prev = b.getPreviousBlock()
    while (prev) { if (RESPONDERS.includes(prev.type)) { out.push({ code: 'status-after-send', blockId: b.id }); break } prev = prev.getPreviousBlock() }
  }
  return out
}

// ───────── serialización ─────────
export function loadInto(ws: Blockly.Workspace, json: string | object | undefined) {
  ws.clear()
  if (!json) return
  const state = typeof json === 'string' ? JSON.parse(json) : json
  Blockly.serialization.workspaces.load(state, ws)
}
export const saveOf = (ws: Blockly.Workspace) => JSON.stringify(Blockly.serialization.workspaces.save(ws))

/** Genera código sin interfaz (pruebas, página pública y retos). */
export function codeFromState(state: string | object, mode: CodeMode): string {
  const ws = new Blockly.Workspace()
  try { loadInto(ws, state); return generateCode(ws, mode) } finally { ws.dispose() }
}
