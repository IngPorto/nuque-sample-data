import type { CategoryId } from '../learn/challenges'

/** Colores de categoría (texto blanco ≥ 4,5:1). Archivo aparte para no cargar Blockly en la portada. */
export const CATEGORY_COLOURS: Record<Exclude<CategoryId, 'frequent'>, string> = {
  web: '#b3401f', logic: '#3f6ba9', loops: '#2f7d5b', math: '#6a4fa3', text: '#007a80',
  lists: '#8a5a14', objects: '#a8326e', variables: '#7a5c00', functions: '#404954',
}
