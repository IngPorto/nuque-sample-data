# ADR-0007: Lenguaje de bloques

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Decisión

**Bloques propios** (`src/blocks/definitions.ts`, textos en `messages.ts` para ES y EN):

| Categoría | Bloques | JavaScript |
|---|---|---|
| Web (petición) | parámetro de la URL · campo del cuerpo · cabecera · IP del cliente · método | `(req.query["x"] ?? '')`, `req.body?.["x"]`, `(req.get("x") ?? '')`, `req.ip`, `req.method` |
| Web (respuesta) | responder con · responder JSON · código de estado (200, 201, 400, 404, 500) · tipo de respuesta · redirigir a | `res.send()`, `res.json()`, `res.status()`, `res.type()`, `res.redirect()` |
| Depurar | mostrar en consola | `console.log()` |
| Objetos | objeto vacío · en X poner clave = valor · campo de · tiene el campo · cantidad de campos | `{}`, `x[k] = v`, `o?.[k]`, `(k in Object(o))`, `Object.keys(Object(o)).length` |
| Matemáticas | a número | `Number(x)` |

**Correcciones respecto a 2019:**
- La IP ya no genera `req.ip;` dentro de una expresión.
- Leer un campo de un objeto pasa a ser un bloque de valor, con notación de corchetes.
- Los objetos y la cantidad de campos aceptan cualquier valor.
- Se retiran del cajón los bloques que no tienen sentido en un servidor (`text_print`, `text_prompt`).

**Un parámetro ausente vale `''`.** Así comparar y unir textos no falla mientras alguien aprende. Un campo ausente del cuerpo da `undefined`, a propósito: el reto 6 enseña a validarlo.

**Cajón** (`toolbox.ts`):
- Web va primero.
- Hay un «si / sino» ya armado, porque en la prueba de la tesis no se encontraba el «sino».
- La categoría **Frecuentes** se arma con los bloques que más usa la persona, contados en `localStorage`.
- Los retos limitan las categorías visibles.

**Tema y colores:**
- Renderizador `zelos`, con piezas grandes que facilitan el arrastre.
- Nueve colores de categoría con texto blanco ≥ 4,5:1 (en la tesis se pidió más contraste).
- La categoría seleccionada se rotula en blanco.
- Los recursos de Blockly (`media`) se sirven desde `/blockly-media/`, sin sonidos.

**Consejos de buenas prácticas** (`analyze`): área vacía, servicio sin respuesta, varias pilas sueltas, hueco vacío en un bloque propio, datos de la petición sin validar y código de estado después de responder. La tesis pedía que la herramienta recomendara buenas prácticas.

**Serialización** con el formato JSON de Blockly, que sustituye al XML de 2019. No se migran los archivos antiguos: no hay datos de usuarios que conservar.

## Consecuencias

- Cada bloque muestra su equivalente en JavaScript, el mismo que se escribiría en Express (ADR-0002).
- Para agregar un bloque hay que tocar la definición, el generador, los textos ES/EN y el cajón, y añadir una prueba si un reto lo usa.
