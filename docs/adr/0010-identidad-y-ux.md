# ADR-0010: Identidad visual y UX guiada por las heurísticas de Nielsen

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Identidad conservada del original

- **Logotipo:** las piezas roja `#CA4733` y amarilla `#EBBA2D` que forman una nube. Los trazados vectoriales salen de la capa vectorial del SVG de 2019, sin las imágenes raster que traía incrustadas (`src/components/Logo.tsx`, `public/favicon.svg`).
- **Paleta:**
  - turquesa de la tipografía: `#4DA9B1` como relleno, `#007a80` para texto (5,1:1);
  - naranja de «Empieza gratis»: `#d85232` pasa a `#c24a2c` para texto blanco (4,9:1);
  - franja azul `#3f6ba9`;
  - gris de la barra lateral `#ebedf1`;
  - degradado de portada `#0099b0 → #69b893`, solo en la portada y con texto oscuro (≥ 4,7:1).
- **Roboto**, la fuente de la interfaz original (ADR-0012).
- **Estructura de la segunda propuesta de la tesis:** barra lateral de proyectos y tarjetas de servicio. El editor tiene el cajón y el área de bloques a la izquierda, y a la derecha un panel con Probar, JavaScript y Consejos.

## Heurísticas → decisiones verificables

| Heurística | Cómo se cumple |
|---|---|
| 1 Estado del sistema | «Guardado / Guardando / Cambios sin guardar / No se pudo guardar»; «Publicado» frente a «Hay cambios sin publicar»; N de M pruebas pasan; progreso de la ruta. |
| 2 Lenguaje del usuario | Bloques y mensajes en lenguaje llano; la jerga técnica queda en la pestaña JavaScript. |
| 3 Control y libertad | Ctrl+Z en Blockly; la versión publicada es independiente de la de edición; retirar la publicación; salir de un grupo; botón «atrás» real. |
| 4 Consistencia | Un solo sistema de botones (primario naranja, marca turquesa, secundario, peligro, fantasma); mismos verbos en todas las vistas. |
| 5 Prevención de errores | Confirmación al eliminar, al ver la solución y al vaciar el área; «Publicar» deshabilitado sin cambios; validación con foco en el primer campo inválido; aviso al cerrar con cambios. |
| 6 Reconocer antes que recordar | Migas de pan, objetivo visible junto a los bloques, «Frecuentes», parámetros detectados en el simulador. |
| 7 Flexibilidad | Ctrl+S guarda y Ctrl+Enter prueba o comprueba, anunciados solo donde funcionan. |
| 8 Minimalismo | Una acción primaria por pantalla; el cajón se reduce en los retos. |
| 9 Errores | Mensaje llano + qué hacer + «Ver el bloque donde falló»; esperado frente a obtenido. |
| 10 Ayuda | Tooltips por bloque, tres pistas, estados vacíos con la siguiente acción, `/acerca` con los límites. |

## Patrones

- Divulgación progresiva: pistas por niveles, solución al final.
- Estados vacíos con una acción.
- Tarjetas que se pueden pulsar completas (la tesis lo encontró como defecto) con un menú «⋯» accesible por teclado.
- Diálogos accesibles: foco atrapado, Esc, foco que vuelve al elemento que los abrió.
- Objetivos ≥ 44 px (36 en barras densas).

La skill «impeccable» no está instalada en este entorno. Como en Tabica, sus criterios (jerarquía, ritmo, contraste, cero «AI slop») se aplican mediante la rúbrica adversarial (ADR-0015).
