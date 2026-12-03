import { useEffect, useRef } from 'react'
import { Blockly, loadInto, setBlocklyLocale } from '../blocks/definitions'
import { buildToolbox, frequentItems, nuqueTheme, recordUsage } from '../blocks/toolbox'
import type { CategoryId } from '../learn/challenges'
import type { Lang } from '../blocks/messages'

/**
 * Área de trabajo de Blockly. Se inyecta una vez por idioma y por cajón (en el prototipo se reinyectaba en
 * cada actualización de React). Al cambiar de idioma conserva los bloques.
 */
export interface EditorProps {
  lang: Lang
  categories: CategoryId[]
  /** Estado inicial (JSON de Blockly). Solo se lee al montar; para reemplazarlo usar `replaceState`. */
  initial?: string | object
  onChange?: (ws: Blockly.WorkspaceSvg) => void
  onReady?: (ws: Blockly.WorkspaceSvg) => void
  label: string
}

export function BlocklyEditor({ lang, categories, initial, onChange, onReady, label }: EditorProps) {
  const host = useRef<HTMLDivElement>(null)
  const stateRef = useRef<string | object | undefined>(initial)
  const changeRef = useRef(onChange)
  const readyRef = useRef(onReady)
  changeRef.current = onChange
  readyRef.current = onReady
  const catsKey = categories.join(',')

  useEffect(() => {
    const el = host.current
    if (!el) return
    setBlocklyLocale(lang)
    const cats = catsKey.split(',') as CategoryId[]
    const ws = Blockly.inject(el, {
      toolbox: buildToolbox(cats) as unknown as Blockly.utils.toolbox.ToolboxDefinition,
      theme: nuqueTheme,
      renderer: 'zelos',
      media: '/blockly-media/',
      sounds: false,
      trashcan: true,
      grid: { spacing: 24, length: 2, colour: '#d5dbe1', snap: true },
      zoom: { controls: true, wheel: false, pinch: true, startScale: 0.8, maxScale: 2, minScale: 0.4, scaleSpeed: 1.15 },
      move: { scrollbars: true, drag: true, wheel: true },
    })
    ws.registerToolboxCategoryCallback('NQ_FREQUENT', () => frequentItems(cats) as never)
    try { loadInto(ws, stateRef.current) } catch { ws.clear() }
    // Abrir no es modificar: solo se avisa un cambio si el contenido serializado difiere del último conocido.
    // (Los eventos de la carga llegan después, en otro turno del bucle; compararlos con el contenido es fiable,
    // un temporizador no lo era: ver ronda 5 del crítico.)
    let last = JSON.stringify(Blockly.serialization.workspaces.save(ws))
    // Lo que anuncia el lector de pantalla («1 pila de bloques») se calcula al crear el área: se actualiza tras cargar.
    ;(ws as unknown as { updateAriaLabel?: () => void }).updateAriaLabel?.()

    const listener = (e: Blockly.Events.Abstract) => {
      if (e.isUiEvent) return
      if (e.type === Blockly.Events.BLOCK_CREATE && !ws.isDragging?.()) {
        const id = (e as Blockly.Events.BlockCreate).blockId
        const created = id ? ws.getBlockById(id) : null
        if (created && !created.isShadow()) recordUsage(created.type)
      }
      if (e.type === Blockly.Events.FINISHED_LOADING) return
      const state = Blockly.serialization.workspaces.save(ws)
      const now = JSON.stringify(state)
      if (now === last) return
      last = now
      ;(ws as unknown as { updateAriaLabel?: () => void }).updateAriaLabel?.()
      stateRef.current = state
      changeRef.current?.(ws)
    }
    ws.addChangeListener(listener)

    // la región tiene nombre accesible; Blockly gestiona el teclado dentro del área
    el.setAttribute('role', 'region')
    el.setAttribute('aria-label', label)

    const ro = new ResizeObserver(() => Blockly.svgResize(ws))
    ro.observe(el)
    // que lo guardado se vea completo al abrir (sin bloques cortados por el borde)
    requestAnimationFrame(() => {
      if (!ws.getTopBlocks(false).length) return
      ws.zoomToFit()
      ws.setScale(ws.scale * 0.8) // margen: que no quede debajo de los controles de zoom ni de la papelera
      if (ws.scale > 0.9) ws.setScale(0.9)
      const clamped = ws.scale < 0.55
      if (clamped) ws.setScale(0.55) // por debajo el texto de los bloques es ilegible; mejor desplazar
      ws.scrollCenter()
      if (clamped) {
        // no cabe entero: se muestra su comienzo (arriba a la izquierda) con margen, en vez del centro recortado
        // en Blockly la posición en pantalla es bloque × escala + scroll: se deja el comienzo a 16 px del borde
        const box = ws.getBlocksBoundingBox()
        ws.scroll(16 - box.left * ws.scale, 16 - box.top * ws.scale)
      }
    })
    readyRef.current?.(ws)
    return () => {
      ro.disconnect()
      stateRef.current = Blockly.serialization.workspaces.save(ws)
      ws.dispose()
    }
    // label solo cambia con el idioma
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, catsKey])

  return <div ref={host} className="blockly-host" />
}

/** Reemplaza el contenido del área (ver solución, reiniciar reto) dejando que se pueda deshacer. */
export function replaceState(ws: Blockly.WorkspaceSvg, state: string | object | undefined) {
  Blockly.Events.setGroup(true)
  try { loadInto(ws, state) } finally { Blockly.Events.setGroup(false) }
  ws.scrollCenter()
}

/** Selecciona un bloque y lo centra (errores y consejos señalan el bloque). */
export function focusBlock(ws: Blockly.WorkspaceSvg, id?: string) {
  if (!id) return
  const block = ws.getBlockById(id)
  if (!block) return
  ws.centerOnBlock(id)
  block.select()
  ;(block as Blockly.BlockSvg).addSelect?.()
}
