# Criterios adversariales de diseño (Nuque)

Un crítico **busca activamente razones para rechazar** la interfaz. El diseñador no aprueba su propio trabajo. Cada hallazgo trae evidencia (ruta, estado, selector o valor medido).

## Severidad
- **P0 – bloquea:** texto ilegible (contraste < 4,5:1 en texto normal o < 3:1 en grande), control inutilizable, contenido tapado, error de consola, flujo roto.
- **P1 – grave:** viola una heurística de Nielsen de forma verificable, un criterio de identidad o de accesibilidad, o hay un botón o estado inconsistente con el sistema.
- **P2 – mejora:** pulido visual o de copy.
- **P3 – detalle.**

**Se aprueba una ronda** solo con 0 P0, 0 P1 y puntaje ≥ 80/100. Máximo 3 rondas; si quedan P1, se informa con evidencia.

## A. Heurísticas de Nielsen (40 pts, 4 c/u) — cada una con una prueba concreta
| # | Heurística | Prueba (intento de refutar) |
|---|---|---|
| H1 | Visibilidad del estado | En el editor: ¿se ve siempre si está guardado, guardando, con cambios o con error? ¿y si hay cambios sin publicar? En un reto: ¿qué pruebas pasan? |
| H2 | Lenguaje del usuario | ¿Algún texto de la interfaz usa jerga sin explicar (req, res, payload, endpoint) fuera de la pestaña JavaScript? ¿Errores con trazas crudas como mensaje principal? |
| H3 | Control y libertad | ¿Se puede deshacer (Ctrl+Z), salir sin perder trabajo, retirar una publicación, salir de un grupo? ¿El botón «atrás» del navegador funciona en todas las vistas? |
| H4 | Consistencia | Mismos nombres para lo mismo (Probar/Comprobar/Publicar), mismos estilos de botón por jerarquía en todas las pantallas. |
| H5 | Prevención de errores | Confirmación antes de borrar; validación antes de enviar; el botón publicar deshabilitado si no hay cambios; campos con límite. |
| H6 | Reconocer antes que recordar | Migas de pan, objetivo del reto visible mientras se trabaja, «Frecuentes», código generado a la vista, parámetros detectados en el simulador. |
| H7 | Flexibilidad | Atajos (Ctrl+S, Ctrl+Enter) que funcionan y se anuncian donde existen (y no donde no existen). |
| H8 | Minimalismo | Una acción primaria por pantalla; sin texto redundante; densidad adecuada en el panel lateral. |
| H9 | Reconocer y recuperarse de errores | Mensaje en lenguaje llano + qué hacer + ir al bloque que falló; esperado frente a obtenido en las pruebas. |
| H10 | Ayuda | Pistas progresivas, ayuda por bloque (tooltip), página «Acerca» con límites; estados vacíos que dicen qué hacer. |

## B. Identidad (20 pts)
| # | Prueba | Pts |
|---|---|---|
| B1 | **Logotipo tapado:** ¿se reconoce «bloques → servicio web» en portada, editor y retos? | 6 |
| B2 | Paleta del original con roles (turquesa marca, naranja acción, rojo/amarillo del logo, azul franja); no un gris neutro genérico. | 6 |
| B3 | **Prueba de intercambio:** ¿podría ser cualquier SaaS cambiando el logo? Si sí, pierde puntos. | 4 |
| B4 | Bloques de Blockly integrados con el sistema (tipografía, colores de categoría con contraste, cajón legible, categoría seleccionada legible). | 4 |

## C. UI y accesibilidad (30 pts)
| # | Prueba | Pts |
|---|---|---|
| C1 | **Contraste medido** con `docs/design/contrast-audit.js` en cada pantalla y estado (diálogos, resultados de prueba, badges, consola, bloques de la portada). 0 fallos. | 8 |
| C2 | Botones: primario, marca, secundario, peligro, fantasma y deshabilitado consistentes en forma, altura, foco y estados. | 6 |
| C3 | Responsive: 1440, 1024, 768 y 390 px sin desbordes; el editor es usable en 390 (bloques arriba, panel abajo). | 6 |
| C4 | Teclado: foco visible y orden lógico; diálogos atrapan foco y cierran con Esc; menú «⋯» navegable con flechas; objetivos ≥ 44 px (36 en barras densas). | 6 |
| C5 | Estados: carga, vacío, error y éxito diseñados. | 4 |

## D. Contra el «AI slop» (10 pts)
| # | Prueba | Pts |
|---|---|---|
| D1 | Sin emojis, sin degradados decorativos fuera de la portada, sin sombras difusas por defecto, sin íconos de adorno. | 5 |
| D2 | Copy con datos concretos (minutos, códigos de estado, nombres de bloques), sin superlativos ni frases de plantilla. | 5 |

## Pantallas a revisar
`/`, `/aprender` (sin y con progreso, con grupo), `/aprender/:id` (vacío, con fallos, resuelto, con pistas, con solución), editor `/proyectos/:pid/servicios/:sid` (vacío, con bloques, con error en ejecución, publicado con y sin cambios), `/proyectos` (vacío y con proyectos), `/s/:sid` (GET y POST, inexistente), `/docente` (invitado y con Google), `/docente/:gid` (vacío y con estudiantes), `/unirse/:codigo` (válido e inválido), `/investigacion`, `/acerca`, 404, diálogo de cuenta, diálogos de crear/renombrar/mover/eliminar, ES y EN.

## Procedimiento
1. **Diseñador** aplica cambios y registra qué tocó.
2. **Crítico** recorre todas las pantallas, corre el script de contraste, captura evidencia y entrega: puntaje por criterio, hallazgos P0–P3 y qué intentará romper después.
3. **Diseñador** corrige solo lo señalado.
4. Se repite; el crítico busca algo nuevo cada ronda. Cada ronda queda en `docs/design/iterations.md`.
