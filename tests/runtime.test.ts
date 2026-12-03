import { describe, expect, it } from 'vitest'
import { executeService, STEP_LIMIT } from '../src/runtime/execute'
import { codeFromState, setBlocklyLocale } from '../src/blocks/definitions'
import { b, send, text, workspace } from '../src/learn/build'

const GET = { method: 'GET' as const, query: {} }

describe('runtime', () => {
  setBlocklyLocale('es')
  it('corta un ciclo infinito por límite de pasos', () => {
    const code = codeFromState(workspace([b('controls_whileUntil', { MODE: 'WHILE' }, { BOOL: b('logic_boolean', { BOOL: 'TRUE' }) })]), 'run')
    const r = executeService(code, GET)
    expect(r.error?.kind).toBe('loop')
    expect(r.steps).toBeGreaterThan(STEP_LIMIT)
  })
  it('señala el bloque que falló', () => {
    const ws = workspace([b('nq_send', undefined, { VALUE: b('text_length', undefined, { VALUE: b('nq_body', { NAME: 'x' }) }) })])
    ws.blocks.blocks[0].id = 'blk-send'
    const r = executeService(codeFromState(ws, 'run'), { method: 'POST', query: {}, body: {} })
    expect(r.error?.kind).toBe('undefined-value')
    expect(r.error?.blockId).toBe('blk-send')
  })
  it('avisa cuando se responde dos veces y se queda con la primera respuesta', () => {
    const r = executeService("res.send('a'); res.send('b');", GET)
    expect(r.body).toBe('a')
    expect(r.warnings).toContain('double-response')
  })
  it('responder un objeto lo envía como JSON', () => {
    const r = executeService("res.status(201); res.json({a: 1});", GET)
    expect(r.status).toBe(201)
    expect(r.type).toBe('json')
    expect(JSON.parse(r.body)).toEqual({ a: 1 })
  })
  it('sin bloque de respuesta queda marcado como no respondido', () => {
    const r = executeService(codeFromState(workspace([b('nq_log', undefined, { VALUE: text('hola') })]), 'run'), GET)
    expect(r.responded).toBe(false)
    expect(r.logs).toEqual(['hola'])
  })
  it('la IP es la de documentación y la petición no se puede modificar', () => {
    const r = executeService("req.query.x = 1; res.send(req.ip);", { method: 'GET', query: {} })
    expect(r.error?.kind).toBeDefined()
    const ok = executeService("res.send(req.ip);", GET)
    expect(ok.body).toBe('203.0.113.24')
  })
  it('el código publicado no incluye trazas de bloques pero sí el control de ciclos', () => {
    const code = codeFromState(workspace([send(text('x'))]), 'publish')
    expect(code).not.toContain('__trace')
    expect(codeFromState(workspace([b('controls_whileUntil', { MODE: 'WHILE' }, { BOOL: b('logic_boolean', { BOOL: 'TRUE' }) })]), 'publish')).toContain('__loop')
  })
})
