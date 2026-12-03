import { Blockly } from './definitions'
import { CATEGORY_COLOURS } from './colours'

export { CATEGORY_COLOURS }
import type { CategoryId } from '../learn/challenges'

/**
 * Cajón de bloques y tema (ver docs/adr/0007 y 0010).
 * - «Web» va primero: es lo nuevo para quien ya sabe lógica.
 * - El «si / sino» se ofrece ya armado: en la prueba de la tesis no se encontraba la rama «sino».
 * - Colores de categoría con texto blanco ≥ 4,5:1 (en la tesis se pidió más contraste entre categorías).
 * - «Frecuentes» se arma con los bloques que la persona usa más (lo pidieron los participantes).
 */

const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16)
  const ch = (s: number) => Math.round(Math.min(255, Math.max(0, ((n >> s) & 255) * (1 - f) + (f > 0 ? 255 * f : 0))))
  return `#${[16, 8, 0].map(s => ch(s).toString(16).padStart(2, '0')).join('')}`
}
const style = (c: string) => ({ colourPrimary: c, colourSecondary: shade(c, 0.12), colourTertiary: shade(c, -0.25) })

export const nuqueTheme = Blockly.Theme.defineTheme('nuque', {
  name: 'nuque',
  base: Blockly.Themes.Classic,
  blockStyles: {
    web_blocks: style(CATEGORY_COLOURS.web),
    logic_blocks: style(CATEGORY_COLOURS.logic),
    loop_blocks: style(CATEGORY_COLOURS.loops),
    math_blocks: style(CATEGORY_COLOURS.math),
    text_blocks: style(CATEGORY_COLOURS.text),
    list_blocks: style(CATEGORY_COLOURS.lists),
    object_blocks: style(CATEGORY_COLOURS.objects),
    variable_blocks: style(CATEGORY_COLOURS.variables),
    variable_dynamic_blocks: style(CATEGORY_COLOURS.variables),
    procedure_blocks: style(CATEGORY_COLOURS.functions),
    debug_blocks: style('#525f68'),
  },
  categoryStyles: Object.fromEntries(Object.entries(CATEGORY_COLOURS).map(([k, c]) => [`${k}_category`, { colour: c }])),
  componentStyles: {
    workspaceBackgroundColour: '#f7f9fa',
    toolboxBackgroundColour: '#ebedf1',
    toolboxForegroundColour: '#1d2733',
    flyoutBackgroundColour: '#dfe4e9',
    flyoutForegroundColour: '#1d2733',
    flyoutOpacity: 1,
    scrollbarColour: '#9aa5b1',
    insertionMarkerColour: '#1d2733',
    insertionMarkerOpacity: 0.25,
    cursorColour: '#c24a2c',
  },
  fontStyle: { family: '"Roboto Variable", Roboto, system-ui, sans-serif', weight: '500', size: 11 },
  startHats: false,
})

type Item = Record<string, unknown>
const blk = (type: string, inputs?: Record<string, Item>, extra?: Item): Item => ({ kind: 'block', type, ...(inputs ? { inputs } : {}), ...extra })
const shadowText = (t: string) => ({ shadow: { type: 'text', fields: { TEXT: t } } })
const shadowNum = (n: number) => ({ shadow: { type: 'math_number', fields: { NUM: n } } })

/** Contenido de cada categoría. También alimenta «Frecuentes» (mismas sombras y valores iniciales). */
export const CATEGORY_ITEMS: Record<Exclude<CategoryId, 'frequent' | 'variables' | 'functions'>, Item[]> = {
  web: [
    blk('nq_send', { VALUE: shadowText('Hola') }),
    blk('nq_json', { VALUE: shadowText('') }),
    blk('nq_status'),
    blk('nq_type'),
    blk('nq_redirect', { URL: shadowText('https://') }),
    { kind: 'sep', gap: 24 },
    blk('nq_query'),
    blk('nq_body'),
    blk('nq_header'),
    blk('nq_ip'),
    blk('nq_method'),
    { kind: 'sep', gap: 24 },
    blk('nq_log', { VALUE: shadowText('') }),
  ],
  logic: [
    blk('controls_if', undefined, { extraState: { hasElse: true } }),
    blk('controls_if'),
    blk('logic_compare'),
    blk('logic_operation'),
    blk('logic_negate'),
    blk('logic_boolean'),
    blk('logic_ternary'),
  ],
  loops: [
    blk('controls_repeat_ext', { TIMES: shadowNum(3) }),
    blk('controls_whileUntil'),
    blk('controls_for', { FROM: shadowNum(1), TO: shadowNum(10), BY: shadowNum(1) }),
    blk('controls_forEach'),
    blk('controls_flow_statements'),
  ],
  math: [
    blk('math_number'),
    blk('math_arithmetic', { A: shadowNum(1), B: shadowNum(1) }),
    blk('nq_to_number', { VALUE: shadowText('12') }),
    blk('math_round', { NUM: shadowNum(3.1) }),
    blk('math_modulo', { DIVIDEND: shadowNum(64), DIVISOR: shadowNum(10) }),
    blk('math_number_property', { NUMBER_TO_CHECK: shadowNum(0) }),
    blk('math_random_int', { FROM: shadowNum(1), TO: shadowNum(100) }),
  ],
  text: [
    blk('text'),
    blk('text_join'),
    blk('text_length', { VALUE: shadowText('abc') }),
    blk('text_isEmpty', { VALUE: shadowText('') }),
    blk('text_changeCase', { TEXT: shadowText('abc') }),
    blk('text_trim', { TEXT: shadowText(' abc ') }),
    blk('text_replace', { FROM: shadowText('a'), TO: shadowText('b'), TEXT: shadowText('') }),
  ],
  lists: [
    blk('lists_create_with', undefined, { extraState: { itemCount: 0 } }),
    blk('lists_create_with'),
    blk('lists_length'),
    blk('lists_isEmpty'),
    blk('lists_getIndex'),
    blk('lists_setIndex'),
    blk('lists_indexOf'),
    blk('lists_sort'),
  ],
  objects: [
    blk('nq_obj_new'),
    blk('nq_obj_set', { KEY: shadowText('campo') }),
    blk('nq_obj_get', { KEY: shadowText('campo') }),
    blk('nq_obj_has', { KEY: shadowText('campo') }),
    blk('nq_obj_size'),
  ],
}

// ───────── «Frecuentes» ─────────
const USAGE_KEY = 'nuque-block-usage'
const DEFAULT_FREQUENT = ['nq_send', 'nq_query', 'controls_if', 'logic_compare', 'text', 'text_join']

export function recordUsage(type: string) {
  try {
    const u = JSON.parse(localStorage.getItem(USAGE_KEY) || '{}') as Record<string, number>
    u[type] = (u[type] ?? 0) + 1
    localStorage.setItem(USAGE_KEY, JSON.stringify(u))
  } catch { /* sin localStorage */ }
}

const allItems = () => Object.values(CATEGORY_ITEMS).flat().filter(i => i.kind === 'block')
export function frequentItems(allowed: CategoryId[]): Item[] {
  let usage: Record<string, number> = {}
  try { usage = JSON.parse(localStorage.getItem(USAGE_KEY) || '{}') } catch { /* vacío */ }
  const allowedTypes = new Set(allowed.flatMap(c => (c in CATEGORY_ITEMS ? CATEGORY_ITEMS[c as keyof typeof CATEGORY_ITEMS] : [])).map(i => i.type))
  const ranked = Object.entries(usage).sort((a, b) => b[1] - a[1]).map(([t]) => t)
  const types = [...new Set([...ranked, ...DEFAULT_FREQUENT])].filter(t => allowedTypes.has(t)).slice(0, 6)
  return types.map(t => allItems().find(i => i.type === t)!).filter(Boolean)
}

export function buildToolbox(categories: CategoryId[]) {
  const contents: Item[] = []
  for (const id of categories) {
    const name = `%{BKY_NQ_CAT_${id.toUpperCase()}}`
    if (id === 'frequent') contents.push({ kind: 'category', name, custom: 'NQ_FREQUENT', colour: '#1d2733' })
    else if (id === 'variables') contents.push({ kind: 'category', name, custom: 'VARIABLE', categorystyle: 'variables_category' })
    else if (id === 'functions') contents.push({ kind: 'category', name, custom: 'PROCEDURE', categorystyle: 'functions_category' })
    else contents.push({ kind: 'category', name, categorystyle: `${id}_category`, contents: CATEGORY_ITEMS[id] })
  }
  return { kind: 'categoryToolbox', contents }
}

export const ALL_CATEGORIES: CategoryId[] = ['frequent', 'web', 'logic', 'loops', 'math', 'text', 'lists', 'objects', 'variables', 'functions']
