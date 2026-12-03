import { describe, expect, it } from 'vitest'
import { codeFromState, setBlocklyLocale } from '../src/blocks/definitions'
import { CHALLENGES } from '../src/learn/challenges'
import { grade } from '../src/learn/grade'
import { workspace, send, text } from '../src/learn/build'
import { executeService } from '../src/runtime/execute'

for (const lang of ['es', 'en'] as const) {
  describe(`retos (${lang})`, () => {
    setBlocklyLocale(lang)
    for (const c of CHALLENGES.filter(c => c.solution)) {
      it(`${c.id}: la solución de referencia pasa todas las pruebas`, async () => {
        const code = codeFromState(c.solution!(lang), 'run')
        const results = await grade(c, code, lang, executeService)
        expect(results.filter(r => !r.pass).map(r => ({ i: r.index, reason: r.reason, expected: r.expected, actual: r.actual }))).toEqual([])
      })
      it(`${c.id}: una respuesta fija equivocada no pasa`, async () => {
        const code = codeFromState(workspace([send(text('respuesta equivocada'))]), 'run')
        const results = await grade(c, code, lang, executeService)
        expect(results.some(r => !r.pass)).toBe(true)
      })
    }
  })
}
