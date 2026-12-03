/**
 * Logotipo de Nuque («NUbe» + «bloQUE»): dos piezas de rompecabezas que encajan y forman una nube.
 * Los trazados vienen de la capa vectorial del logo original (static/logo_nuque_basic.svg del dashboard de
 * 2019), sin las imágenes raster que traía incrustadas. Pieza roja #CA4733, pieza amarilla #EBBA2D.
 */
const RED = 'M81.348,41.966c0-16.716,13.551-30.268,30.268-30.268c16.716,0,30.267,13.552,30.267,30.268c16.716,0,30.267,13.551,30.267,30.267c0,16.717-13.551,30.268-30.267,30.268H81.347c0,0-11.847-10.499-11.847-31.166S81.348,41.966,81.348,41.966z'
const YELLOW = 'M87.347,55.935C87.688,58.122,89.417,62.417,91,64s5.903,1.763,7.667,0.974c5.551-2.483,22.499-20.603,22.499,9.244c0,29.846-16.532,11.713-22.499,10.142c-2.071-0.545-5.501,1.14-7.501,4.14s-3.819,10.372-3.819,14H40.782C27.924,102.5,17.5,92.076,17.5,79.217c0-12.858,10.424-23.282,23.282-23.282c0-12.858,10.424-23.282,23.282-23.282C76.923,32.653,85.368,43.23,87.347,55.935z'

export function PuzzleMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size * (91 / 155)} viewBox="17.5 11.7 155 91" aria-hidden="true" focusable="false">
      <path fill="#CA4733" d={RED} />
      <path fill="#EBBA2D" d={YELLOW} />
    </svg>
  )
}

/** Marca completa: pieza + «nuque» en minúsculas, como en el original. */
export function Logo({ size = 34 }: { size?: number }) {
  return (
    <span className="logo">
      <PuzzleMark size={size} />
      <span className="logo-word">nuque</span>
    </span>
  )
}
