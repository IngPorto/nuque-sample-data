import { describe, expect, it } from 'vitest'
import { Blockly, analyze, codeFromState, loadInto, setBlocklyLocale } from '../src/blocks/definitions'
import { b, getVar, length, num, query, send, seq, setVar, workspace, varId } from '../src/learn/build'
import { executeService } from '../src/runtime/execute'

// El programa de la captura: contar las letras de «palabra» con «contar con i desde 0 hasta tamano».
const change = (name: string, by: number) => b('math_change', { VAR: { id: varId(name) } }, { DELTA: num(by) })
const forLoop = (from: number, body: ReturnType<typeof seq>) =>
  b('controls_for', { VAR: { id: varId('i') } }, { FROM: num(from), TO: getVar('tamano'), BY: num(1), DO: body })

const program = (from: number, touchI: boolean) => workspace([seq(
  setVar('result', num(0)), setVar('i', num(0)), setVar('input', query('palabra')), setVar('tamano', length(getVar('input'))),
  forLoop(from, touchI ? seq(change('result', 1), change('i', 1)) : change('result', 1)),
  send(getVar('result')),
)], ['result', 'i', 'input', 'tamano'])

const run = (ws: object, palabra: string) => executeService(codeFromState(ws, 'run'), { method: 'GET', query: { palabra } }).body

describe('ciclo «contar con» de la captura', () => {
  setBlocklyLocale('es')
  it('tal como está: i avanza de a 2 y el límite es inclusivo → «hola» da 3, no 4', () => {
    expect(run(program(0, true), 'hola')).toBe('3')
    expect(run(program(0, true), 'casa grande')).toBe('6')
  })
  it('el consejo señala el bloque que cambia i dentro del ciclo', () => {
    const ws = new Blockly.Workspace()
    loadInto(ws, program(0, true))
    const advice = analyze(ws)
    expect(advice.map(a => a.code)).toContain('loop-var-modified')
    // el consejo de dirección trae los valores del bloque para explicar «desde 0 hasta tamano» = tamano + 1 vueltas
    expect(advice.find(a => a.code === 'loop-direction')?.detail).toEqual({ from: '0', to: 'tamano' })
    ws.dispose()
  })
  it('«contar con» cuenta hacia atrás si el inicio supera al final: desde 1 hasta 0 da 2 vueltas (1 y 0)', () => {
    expect(run(program(1, false), 'hola')).toBe('4')
    expect(run(program(1, false), '')).toBe('2')
    expect(run(program(0, false), '')).toBe('1')
  })
  it('corregido con «repetir tamano veces» → cuenta las letras, también con texto vacío', () => {
    const fixed = workspace([seq(
      setVar('result', num(0)), setVar('tamano', length(query('palabra'))),
      b('controls_repeat_ext', undefined, { TIMES: getVar('tamano'), DO: change('result', 1) }),
      send(getVar('result')),
    )], ['result', 'tamano'])
    expect(run(fixed, 'hola')).toBe('4')
    expect(run(fixed, '')).toBe('0')
  })
})
