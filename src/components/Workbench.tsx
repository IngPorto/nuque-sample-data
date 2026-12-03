import { useCallback, useEffect, useRef, useState } from 'react'
import { analyze, collectInputs, generateCode, type Advice, type Blockly } from '../blocks/definitions'
import { runService } from '../runtime/sandbox'
import type { SimRequest, SimResponse } from '../runtime/execute'
import { focusBlock } from './BlocklyEditor'
import { useLang } from '../i18n'
import { BulbGlyph } from './Glyphs'

type Ws = Blockly.WorkspaceSvg

/** Estado derivado del área de trabajo: JavaScript, entradas que usa el servicio y consejos. */
export function useWorkbench() {
  const wsRef = useRef<Ws | null>(null)
  const [code, setCode] = useState('')
  const [inputs, setInputs] = useState<{ query: string[]; body: string[] }>({ query: [], body: [] })
  const [advice, setAdvice] = useState<Advice[]>([])
  const [result, setResult] = useState<SimResponse | null>(null)
  const [running, setRunning] = useState(false)
  const timer = useRef<number>()

  const refreshNow = useCallback(() => {
    const ws = wsRef.current
    if (!ws) return
    setCode(generateCode(ws, 'display'))
    const next = collectInputs(ws)
    setInputs(prev => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
    setAdvice(analyze(ws))
  }, [])
  const refresh = useCallback(() => { clearTimeout(timer.current); timer.current = window.setTimeout(refreshNow, 250) }, [refreshNow])
  useEffect(() => () => clearTimeout(timer.current), [])

  const onReady = useCallback((ws: Ws) => { wsRef.current = ws; refreshNow() }, [refreshNow])

  const run = useCallback(async (req: SimRequest) => {
    const ws = wsRef.current
    if (!ws) return null
    setRunning(true)
    try {
      const r = await runService(generateCode(ws, 'run'), req)
      setResult(r)
      if (r.error?.blockId) focusBlock(ws, r.error.blockId)
      return r
    } finally { setRunning(false) }
  }, [])

  const goTo = useCallback((id?: string) => { if (wsRef.current) focusBlock(wsRef.current, id) }, [])

  return { wsRef, code, inputs, advice, result, setResult, running, run, refresh, onReady, goTo }
}

export function AdviceList({ advice, onGoTo }: { advice: Advice[]; onGoTo: (id?: string) => void }) {
  const { L } = useLang()
  const loopText = (a: Advice) => {
    const f = a.detail?.from ?? '…', t = a.detail?.to ?? '…'
    const extra = /^-?\d+$/.test(f) ? (Number(f) === 0 ? L(` vueltas: ${t} + 1`, ` passes: ${t} + 1`) : Number(f) === 1 ? L(` vueltas: ${t}`, ` passes: ${t}`) : '') : ''
    return L(
      `«contar con» pasa por todos los números desde ${f} hasta ${t}, incluidos los dos extremos${extra ? ` (${extra.trim()})` : ''}. Y si el valor inicial resulta mayor que el final, cuenta hacia atrás. Para repetir algo exactamente N veces usa «repetir N veces».`,
      `"count with" goes through every number from ${f} to ${t}, both ends included${extra ? ` (${extra.trim()})` : ''}. And if the start value turns out greater than the end, it counts backwards. To repeat something exactly N times use "repeat N times".`)
  }
  const text: Record<Advice['code'], string> = {
    'loose-value': L('Hay un bloque de valor suelto. No hace nada hasta que lo encajes en un hueco, por ejemplo dentro de «responder con».', 'There is a loose value block. It does nothing until you plug it into a slot, for example inside "respond with".'),
    'loop-var-modified': L('Dentro de «contar con» cambias la misma variable que cuenta el ciclo. El ciclo ya la aumenta en cada vuelta, así que se salta valores y da menos vueltas de las que esperas. Usa otra variable o quita ese bloque.', 'Inside "count with" you change the same variable the loop counts with. The loop already increases it on every pass, so it skips values and runs fewer times than you expect. Use another variable or remove that block.'),
    'loop-direction': L('«contar con … desde … hasta …» incluye ambos extremos y, si el inicio queda mayor que el final, cuenta hacia atrás (por eso el JavaScript compara el inicio con el final antes del ciclo). Para repetir algo N veces usa «repetir N veces».', '"count with … from … to …" includes both ends and, if the start ends up greater than the end, counts backwards (that is why the JavaScript compares start and end before the loop). To repeat something N times use "repeat N times".'),
    empty: L('El área está vacía. Abre una categoría del cajón de la izquierda (empieza por «Web») y arrastra un bloque.', 'The area is empty. Open a category in the toolbox on the left (start with "Web") and drag a block.'),
    'no-response': L('Tu servicio todavía no responde: agrega «responder con» o «responder JSON».', 'Your service does not respond yet: add "respond with" or "respond JSON".'),
    'several-stacks': L('Hay más de una pila de bloques suelta. Se ejecutan todas, de arriba abajo: únelas en una sola para que el orden sea claro.', 'There is more than one loose stack of blocks. They all run, top to bottom: join them into one so the order is clear.'),
    'missing-value': L('Un bloque tiene un hueco vacío. Conéctale un valor.', 'A block has an empty slot. Plug a value into it.'),
    'unchecked-param': L('Usas datos del cuerpo de la petición pero no los validas. ¿Qué pasa si no llegan? Un «si» puede responder con código 400.', 'You use data from the request body but do not validate it. What if it is missing? An "if" can respond with status 400.'),
    'status-after-send': L('Hay un «código de estado» o «tipo de respuesta» después de responder: ya no tiene efecto.', 'There is a "status code" or "response type" after responding: it no longer has any effect.'),
  }
  if (!advice.length) return <p className="muted small">{L('Sin consejos por ahora: el servicio responde y no hay bloques incompletos.', 'No advice for now: the service responds and there are no incomplete blocks.')}</p>
  return (
    <ul className="advice">
      {advice.map(a => (
        <li key={a.code}>
          <BulbGlyph size={18} aria-hidden />
          <span>{a.code === 'loop-direction' ? loopText(a) : text[a.code]}</span>
          {a.blockId && <button className="btn btn-secondary btn-sm" onClick={() => onGoTo(a.blockId)}>{L('Ver', 'Show')}</button>}
        </li>
      ))}
    </ul>
  )
}

/** Atajos del editor: Ctrl+S guarda, Ctrl+Enter prueba (heurística 7, flexibilidad). */
export function useShortcuts(map: { save?: () => void; run?: () => void }) {
  const ref = useRef(map)
  ref.current = map
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return
      if (e.key.toLowerCase() === 's' && ref.current.save) { e.preventDefault(); ref.current.save() }
      if (e.key === 'Enter' && ref.current.run) { e.preventDefault(); ref.current.run() }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])
}
