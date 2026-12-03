/**
 * Constructor compacto del formato de serialización JSON de Blockly, para escribir las soluciones de
 * referencia y los bloques iniciales de los retos sin JSON a mano.
 */
export interface BlockJson {
  type: string
  id?: string
  x?: number
  y?: number
  fields?: Record<string, unknown>
  inputs?: Record<string, { block: BlockJson }>
  next?: { block: BlockJson }
  extraState?: unknown
}
export interface WorkspaceJson {
  blocks: { languageVersion: 0; blocks: BlockJson[] }
  variables?: { name: string; id: string }[]
}

type Inputs = Record<string, BlockJson | undefined>

export function b(type: string, fields?: Record<string, unknown>, inputs?: Inputs, extraState?: unknown): BlockJson {
  const out: BlockJson = { type }
  if (fields) out.fields = fields
  if (inputs) {
    out.inputs = {}
    for (const [k, v] of Object.entries(inputs)) if (v) out.inputs[k] = { block: v }
  }
  if (extraState !== undefined) out.extraState = extraState
  return out
}

/** Encadena bloques de instrucción (next). */
export function seq(...blocks: BlockJson[]): BlockJson {
  const [first, ...rest] = blocks
  let cur = first
  for (const blk of rest) { cur.next = { block: blk }; cur = blk }
  return first
}

export function workspace(stacks: BlockJson[], vars: string[] = []): WorkspaceJson {
  stacks.forEach((s, i) => { s.x = 40; s.y = 40 + i * 160 })
  const ws: WorkspaceJson = { blocks: { languageVersion: 0, blocks: stacks } }
  if (vars.length) ws.variables = vars.map(name => ({ name, id: varId(name) }))
  return ws
}

export const varId = (name: string) => `v-${name}`

// ───────── atajos ─────────
export const text = (t: string) => b('text', { TEXT: t })
export const num = (n: number) => b('math_number', { NUM: n })
export const query = (name: string) => b('nq_query', { NAME: name })
export const body = (name: string) => b('nq_body', { NAME: name })
export const send = (v: BlockJson) => b('nq_send', undefined, { VALUE: v })
export const json = (v: BlockJson) => b('nq_json', undefined, { VALUE: v })
export const status = (code: number) => b('nq_status', { CODE: String(code) })
export const eq = (a: BlockJson, c: BlockJson) => b('logic_compare', { OP: 'EQ' }, { A: a, B: c })
export const cmp = (op: 'EQ' | 'NEQ' | 'LT' | 'LTE' | 'GT' | 'GTE', a: BlockJson, c: BlockJson) => b('logic_compare', { OP: op }, { A: a, B: c })
export const not = (v: BlockJson) => b('logic_negate', undefined, { BOOL: v })
export const join = (...items: BlockJson[]) => b('text_join', undefined, Object.fromEntries(items.map((it, i) => [`ADD${i}`, it])), { itemCount: items.length })
export const length = (v: BlockJson) => b('text_length', undefined, { VALUE: v })
export const arith = (op: 'ADD' | 'MINUS' | 'MULTIPLY' | 'DIVIDE', a: BlockJson, c: BlockJson) => b('math_arithmetic', { OP: op }, { A: a, B: c })
export const setVar = (name: string, v: BlockJson) => b('variables_set', { VAR: { id: varId(name) } }, { VALUE: v })
export const getVar = (name: string) => b('variables_get', { VAR: { id: varId(name) } })
export const objNew = () => b('nq_obj_new')
export const objSet = (name: string, key: string, v: BlockJson) => b('nq_obj_set', { OBJ: { id: varId(name) } }, { KEY: text(key), VALUE: v })

/** if / else if … / else. `branches` son pares [condición, instrucciones]; `otherwise` es la rama «sino». */
export function ifElse(branches: [BlockJson, BlockJson][], otherwise?: BlockJson): BlockJson {
  const inputs: Inputs = {}
  branches.forEach(([c, d], i) => { inputs[`IF${i}`] = c; inputs[`DO${i}`] = d })
  if (otherwise) inputs.ELSE = otherwise
  return b('controls_if', undefined, inputs, { elseIfCount: branches.length - 1, hasElse: !!otherwise })
}
