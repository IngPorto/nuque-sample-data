# Rondas de diseño (Nuque)

Registro del proceso adversarial descrito en `adversarial-criteria.md`.

## Ronda 0 · recorrido del autor (antes del crítico)
- Botón de menú móvil visible en escritorio (`.btn` pisaba `display:none`) → regla `.btn.menu-toggle`.
- La cabecera desaparecía mientras cargaban las vistas perezosas → `Suspense` dentro del `Layout`.
- Categoría seleccionada del cajón con texto oscuro sobre su color → etiqueta blanca.
- Bloques sombra (valores por defecto) con comillas blancas sobre un tono demasiado claro → `colourSecondary` menos aclarado.
- Área vacía decía «sin consejos: el servicio responde» → consejo `empty` que dice qué hacer.
- Cinco tarjetas idénticas «sin respuesta» al comprobar → una sola tarjeta y «lo mismo ocurre en las N pruebas».
- «Publicado» seguía como botón primario activo sin cambios → deshabilitado con explicación.
- Pie de página flotando a media pantalla → `#root` en columna flexible.
- «1 estudiantes» → plurales con `count()`.
- Atajo «Ctrl+Enter» anunciado donde no existía (página pública, simulador del reto) → solo donde funciona.
- El código del servicio podía falsificar la respuesta con `postMessage` → retirado del ámbito del Worker.

## Ronda 1 · crítico
Recorrido en Chrome (1440 px; 390 px con iframe de 390 px porque la ventana no admitió redimensionar), ES y EN, cuenta Google simulada `profe.prueba@example.com` (127.0.0.1) e invitado (localhost:5200). `contrast-audit.js` corrido en cada pantalla y estado; texto SVG de Blockly medido aparte (0 fallos en bloques).

**Puntaje: 69/100 → RECHAZADA** (4 P0, 3 P1).
| Criterio | Pts | Criterio | Pts |
|---|---|---|---|
| H1 Estado | 2/4 | B1 Logo tapado | 5/6 |
| H2 Lenguaje | 3/4 | B2 Paleta | 5/6 |
| H3 Control | 3,5/4 | B3 Intercambio | 3/4 |
| H4 Consistencia | 2,5/4 | B4 Blockly | 3,5/4 |
| H5 Prevención | 2/4 | C1 Contraste | 2/8 |
| H6 Reconocer | 3/4 | C2 Botones | 3,5/6 |
| H7 Flexibilidad | 3,5/4 | C3 Responsive | 3,5/6 |
| H8 Minimalismo | 3/4 | C4 Teclado | 4,5/6 |
| H9 Errores | 3/4 | C5 Estados | 1,5/4 |
| H10 Ayuda | 3,5/4 | D1 / D2 | 4,5/5 · 4,5/5 |

### P0
1. **Abrir un reto borra el progreso resuelto** · `/aprender/saludo`. Si la primera instantánea de `watchProgress` llega vacía o con error, el reto se abre con el área vacía, sin «Resuelto» y sin pistas, y esa vista se guarda. Evidencia en el emulador: `users/{uid}/progress/saludo` pasó de `solved` (con bloques) a `status: "started"`, `workspace: "{}"` (`updateTime 23:27:43Z`), solo por abrir la página, sin tocar nada. Causa: `watchProgress` llama a `cb({})` en el error, el `first` fija `initial = ''`, y `write()` parte de `stateRef = null` (status `'started'`). Criterio: flujo roto, H5. Se espera: distinguir carga/error (`metadata.fromCache`, callback de error → estado de error), no escribir antes de tener datos del servidor y no degradar nunca `solved`.
2. **«Siguiente reto: …» ilegible** · tarjeta «Reto resuelto». Mide 1,76:1 (texto `rgb(31,86,56)` sobre `#c24a2c`). `.notice a { color: inherit }` (0,1,1) gana a `.btn-primary`. C1. Se espera `.notice a:not(.btn)`.
3. **`.kbd-hint` «Ctrl+Enter» bajo AA**. Mide 4,16:1 en «Probar» (editor, ES y EN) y 3,96:1 en «Comprobar» (reto), por `opacity: .85` a 12,5 px. C1. Se espera opacidad 1 o un color propio.
4. **Contenido tapado a 390 px** · editor. Al desplazar la página, el cajón de Blockly (`.blocklyToolbox`, absolute, z-index 70) pasa por encima de la cabecera sticky (`.topbar`, z-index 30) y tapa el logo y la barra. C3. Se espera que la cabecera quede por encima (o aislar el área de bloques con `isolation`/`overflow`).

### P1
1. **La carga se presenta como dato real** (H1/C5). En `/aprender` se ve «0 of 8 challenges solved» con «Start the first challenge» antes de que cargue el progreso (luego pasa a 2 de 8). En `/aprender/saludo`, «Preparing the challenge…» se queda indefinidamente cuando Firestore no responde (`Could not reach Cloud Firestore backend`), sin error ni reintento. Se espera un esqueleto de carga y un estado de error con «Reintentar».
2. **«Cambios sin guardar» → «Guardando…» al abrir el editor sin tocar nada**. Visto 3 veces (ES y EN); una vez «Guardando…» duró más de 60 s. Es una escritura espuria y el estado no es fiable (H1). Se espera ignorar los eventos de carga de Blockly y comparar con lo guardado.
3. **Peligro inconsistente** (H4/C2). «Retirar» a un estudiante confirma con `btn-primary` (naranja); «Eliminar grupo» y «Eliminar» servicio usan `btn-danger`. Además, `danger #b23a28` frente a `primary #c24a2c` apenas se distinguen. Se espera `btn-danger` en toda acción destructiva y un rojo claramente distinto del naranja de acción.

### P2
- La palabra «nuque» del logo es `#1f8b93`, con 4,06:1 sobre blanco. El brief pide `#007a80` para texto. WCAG exime los logotipos, pero contradice la identidad (B2).
- El selector ES/EN mide 32 px de alto (< 36 en barra densa) (C4).
- Un código inválido en «¿Tu docente te dio un código?» lleva a la página completa `/unirse/AB1ZZZ` y se pierde lo escrito. Se espera el error en línea junto al campo (H9).
- La solución de referencia de «saludo» dispara el consejo «Usas datos de la petición pero no los validas» (H9/H10).
- En el editor se muestran a la vez «El servicio falló» y «200 OK · (respuesta vacía)» (dos «responder con» + ciclo infinito) (H1/H9).
- `/s/:sid` le muestra al visitante «Usa «mostrar en consola» para ver valores aquí», una instrucción pensada para el autor (H2/H8).
- Las etiquetas ARIA de Blockly están en inglés con la interfaz en ES: «Edit text: Hola», «Trash, currently empty», «Zoom in» (H2/B4).
- A 390 px, el bloque del editor queda bajo la papelera y recortado en el borde (C3).
- El estudiante ve el correo del docente («Estás en … · profe.prueba@example.com»). Hay que revisar si es coherente con el discurso de privacidad.
- Tras resolver un reto y recargar, no queda ninguna acción «Siguiente reto». Ver la solución desbloquea las 3 pistas de golpe.
- En el formulario de código de `/aprender`, el botón «Unirme» está desalineado con el campo (alineado con campo + ayuda).
- Los estados vacíos (`/proyectos`, `/docente`, errores) usan el logotipo como ilustración y no muestran bloques ni peticiones (B1).

### P3
- El menú «⋯» no responde a Home/End.
- `/s/inexistente` y `/unirse/<inválido>` no tienen pie de página; el 404 sí.
- Sombra difusa `0 16px 40px` en `.hero-figure` (en la portada, pero difusa).
- Hay «Probar a mano» en la cabecera y «Probar» en la pestaña: dos controles para lo mismo.
- La insignia «Resuelto» desplaza la cabecera del reto unos 4 px.
- Los campos miden 47 px y los botones 44 px.
- Las tres tarjetas numeradas «Arma/Prueba/Publica» siguen un patrón de plantilla (B3).

### No cubierto y próxima ronda
Faltaron 768/1024 px, `/docente/:gid` vacío, el docente invitado a 390 px, el flujo real de publicar/retirar y un servicio POST público. En la próxima ronda intentaré romper: el modo sin conexión (DevTools offline) en reto, editor y docente; nombres de 80 caracteres en proyecto, servicio y grupo; el orden de tabulación dentro de Blockly; publicar → editar → retirar; y repetir la prueba de pérdida de progreso abriendo el mismo reto en dos pestañas.

## Ronda 1 · correcciones del diseñador
- **P0-1** El progreso ya no se degrada: `watchProgress` solo entrega datos confirmados por el servidor, y los errores van aparte. El reto muestra «No se pudo cargar tu progreso» con «Reintentar», y también si en 12 s no hay respuesta. Sin datos no se escribe nada.
- **P0-2** `.notice a:not(.btn)`: el botón «Siguiente reto» dentro de la tarjeta de éxito conserva su texto blanco.
- **P0-3** `.kbd-hint` sin opacidad: «Ctrl+Enter» con el mismo contraste que el botón.
- **P0-4** `.workbench` con `isolation: isolate`: el cajón de Blockly ya no tapa la cabecera a 390 px.
- **P1-1** `/aprender` dice «Cargando tu progreso…» y oculta la acción principal hasta saber el progreso real.
- **P1-2** La carga inicial del área se hace con los eventos de Blockly desactivados: abrir un servicio ya no lo marca como modificado.
- **P1-3** «Retirar» estudiante confirma con `btn-danger`. El peligro pasa a `#962f20`, claramente más oscuro que el naranja primario `#c24a2c`.
- **P2**
  - La palabra «nuque» usa `var(--brand)`.
  - ES/EN mide 36 px.
  - El código de grupo inválido se valida en línea, sin salir de la página.
  - El consejo de validación aplica solo a datos del cuerpo (POST).
  - La página pública no muestra la consola vacía a visitantes.
  - El docente aparece con su nombre, nunca con su correo.
  - Tras resolver, la cabecera ofrece «Siguiente reto».
  - Ver la solución ya no destapa las pistas: se registra como pistas + 4.
- **P3** Pie de página en «servicio no publicado» y «código inválido».

## Ronda 2 · crítico
Recorrido en Chrome con la cuenta Google simulada `critic2.teacher@example.com` (127.0.0.1:5200, emuladores). La ventana no admitió redimensionar (siguió en 1218 px), así que 390, 768 y 1024 px se midieron con iframes de ese ancho. Hice pruebas en ES y EN. Corrí `contrast-audit.js` en reto (fallido, resuelto y diálogo), editor (vacío, POST con bloques, publicado, con cambios sin publicar, diálogo de publicar), `/s/:sid` (POST, resultado), `/docente/:gid` vacío y `/aprender` (390, 768, 1024): **0 fallos**. Para simular la falta de conexión bloqueé en la página el XHR y el fetch hacia `:8080`. Para preparar el progreso usé la REST del emulador. No hubo errores de consola.

**Puntaje: 82,5/100 → RECHAZADA** (1 P0, 2 P1).
| Criterio | Pts | Criterio | Pts |
|---|---|---|---|
| H1 Estado | 2,5/4 | B1 Logo tapado | 5/6 |
| H2 Lenguaje | 3,5/4 | B2 Paleta | 5,5/6 |
| H3 Control | 3,5/4 | B3 Intercambio | 3/4 |
| H4 Consistencia | 3,5/4 | B4 Blockly | 3,5/4 |
| H5 Prevención | 2/4 | C1 Contraste | 8/8 |
| H6 Reconocer | 3,5/4 | C2 Botones | 5/6 |
| H7 Flexibilidad | 3,5/4 | C3 Responsive | 4,5/6 |
| H8 Minimalismo | 3/4 | C4 Teclado | 5/6 |
| H9 Errores | 3/4 | C5 Estados | 2,5/4 |
| H10 Ayuda | 3,5/4 | D1 / D2 | 4,5/5 · 4,5/5 |

### Verificación de la Ronda 1
- **P0-1 · NO corregido.** Ya no se degrada por la primera instantánea, pero sigue degradándose por otra vía (ver P0 nuevo).
- **P0-2 · corregido.** «Siguiente reto: Decide según un valor» en la tarjeta de éxito: 0 fallos de contraste.
- **P0-3 · corregido.** `.kbd-hint` con opacidad 1 y texto `#fff`: 0 fallos de contraste.
- **P0-4 · corregido.** A 390 px, desplazado 260 px, `elementFromPoint` en la franja superior devuelve `.topbar` en los 4 puntos medidos.
- **P1-1 · corregido a medias.** El reto sin conexión pasa a «Could not load your progress» con «Retry» a los 12 s. El mensaje es falso (ver P0) y la vista de error no muestra título ni migas del reto.
- **P1-2 · corregido.** Abrir el editor deja «Guardado» durante 6 s sin escrituras. Cambiar ES↔EN tampoco lo marca como modificado.
- **P1-3 · corregido.** Retirar estudiante, retirar publicación, eliminar grupo y eliminar proyecto o servicio usan `danger` (`--red #962f20`).
- **P2 corregidos:** «nuque» en `rgb(0,122,128)`, ES/EN de 36 px, código inválido en línea (alineado), pie en «no publicado» y consola oculta al visitante.
- **P2 vigentes:** etiquetas ARIA de Blockly en inglés, bloque recortado en el borde a 390 y 1024 px, estados vacíos con el logo.

### P0
1. **El progreso resuelto se sigue borrando** · `/aprender/saludo`. Hay tres reproducciones en el emulador, con `users/{uid}/progress/saludo` en `solved` al empezar cada una:
   - (a) Navegación SPA `/` → `/aprender` → «Saluda por nombre»: el documento quedó `status:"started", attempts:0, timeMs:0` (`updateTime 03:33:37Z`).
   - (b) Con el reto resuelto abierto en una pestaña, abrir el mismo reto en una segunda pestaña lo pasó a `started` (`03:34:37Z`). La primera pestaña perdió en vivo la insignia «Resuelto» y siguió mostrando «Todas las pruebas pasan».
   - (c) Sin conexión: se abre el reto, aparece «Nothing was saved in the meantime, so what you already solved is not lost», se vuelve a «Learn» y se restablece la red. Se sincronizó `status:"started", timeMs:21232` (`03:40:29Z`), y `/aprender` pasó a «0 of 8 challenges solved» con «Greet by name · In progress».

   Causa: el efecto «guarda al salir» (`useEffect(() => () => write({}), [write])`) se ejecuta al desmontar, con StrictMode y cada vez que cambia la identidad de `write` (`profile?.groups`). Se ejecuta aunque `stateRef.current` siga en `null`, y `write` parte de `status:'started'`. La caché de Firestore encola esa escritura y la envía al reconectar. Criterio: flujo roto, H5 y H9 (el mensaje afirma algo falso). Se espera:
   - no escribir nunca mientras no haya llegado el progreso del servidor (un indicador `loaded` que compruebe tanto `write` como la limpieza);
   - no bajar nunca de `solved` a `started` (fusionar con `setDoc(..., {merge:true})` y conservar el estado, o validarlo en las reglas);
   - que la limpieza no dependa de `profile.groups`.

### P1
1. **«Guardando…» indefinido sin conexión** · editor `/proyectos/:pid/servicios/:sid`. Tras editar un campo sin red, la cabecera dijo «Saving…» durante más de 35 s, con «Save» deshabilitado y «Publish» activo, sin avisar de nada. Firestore usa caché en memoria (`initializeFirestore` sin `persistentLocalCache`), así que si se cierra la pestaña se pierde el cambio. Se recuperó al volver la red. Criterio: H1/C5. Se espera, a los pocos segundos, un estado «Sin conexión: tus cambios se guardarán al reconectar» y «Publicar» deshabilitado mientras haya escrituras pendientes.
2. **La vista del reto no refleja el estado real** · `/aprender/:id` con dos pestañas. En la pestaña A desaparece «Resuelto» mientras siguen visibles «Todas las pruebas pasan» y «Siguiente reto». La pestaña B abre con el área vacía aunque A tenga la solución guardada, porque B lee antes de que A guarde. Además, la última escritura sobrescribe el `workspace` de la otra sin aviso. Criterio: H1/H5. Se espera fusionar el estado (nunca degradarlo) y avisar de «Este reto está abierto en otra pestaña» o recargar el área cuando cambie en el servidor.

### P2
- El diálogo «Nuevo proyecto» o «Nuevo grupo» sigue abierto entre 3 y 6 s después de crear, con el botón deshabilitado y sin texto «Creando…», mientras detrás ya se ve el proyecto o grupo creado (`/proyectos`, `/docente`) (H1).
- Los nombres de 80 caracteres se truncan en silencio con `maxlength`: «…universidad XY» queda en «…universidad» y «…semestre 2026» en «…semestre 2». No hay contador ni aviso (H5).
- El nombre del servicio o grupo aparece dos veces: como último elemento de las migas y como H1. Con nombres largos, la cabecera del editor ocupa 268 px a 768 px (36 % de la altura). Las «›» de las migas quedan solas en una línea y, después de publicar, «Guardado» baja a una tercera línea (H8/C3).
- A 768 px, el editor apila el área de bloques encima del panel: «Probar» empieza en y=755, fuera de la pantalla. A 1024 y 390 px, el bloque guardado en x=444 queda cortado por el borde derecho («respond with body fiel…»). Se espera ajustar el zoom al contenido al cargar (C3).
- «Retirar publicación» solo está en «Ajustes» (o en el diálogo que aparece justo después de publicar), y «Publicado» es un botón deshabilitado que no lleva a ninguna parte (H3/H6).
- Una página `/s/:sid` ya abierta sigue diciendo «Publicado hace 50 segundos» y responde «200 OK» después de retirar la publicación (H1).
- La etiqueta ARIA del bloque dice «responder con, “, Hola, ”, has…» cuando su entrada contiene «campo nombre del cuerpo»: lee la sombra y no el bloque conectado, y está en inglés (B4/H2).
- `/docente` vacío: «+ Nuevo grupo» y «Crear el primero» son dos botones primarios para la misma acción (H8).
- En EN, la ayuda del cuerpo dice «Numbers go without quotes: {"cantidad": 3}», con la clave en español (H2).
- La vista de error del reto («No se pudo cargar tu progreso») ocupa toda la página sin título, migas ni pie: no se sabe qué reto falló.

### P3
- Las pestañas Probar/JavaScript/Consejos son tres paradas de Tab (no hay tabindex itinerante con flechas).
- El dueño que abre su `/s/:sid` no publicado ve «Conocer Nuque» y ningún enlace «Editar en Nuque».
- En `/proyectos/:pid`, el botón naranja es «Nuevo proyecto», aunque la acción principal de la página es «Nuevo servicio» (tarjeta punteada).
- El reto resuelto ofrece «Siguiente reto» dos veces (enlace en la cabecera y botón en la tarjeta).

### Próxima ronda
Repetiré las tres reproducciones de pérdida de progreso (SPA, dos pestañas y sin conexión) y también con un estudiante unido a un grupo, para ver qué refleja el docente. Probaré el editor sin conexión con cierre de pestaña, eliminar un proyecto con servicios publicados y el orden de foco dentro del cajón de Blockly con teclado. El docente invitado a 390 px sigue sin cubrir.

## Ronda 2 · correcciones del diseñador
- **P0 (progreso borrado) en tres niveles:**
  - **Cliente.** No se escribe nada hasta recibir el progreso confirmado por el servidor (`loadedRef`). El guardado al salir corre una sola vez al desmontar y ya no depende de los grupos del perfil.
  - **Guardado.** `saveProgress` es una transacción que fusiona con el servidor (`mergeProgress`). Los contadores nunca bajan y un reto resuelto conserva su estado, su tiempo y su fecha. Sin conexión, la transacción falla y no queda nada en cola.
  - **Reglas.** El servidor rechaza bajar de `solved` a `started`.
  - **Pruebas:** `tests/progress.test.ts` (3) y un caso nuevo en las reglas (17 en total).
- **P1 sin conexión en el editor:** el estado pasa a «Sin conexión: se guardará al reconectar» y «Publicar» se deshabilita sin conexión o mientras guarda.
- **P1 dos pestañas:** al fusionar en el servidor, ninguna pestaña deshace el «Resuelto» de la otra y la insignia llega en vivo por el listener. El área de bloques sigue siendo «gana el último que guarda»: queda documentado como límite.
- **P2:**
  - Las migas ya no repiten el título, así que la cabecera del editor ocupa menos.
  - El área se ajusta al contenido al abrir, con zoom entre 0,5 y 0,9.
  - «Retirar» queda visible en la barra cuando el servicio está publicado.
  - Los diálogos muestran «Creando…» o «Guardando…».
  - En `/docente` vacío, la acción del estado vacío es secundaria.
  - El error de carga de un reto muestra su título y vuelve a «Aprender».

## Ronda 3 · crítico
Recorrido en Chrome con la cuenta Google simulada `critic3.teacher@example.com` (uid `Ns8Sqa8u…`, 127.0.0.1:5200, emuladores). Medí 390, 768, 1024 y 1440 px con iframes de ese ancho, en ES y EN (rutas `/`, `/aprender`, `/aprender/:id`, `/proyectos`, `/proyectos/:pid`, editor, `/s/:sid`, `/docente`, `/docente/:gid`, `/investigacion`, `/acerca`, 404 y `/unirse/:codigo`). `contrast-audit.js` dio **0 fallos**, salvo el texto sobre el degradado de la portada, que el script no puede medir. Lo revisé a mano: texto `#0c1f24` sobre `#0099b0`→`#69b893`, ≥ 5:1. Tampoco hubo desbordes de página ni errores de consola. Para simular la falta de conexión bloqueé en la página el XHR y el fetch hacia `:8080`, y en el editor disparé además el evento `offline`. Leí los documentos con la REST del emulador. Durante el barrido EN la sesión pasó sola a «Invitado» (usuario anónimo nuevo, `JfVRHRGU…`). La app solo cierra sesión con «Salir» o «Eliminar cuenta», y la cuenta seguía en el emulador, así que lo atribuyo a otra pestaña del mismo origen. Volví a entrar y repetí las rutas con sesión.

**Puntaje: 84/100 → RECHAZADA** (0 P0, 1 P1). Era la última ronda permitida, así que el P1 queda informado con su evidencia.
| Criterio | Pts | Criterio | Pts |
|---|---|---|---|
| H1 Estado | 2,5/4 | B1 Logo tapado | 5/6 |
| H2 Lenguaje | 3,5/4 | B2 Paleta | 5,5/6 |
| H3 Control | 3,5/4 | B3 Intercambio | 3/4 |
| H4 Consistencia | 3,5/4 | B4 Blockly | 3,5/4 |
| H5 Prevención | 3/4 | C1 Contraste | 8/8 |
| H6 Reconocer | 3,5/4 | C2 Botones | 5/6 |
| H7 Flexibilidad | 3,5/4 | C3 Responsive | 4,5/6 |
| H8 Minimalismo | 3/4 | C4 Teclado | 5/6 |
| H9 Errores | 3/4 | C5 Estados | 3/4 |
| H10 Ayuda | 3,5/4 | D1 / D2 | 4,5/5 · 4,5/5 |

### Verificación de la Ronda 2
- **P0 (progreso borrado) · corregido.** `users/{uid}/progress/saludo` empezó cada prueba en `solved` (`attempts 3`, `timeMs 40586`, `solvedAt 1796271445826`).
  - (a) Navegación SPA `/` → «Learn» → «2. Greet by name» → migas «Learn»: sigue en `solved` y con el mismo `timeMs`. Hubo una escritura (`04:19:56Z`), pero fusionada.
  - (b) Dos pestañas: las dos muestran «Solved». Tras guardar en B (`04:20:28Z`) y luego en A (`04:20:41Z`), el estado sigue en `solved`.
  - (c) Sin conexión: se abre el reto, a los 12 s aparece el error **con el título** «Greet by name», se vuelve a «Learn» y se restablece la red. El documento no cambia (`updateTime 04:20:41Z`) y `/aprender` sigue en «1 of 8 · Solved · 41 s».
  - Con grupo: el miembro `groups/g5700…/members/Ns8S…` refleja `saludo: solved` después de abrir el reto y salir. El docente ve «Resuelto · 41 s · 3 comprob. · vio la solución».
- **P1 editor sin conexión · corregido a medias.** Con el evento `offline`: «Offline: will save when back online» (clase `error`) y «Publicar» deshabilitado. Al volver la red pasa a «Guardado», y la REST confirma «Pedido recibido». Quedan dos huecos, que paso a P2 (abajo).
- **P1 dos pestañas · corregido en el estado, no en el área.** La insignia ya no se pierde. El `workspace` sigue siendo «gana el último que guarda», sin aviso (P2, límite documentado).
- **P2 corregidos:**
  - Migas sin repetir el título.
  - «Retirar» y «Ver publicado» en la barra.
  - Diálogos con «Creando…». El grupo se creó y abrió en menos de 1 s.
  - `/docente` vacío con la acción secundaria.
  - Vista de error del reto con su título.
  - El dueño ve «Editar en Nuque» en `/s/:sid`.
- **P2 vigentes:**
  - ARIA de Blockly en inglés con la interfaz en ES («Blocks workspace.», «Edit text: …», «Trash, currently empty», «Zoom out»).
  - Ayuda EN «Numbers go without quotes: {"cantidad": 3}».
  - Sin contador en los nombres de 80 caracteres (`maxlength=80`).
  - `/s/:sid` sigue sin actualizarse tras retirar la publicación (`getPublished` es de una sola lectura).
  - A 768 px, «Probar» del editor empieza en y=944 con 740 px de alto.

### P1
1. **Resolver un reto sin conexión muestra «Reto resuelto», pero se pierde al salir. Después, la app afirma que no se perdió nada** · `/aprender/hola-mundo`. Pasos:
   - Online: 2 comprobaciones fallidas y «Ver la solución». El servidor queda en `started, attempts 2, hints 4` (`04:23:02Z`).
   - Sin red: «Check» muestra «Solved», «All tests pass», «Challenge solved · Time: 27 s · checks: 3» y «Next challenge».
   - Se pulsa «Next challenge: Greet by name». El reto siguiente dice «Could not load your progress. Nothing was saved in the meantime, so what you already solved is not lost».
   - Se restablece la red y se vuelve a «Learn». `hola-mundo` sigue en `started` (`updateTime 04:23:02Z` sin cambios) y `/aprender` muestra «Hello, world · In progress».

   El reto resuelto se perdió en silencio. El reto no tiene indicador de guardado: `saveProgress` falla sin conexión y `write` traga el error con `.catch(() => undefined)`. Tampoco hay reintento ni aviso al salir. Criterio: H1/H9 (estado falso y mensaje que asegura lo contrario). Se espera:
   - un estado de guardado en el reto («Sin conexión: tu resultado se guardará al reconectar», o el error);
   - reintentar la escritura pendiente al volver la red (o guardar en `persistentLocalCache`);
   - avisar con `beforeunload` o en la navegación si queda una escritura sin confirmar;
   - corregir el texto del error para que no prometa algo que no comprueba.

### P2
- **Editor: la promesa «se guardará al reconectar» no se cumple si se cierra la pestaña.** Mientras la escritura está pendiente, `dirtyRef` vale `false` porque `persist` lo limpia antes de esperar. Medido sin conexión con «Offline: will save when back online» a la vista: un `beforeunload` sintético dio `defaultPrevented=false`. Si se cierra la pestaña, el cambio se pierde sin aviso (la caché es en memoria). Además, si la red falla sin el evento `offline` (Wi-Fi sin salida o servidor caído), el estado se queda en «Saving…» más de 30 s sin explicación y «Publish» deshabilitado sin motivo visible (H1). Se espera mantener la marca de pendiente hasta que se confirme la escritura y añadir un límite de tiempo que pase a «Sin conexión».
- **El área de bloques del reto se sobrescribe entre pestañas sin aviso.** Se escribió «TAB-B» en B y se guardó (REST: `TAB-B`). Luego se pulsó Ctrl+S en A, que seguía mostrando «Hello,», y el servidor volvió a «Hello,» (`04:20:41Z`). B sigue mostrando «TAB-B» (H5).
- **Al cerrar con Esc el diálogo «Tu servicio está publicado», el foco va a `BODY`.** El botón que lo abrió («Publicado») queda deshabilitado (C4). Se espera devolver el foco a «Ver publicado» o al título.
- **A 390 px, la cabecera del editor publicado ocupa 4 filas**: migas en 2 líneas, título y dos filas de botones. «Retirar», una acción destructiva, queda primera en la segunda fila, junto a «Publicado» deshabilitado (C3/H8).
- **A 390 px, el ajuste al contenido deja el bloque sobre los controles de zoom.** El bloque ocupa x 85–360 sobre un área que termina en 373, y tapa el control «centrar» (`/aprender/saludo` y editor) (C3).
- **En `/docente/:gid`, «Hola, mundo» dice «En curso · 2 fallidas»** aunque el estudiante vio la solución (`hints 4`). «vio la solución» solo aparece en los retos resueltos (H1).

### P3
- «Show the solution» se sigue ofreciendo después de haber visto la solución.
- «Siguiente reto» aparece dos veces en el reto resuelto.
- La portada dice «Start the first challenge» a quien ya tiene retos resueltos.
- La tabla de `/docente/:gid` se desplaza en horizontal a 390 px (592 px de contenido en 323 de caja). El contenedor `.table-wrap` no se puede enfocar con el teclado ni tiene `aria-label`.
- El docente puede unirse a su propio grupo sin ningún aviso.
- En `/proyectos/:pid`, el botón naranja sigue siendo «Nuevo proyecto».

### Pendiente (fuera de rondas)
No queda ronda para verificar los arreglos. Al corregir el P1 hay que repetir la prueba: resolver sin red → salir → reconectar → leer el documento en la REST.

## Ronda 3 · correcciones del diseñador (sin nueva ronda del crítico)
La rúbrica permite como máximo 3 rondas. El P1 que quedó se corrigió después, pero **el crítico no lo volvió a verificar**.
- **P1, reto resuelto sin conexión:**
  - La escritura del progreso tiene un límite de 10 s y queda pendiente si falla.
  - La cabecera del reto muestra «Progreso sin guardar: se guardará al reconectar; no cierres la pestaña».
  - Se reintenta con el evento `online` y se avisa con `beforeunload` si se cierra con algo pendiente.
  - El mensaje de error de carga ya no promete lo que no comprueba.
- **P2, editor:**
  - La escritura sigue marcada como pendiente hasta que el servidor la confirma, y `beforeunload` avisa mientras tanto.
  - Si en 10 s no hay confirmación, el estado pasa a «Sin confirmar: revisa tu conexión y no cierres la pestaña».
- **P2, docente:** «vio la solución» también aparece en retos en curso.
- **Pendientes P2/P3** (registrados, no bloquean):
  - etiquetas ARIA de Blockly en inglés;
  - contador en nombres de 80 caracteres;
  - `/s/:sid` no se refresca solo tras retirar la publicación;
  - «Probar» bajo el pliegue a 768 px;
  - la cabecera del editor publicado ocupa 4 filas a 390 px;
  - el foco va a `BODY` al cerrar el diálogo de publicación;
  - «Siguiente reto» aparece dos veces;
  - el docente puede unirse a su propio grupo.

**Resultado:** 69 → 82,5 → 84/100. Los P0 se cerraron en las rondas 1 y 2, y el último P1 se corrigió fuera de ronda.

## Pendientes P2 de la ronda 3 · corregidos
- **ARIA de Blockly en español:** `src/blocks/a11y-es.ts` agrega 108 textos que `blockly/msg/es` no traduce (anuncios, huecos, papelera, área de trabajo).
- **Contador `n/80`** en los nombres de proyecto, servicio y grupo.
- **`/s/:sid` en vivo** (`watchPublished`): si el autor retira o actualiza la publicación, la página abierta lo refleja.
- **Editor entre 641 y 1100 px:** el panel «Probar» queda a la derecha (320 px). A 768 px ya no cae bajo el pliegue; una sola columna solo por debajo de 641 px.
- **Cabecera del editor a 390 px:** «Guardar» y «Ver publicado» solo con ícono (con `aria-label`), y «Retirar» al final y oculto en móvil (sigue en «Ajustes»).
- **Foco:** al cerrar un diálogo, si el botón que lo abrió quedó deshabilitado, el foco va al contenido principal en vez de a `BODY`.
- **Zoom al abrir:** se ajusta al contenido con un 20 % de margen, para que los bloques no queden bajo los controles.
- **«Siguiente reto»** aparece una sola vez.
- **Docente:** si abre el código de su propio grupo, se le ofrece ver el progreso en lugar de unirse.
- **Tabla de progreso:** se puede enfocar y tiene nombre accesible.
- **Ayuda en EN:** el ejemplo se presenta como ejemplo («e.g.»). Los nombres de campo de los retos siguen en español, como en la tesis (ADR-0011).

## Consejos nuevos (a raíz de un caso real)
Un programa para contar letras con «contar con i desde 0 hasta tamano» y «añadir 1 a i» dentro del ciclo devolvía 3 para «hola».
- `loop-var-modified`: avisa cuando se cambia la variable del ciclo dentro de «contar con». Hace saltar valores.
- `loop-direction`: explica que «contar con» incluye ambos extremos y cuenta hacia atrás si el inicio supera al final. Por eso el JavaScript generado compara inicio y final antes del ciclo (`if (0 > tamano) i_inc = -i_inc`). Para N repeticiones conviene «repetir N veces».
- Pruebas: `tests/loop-advice.test.ts`.

## Ronda 4 · crítico (verificación)
Ronda extra pedida por el usuario para verificar las correcciones posteriores a la ronda 3. Recorrí la app en Chrome con la cuenta Google simulada `critic4.teacher@example.com` (uid `8uNX4G2E…`, 127.0.0.1:5200, emuladores).
- **Sin conexión:** bloqueé en la página el XHR y el fetch hacia `:8080`. En unas pruebas disparé además `offline`/`online` y en otras no. Leí los documentos con la REST del emulador.
- **Ventana:** no se pudo redimensionar (`resize_window` no cambió `innerWidth`), así que medí 390, 768, 1024 y 1440 px con iframes.
- **Barrido de regresión:** 56 pantallas en ES y 48 en EN, con `contrast-audit.js` en cada una:
  - 0 fallos de contraste y 0 desbordes horizontales;
  - lo único no medible es el texto sobre el degradado de la portada, ya revisado a mano en la ronda 3;
  - también corrí el script en el reto fallido, con pista y resuelto, y en el editor con consejos y con el diálogo de publicar: 0 fallos;
  - no hubo errores de consola en el periodo registrado.
- **Datos de prueba creados:** el proyecto «Proyecto de la cuarta ronda…» (80 caracteres), el servicio `sab04c4a…` y el grupo `gc1bb995…` (código `K4RJRZ`). Además, un miembro ficticio `fakeStudent4` escrito con la REST.

**Puntaje: 84/100 → RECHAZADA** (1 P0, 1 P1).
| Criterio | Pts | Criterio | Pts |
|---|---|---|---|
| H1 Estado | 2,5/4 | B1 Logo tapado | 5/6 |
| H2 Lenguaje | 3,5/4 | B2 Paleta | 5,5/6 |
| H3 Control | 3/4 | B3 Intercambio | 3/4 |
| H4 Consistencia | 3,5/4 | B4 Blockly | 3,5/4 |
| H5 Prevención | 3/4 | C1 Contraste | 8/8 |
| H6 Reconocer | 3,5/4 | C2 Botones | 5/6 |
| H7 Flexibilidad | 3,5/4 | C3 Responsive | 5/6 |
| H8 Minimalismo | 3/4 | C4 Teclado | 5/6 |
| H9 Errores | 3/4 | C5 Estados | 3/4 |
| H10 Ayuda | 3,5/4 | D1 / D2 | 4,5/5 · 4,5/5 |

### Verificación de lo declarado como corregido
| Corrección | Resultado | Evidencia |
|---|---|---|
| P1 R3: reto resuelto sin conexión | **Parcial** | **Sin salir de la página funciona.** El aviso «Progreso sin guardar: se guardará al reconectar; no cierres la pestaña» aparece a los 10,25 s, y `beforeunload` da `defaultPrevented=true`. Con `online`, el aviso desaparece en 0,25 s y `progress/hola-mundo` queda `solved` (`attempts 3`, `solvedAt`, `05:55:53Z`).<br>**La reproducción exacta de la R3 sigue perdiendo el resultado** (ver P1). |
| Editor: `beforeunload` con escritura sin confirmar | Verificado | Sin red y sin el evento `offline`, `beforeunload` da `defaultPrevented=true`. |
| Editor: «Sin confirmar» a los 10 s | Verificado | Secuencia de estados: 0 ms «Guardado» → 200 ms «Cambios sin guardar» → 2 010 ms «Guardando…» → 12 047 ms «Sin confirmar: revisa tu conexión…» (clase `error`). Al volver la red pasa a «Guardado». Queda un hueco con «Publicar» (P2). |
| ARIA de Blockly en español | Parcial | Bloques, campos, papelera y área ya están en español («Editar cantidad a sumar, número: 1», «lista desplegable: Variable «i»», «Papelera, vacía»). Siguen en inglés los controles de zoom: «Zoom out», «Zoom in», «Reset zoom». El área anuncia «0 pilas de bloques» con una pila en pantalla (también en EN: «0 stacks of blocks»). |
| Contador n/80 | Verificado (P3) | Se ve «80/80» y «34/80» en grupo. El `<span class="hint">` no está enlazado con `aria-describedby`, así que el lector de pantalla no lo anuncia. |
| `/s/:sid` en vivo | Verificado | La página abierta respondía 9. Al pulsar «Retirar» en el editor pasa sola a «Este servicio no está publicado». |
| Editor a 768 px | Verificado | El panel queda a la derecha con 320 px; el botón «Probar» está en y=152 con 800 px de alto. |
| Cabecera del editor a 390 px | Verificado | Las acciones caben en una fila: Ajustes, Guardar (38 px, `aria-label`), Ver publicado (38 px) y Publicado. «Retirar» se oculta. La barra mide 159 px. |
| Foco al cerrar el diálogo de publicar | **No verificado** | El foco va a `BODY` en tres flujos: Esc tras «Publicar cambios», la X a 390 px y la confirmación de «Retirar». Causa: el botón pasa a «Publicado» deshabilitado **antes** de que se abra el diálogo, así que el foco ya cayó en `BODY`. El diálogo guarda `BODY` como origen, y el respaldo `#contenido` nunca se usa. |
| Zoom ajustado con margen | Parcial | Con el programa del ciclo, a 390 px el bloque «contar con» llega al borde derecho, queda bajo los controles «centrar» y «+» y se corta («de a 1»). El zoom mínimo de 0,5 impide que el ajuste funcione. A 768 px, los bloques quedan legibles por poco. |
| «Siguiente reto» una sola vez | Verificado | Tras resolver, solo aparece en la tarjeta. Tras recargar, solo en la cabecera. |
| Docente abre el código de su grupo | Verificado (con sesión) | Aparece «Este grupo es tuyo · Ver el progreso del grupo». Al abrir el enlace en frío, a veces la sesión se pierde antes de llegar ahí (ver P0). |
| Tabla de progreso enfocable | Verificado | `tabIndex=0`, `role=region`, `aria-label` «Tabla de progreso (se desplaza en horizontal)». |
| Ayuda EN del cuerpo | Parcial (aceptado) | «Numbers go without quotes, e.g. {"cantidad": 3}». La clave sigue en español, como decide ADR-0011. |
| Consejos `loop-var-modified` y `loop-direction` | Verificado (texto P2) | El programa del usuario responde **3** para `palabra=hola`. Salen los dos consejos (pestaña «Consejos 2»). «Ver» del primero resalta `chg_i` («añadir 1 a i»), y el del segundo resalta el ciclo. Quedan problemas de texto y de selección (abajo). |

### P0
1. **Abrir un enlace `/unirse/:código` en frío puede reemplazar la sesión de Google por una cuenta anónima nueva** · `/unirse/K4RJRZ`.
   - **Reproducciones:** ocurrió 2 de unas 6 cargas.
     - Con `critic4` dentro, el emulador de Auth creó el usuario anónimo `iNzgdU9y…` a las `06:04:23Z`, segundos después de abrir el enlace. Después creó `68X6Qv…`. IndexedDB quedó solo con el anónimo.
     - Al recargar, la cabecera dice «Invitado» y el **dueño del grupo** ve el formulario «Unirme al grupo» de su propio grupo.
   - **Causa:** `ensureUser()` (`src/firebase/auth.tsx`) consulta `auth.currentUser` antes de que Firebase restaure la sesión persistida, y `JoinGroup` lo llama al montar. Por eso se ejecuta `signInAnonymously`.
   - **Efecto:** un estudiante con cuenta de Google que abre el enlace del docente se une con una cuenta descartable. El docente lo ve sin progreso y, al volver a entrar con Google, el estudiante ya no está en el grupo. Es probablemente el «Invitado» espontáneo que se vio en la ronda 3.
   - **Criterio:** flujo roto, H3 y H5.
   - **Se espera:** `await auth.authStateReady()` (o esperar a `ready`) antes de decidir si crear un usuario anónimo.

### P1
1. **El reto resuelto sin conexión se sigue perdiendo si se sale con la navegación de la app** · `/aprender/hola-mundo`. Es la reproducción exacta de la R3:
   - Online: 2 comprobaciones fallidas y «Ver la solución». El servidor queda en `started`, `attempts 2`, `hints 4` (`05:51:59Z`).
   - Sin red: «Comprobar» muestra «Reto resuelto · 44 s · comprobaciones: 3» y el aviso «Progreso sin guardar…».
   - Se pulsa «Siguiente reto: Saluda por nombre». En la página nueva no hay aviso, y `beforeunload` da `defaultPrevented=false`.
   - Se restablece la red. `/aprender/saludo` se recupera solo, pero `hola-mundo` sigue `started` (`updateTime 05:51:59Z` sin cambios), y `/aprender` muestra «0 de 8 retos resueltos · Hola, mundo · En curso».

   **Causa:** `pendingRef` y los listeners `online`/`beforeunload` viven en `ChallengePage` y se pierden al desmontar. El guardado al salir es una transacción que falla sin red. Además, durante los primeros 10 s no hay ningún aviso, así que salir en ese lapso también pierde el resultado.

   **Criterio:** H1/H9. **Se espera:** una cola de progreso pendiente a nivel de app (contexto o módulo, o `persistentLocalCache` con `setDoc` fusionado en vez de transacción), reintentos al volver la red desde cualquier vista, aviso inmediato (sin esperar 10 s) y bloquear o advertir la navegación interna mientras haya algo pendiente.

### P2
- **«Publicar» sigue activo en «Sin confirmar» y publica a ciegas.** Con la red caída sin el evento `offline`, pulsar «Publicar» no da ninguna respuesta: no hay «Publicando…» ni error. Unos 22 s después, al volver la red, el diálogo «Tu servicio está publicado» aparece por sorpresa. `publish()` espera a `publishService` sin límite de tiempo. «Guardar» también está activo y no hace nada (`dirtyRef` es falso) (H1/H5).
- **El foco cae en `BODY` al cerrar los diálogos de publicar y retirar** (ver la tabla) (C4).
- **El zoom al abrir no deja margen a 390 px con programas anchos.** El bloque queda bajo los controles de zoom y se corta (C3).
- **El texto de `loop-direction` es genérico.** No dice que «desde 0 hasta tamano» da *tamano + 1* vueltas (5 para «hola»), que es el segundo error del caso real: al quitar «añadir 1 a i» el servicio respondería 5, no 4. La frase «(por eso el JavaScript compara el inicio con el final antes del ciclo)» es jerga para este público (H2/H10). Se espera un texto con los valores del bloque, por ejemplo: «Con desde 0 hasta tamano, el ciclo da tamano + 1 vueltas: usa desde 1, o repetir tamano veces».
- **El ícono de los consejos queda aplastado.** El SVG de 18 px mide 2,4 px de ancho (`flex-shrink: 1` dentro del `li` flex) y se ve como una raya junto al texto (ES y EN). Se espera `flex: none`.
- **ARIA de Blockly:** los controles de zoom siguen en inglés y «0 pilas de bloques» no coincide con lo que hay en pantalla (B4/H2).

### P3
- Tras pulsar «Ver» en el segundo consejo quedan **dos** bloques con `blocklySelected`: el ciclo y `chg_i`.
- Docente: «1 fallidas»; además, en `/docente/:gid` el nombre del grupo sale en las migas y en el H1.
- La portada y `/aprender` siguen diciendo «Empezar el primer reto» con retos en curso. Se sigue ofreciendo «Ver la solución» después de haberla visto.
- En `/proyectos/:pid`, el botón naranja sigue siendo «Nuevo proyecto».
- El contador n/80 no tiene `aria-describedby`.
- El botón deshabilitado «Publicado» se anuncia como «No hay cambios sin publicar» (`title`).

### Próxima vez
- Repetir la prueba de pérdida de sesión en `/unirse/:código` con un estudiante real con progreso.
- Repetir el P1 con «Aprender» en las migas, con «atrás» del navegador y saliendo en menos de 10 s.
- Publicar sin red con y sin el evento `offline`.

## Ronda 4 · correcciones (verificadas por el autor contra los emuladores, sin nueva ronda del crítico)
- **P0, sesión reemplazada en `/unirse/:código`:** `ensureUser()` espera `auth.authStateReady()` antes de decidir si crear un usuario anónimo.
  - Verificado con 7 cargas en frío con sesión de Google: la sesión se mantiene siempre y el emulador no creó ningún usuario anónimo.
- **P1, progreso pendiente que se perdía al navegar:** cola global `src/data/progressQueue.ts`.
  - Persiste en `localStorage` y se reintenta al volver la red, cada 15 s y al iniciar sesión.
  - Muestra un aviso en toda la app: inmediato sin conexión y a los 1,5 s si la escritura tarda.
  - Advierte con `beforeunload`.
  - Verificado con los pasos exactos de la ronda 4: resolver sin red → ir a «Aprender» → reconectar. El aviso se ve en el reto y en la lista, y el documento queda `solved` en el servidor.
  - Regresión encontrada y corregida antes de desplegar: la instantánea de la cola no era estable para `useSyncExternalStore` (bucle infinito). Prueba en `tests/progress-queue.test.ts`.
- **P2:**
  - **Editor:** en «Sin confirmar», «Publicar» y «Guardar» quedan deshabilitados.
  - **Foco:** si el origen de un diálogo era `BODY`, el foco vuelve al contenido principal.
  - **Zoom:** mínimo 0,35 al abrir, para que los programas anchos quepan a 390 px.
  - **Consejo `loop-direction`:** usa los valores del bloque («desde 0 hasta tamano … vueltas: tamano + 1») y ya no habla del JavaScript.
  - **Ícono de los consejos:** `flex: none`.
  - **Controles de zoom en español.**
  - **Lector de pantalla:** la carga del área ya no desactiva los eventos de Blockly, así que el conteo de pilas anunciado coincide con lo que hay en pantalla.
- **Seguridad (alerta de GitHub):**
  - la configuración de Firebase sale del código (`.env.production`);
  - la clave queda restringida por referente HTTP en Google Cloud (ADR-0005).

## Ronda 5 · crítico (verificación)
Ronda pedida por el usuario para verificar las correcciones de la ronda 4. Recorrí la app en Chrome (127.0.0.1:5200, emuladores) con la cuenta Google simulada `critic5.teacher@example.com` (uid `dZWnZmPx…`).
- **Sin conexión:** bloqueé en la página el XHR y el fetch hacia `:8080` y sobrescribí `navigator.onLine`; en unas pruebas disparé `offline`/`online` y en otras solo bloqueé las peticiones. Leí los documentos con la REST del emulador.
- **Ventana:** medí 390, 768, 1024 y 1440 px con iframes.
- **Barrido:** 16 rutas × 4 anchos × ES y EN (128 cargas) con `contrast-audit.js`, más el reto con el aviso de progreso pendiente a 390 px.
- **Datos de prueba creados:** grupo «Grupo ronda cinco» (`gba2866d…`, código `RDRHJH`), «Proyecto ronda cinco» (`p42fc202a…`) y el servicio «Contar letras» (`sb9e216f…`), con el programa del ciclo escrito por REST. Quedó retirado.

**Puntaje: 87/100 → RECHAZADA** (0 P0, 1 P1 nuevo, que es una regresión de la propia corrección de la ronda 4).
| Criterio | Pts | Criterio | Pts |
|---|---|---|---|
| H1 Estado | 3/4 | B1 Logo tapado | 5/6 |
| H2 Lenguaje | 3,5/4 | B2 Paleta | 5,5/6 |
| H3 Control | 3,5/4 | B3 Intercambio | 3/4 |
| H4 Consistencia | 3,5/4 | B4 Blockly | 3,5/4 |
| H5 Prevención | 3,5/4 | C1 Contraste | 8/8 |
| H6 Reconocer | 3,5/4 | C2 Botones | 5/6 |
| H7 Flexibilidad | 3,5/4 | C3 Responsive | 5,5/6 |
| H8 Minimalismo | 3/4 | C4 Teclado | 5/6 |
| H9 Errores | 3,5/4 | C5 Estados | 3,5/4 |
| H10 Ayuda | 3,5/4 | D1 / D2 | 4,5/5 · 4,5/5 |

### Verificación de lo declarado como corregido
| Corrección | Resultado | Evidencia |
|---|---|---|
| P0: `/unirse/:código` en frío | **Verificado** | 20 cargas en frío con la sesión del dueño: 12 iframes, 3 navegaciones de la pestaña (incluida `/unirse/rdrhjh` en minúsculas), 4 pestañas nuevas y 1 recarga. Todas muestran «Este grupo es tuyo»; el muestreo cada 250 ms da `TTTTTTTTTTTT` (nunca aparece el formulario). El emulador de Auth tiene 1 usuario y 0 anónimos antes, durante y al final. |
| P1: progreso sin conexión al navegar | **Verificado** | `hola-mundo` empezaba en `started` (`attempts 3`). Sin red, «Comprobar» → el aviso aparece a los 93 ms → «Siguiente reto» (`/aprender/saludo`, aviso y `beforeunload` `defaultPrevented=true`) → «Aprender» → «Mis proyectos» (aviso en las tres). Al reconectar, el aviso se va en menos de 300 ms y el documento queda `solved`, `attempts 4`, `solvedAt`; la cola queda `{}`. |
| Aviso en línea sin parpadeo | Verificado | Durante un guardado normal en línea, el `MutationObserver` no registró ningún aviso. |
| Cola en `localStorage` tras recargar | Verificado (con límite) | `saludo` se resolvió sin red y quedó en `nuque-pending-progress`; el servidor seguía en `started`. Una carga en frío nueva leyó la cola y la vació en menos de 250 ms, y `saludo` pasó a `solved`. Una recarga real de la misma pestaña quedó bloqueada por el `beforeunload` (correcto). No se puede simular una recarga *sin red*, porque el bloqueo se hace dentro de la página. |
| Red caída sin evento `offline` | Verificado | Con solo las peticiones bloqueadas, el aviso apareció unos 2–3 s después de «Comprobar» (1,5 s más el tic de 1 s). Al desbloquear sin evento, el reintento de 15 s lo guardó a los 7,7 s. |
| «Publicar»/«Guardar» en «Sin confirmar» | Verificado | 254 ms «Cambios sin guardar» → 2,0 s «Guardando…» → 12,1 s «Sin confirmar…»: Guardar `off`, Publicar cambios `off` con `title` «Sin conexión confirmada…». Al volver la red pasa a «Guardado» y Publicar se vuelve a activar. «Retirar» sigue activo. |
| Foco al cerrar el diálogo de publicar | **Parcial** | Esc → `MAIN#contenido` ✔. X → `MAIN#contenido` ✔. **Tras confirmar «Retirar» el foco sigue en `BODY`**, tanto con clic como con teclado: el foco vuelve primero al botón «Retirar» de la cabecera, y ese botón desaparece cuando el servicio deja de estar publicado. |
| Zoom al abrir a 390 px | Verificado (P3) | El programa del ciclo cabe entero (`scale(0.4)`) y ya no se corta. Pero el texto de los bloques mide 6,7 px, ilegible, y el control «centrar» queda encima de la barra inferior de «contar con». |
| Texto de `loop-direction` | Verificado | Dice: «“contar con” pasa por todos los números desde 0 hasta tamano, incluidos los dos extremos (vueltas: tamano + 1)…». Ya no menciona el JavaScript. Detalle de redacción (P3): «Si 0 termina siendo mayor que tamano». |
| Ícono de los consejos | Verificado | El SVG mide 17,99 × 17,99 px. |
| Zoom de Blockly en español | Verificado | «Alejar», «Acercar», «Restablecer el zoom». |
| Conteo de pilas anunciado | **No verificado** | Al abrir el editor y el reto `saludo`, `rect.blocklyWorkspaceSelectionRing` sigue anunciando «0 pilas de bloques» con 1 pila en pantalla (3 cargas). Solo se corrige («1 pila de bloques») después de editar. Además, el cambio que lo intentaba causó el P1 de abajo. |

### P1
1. **Abrir un servicio lo marca como modificado y lo guarda, aunque no se toque nada** · `/proyectos/:pid/servicios/:sid` (regresión de la corrección de la ronda 4).
   - **Qué se ve:** en cada carga (6 de 6), el estado pasa de «Guardado» a «Cambios sin guardar» a los ~0,4 s y vuelve a «Guardado» a los ~2,5 s. Durante ese lapso «Publicar» se desactiva.
   - **En una de las 6 cargas, con la red sana,** el estado llegó a «Sin confirmar: revisa tu conexión y no cierres la pestaña» antes de volver a «Guardado».
   - **Escritura en el servidor:** solo con abrir el editor, `updatedAt` del servicio pasó de `…334370` a `…353372` (REST del emulador). Abrir un servicio lo reordena como «reciente».
   - **Contraste:** el barrido EN captó «Publish» con 2,46 / 3,59 / 3,81 : 1 justo en esa transición.
   - **Causa:** `BlocklyEditor.tsx` deja los eventos activos durante la carga y los ignora con `setTimeout(() => { loading = false }, 0)`, pero los eventos de la carga llegan después de ese temporizador.
   - **Criterio:** H1, estado inconsistente con el sistema.
   - **Se espera:** que abrir no cambie el estado ni escriba. Por ejemplo, comparar el `workspace` serializado con el guardado antes de marcar el servicio como modificado, o limpiar la marca de carga solo después de que llegue el último evento de la carga (no con un `setTimeout(0)`), y luego actualizar el anuncio ARIA.

### P2
- **Foco a `BODY` tras confirmar «Retirar»** (ver la tabla). Se espera que, cuando el origen desaparece *después* de cerrar el diálogo, el foco vaya a `#contenido` o al botón «Publicar» que lo reemplaza (C4).
- **«0 pilas de bloques» al abrir** el editor y los retos, con una pila en pantalla (B4/H2).

### P3
- A 390 px, el zoom de ajuste deja el texto de los bloques en 6,7 px, y el control «centrar» se superpone al ciclo.
- «Reintentar ahora» sin conexión no da ninguna respuesta (ni «Reintentando…» ni un mensaje).
- A 390 px, el aviso de progreso pendiente mide 132 px de alto y le quita ese espacio al área de bloques del reto.
- Sin conexión, `/aprender` mostraba «Cargando tu progreso…» a los 1,5 s, aunque el progreso pendiente está en la cola local.
- «Retirar» sigue activo en «Sin confirmar».
- Siguen los P3 de la ronda 4 que no se tocaron: «1 fallidas», «Ver la solución» después de verla, «Empezar el primer reto» con retos en curso y el contador n/80 sin `aria-describedby`.

**Barrido de regresión:**
- 128 cargas sin desbordes horizontales y con 0 fallos de contraste estáticos. Lo único fuera es la transición del P1 y el degradado de la portada, que no se puede medir y ya se revisó a mano.
- El aviso pendiente a 390 px: 0 fallos.
- Consola: 0 errores ni `Maximum update depth`; el aviso no causa bucles de render. Solo hay advertencias de React Router y de Firestore sin red (esperadas).

### Próxima vez
- Abrir el editor varias veces seguidas y en dos pestañas para comprobar que no escribe.
- Retirar desde el diálogo de publicar («Retirar publicación»).
- Lector de pantalla al abrir un reto con bloques.
- Una recarga real sin red con bloqueo fuera de la página (DevTools offline).

## Ronda 5 · correcciones (verificadas por el autor contra los emuladores)
- **P1, abrir un servicio lo marcaba como modificado y lo guardaba.** `BlocklyEditor` ya no depende de un temporizador para ignorar los eventos de la carga: solo avisa un cambio si el contenido serializado difiere del último conocido.
  - Verificado: en 4 de 4 aperturas el estado se queda en «Guardado» y el `updateTime` del servicio no cambia.
  - Un cambio real (mover la pila) sí pasa por «Cambios sin guardar → Guardado» y se escribe.
- **P2, «0 pilas de bloques» al abrir.** Se llama a `updateAriaLabel()` de Blockly tras cargar y tras cada cambio. Verificado: anuncia «1 pila de bloques».
- **P2, foco tras confirmar «Retirar».** El destino del foco se decide en el cuadro siguiente: si el botón de origen desapareció o quedó oculto, se va al contenido principal. Verificado: con Esc y tras «Retirar» el foco queda dentro del área de bloques, no en `BODY`.
- **P3:**
  - **Zoom al abrir:** el mínimo pasa a 0,55, para que el texto no baje de unos 9 px; se prefiere desplazar.
  - **Consejo del ciclo:** dice «si el valor inicial resulta mayor que el final».
  - **«Reintentar ahora»:** muestra «Reintentando…» y avisa si sigue sin conexión.
  - **Aviso de progreso pendiente en móvil:** más compacto, con el texto largo oculto bajo 640 px.

## Ronda 6 · crítico (verificación)
Ronda pedida por el usuario para verificar las correcciones de la ronda 5. Recorrí la app en Chrome (127.0.0.1:5200, emuladores recién vaciados) con la cuenta Google simulada `critic6.teacher@example.com` (uid `SX4ryWTx…`).
- **Datos de prueba creados:** «Proyecto ronda seis» (`pe0dacdd…`) con el servicio vacío «Contar letras» (`s43c1f06…`, creado desde la UI), y dos servicios escritos por REST con el programa del ciclo: «Contar letras (ciclo)» (`sr6loop…01`) y «Para publicar» (`sr6pub…02`, queda publicado). Además, el grupo «Grupo ronda seis» (`gf251861…`, código `N3X979`) y progreso en `hola-mundo` (resuelto) y `saludo` (en curso).
- **Sin conexión:** bloqueé en la página el XHR y el fetch hacia `:8080`, sobrescribí `navigator.onLine` y disparé `offline`/`online`. En el iframe de 390 px apliqué el bloqueo antes de que arrancara Firestore.
- **Ventana:** `resize_window` no cambia `innerWidth`, así que medí 390, 768, 1024 y 1440 px con iframes.
- **Barrido:** 17 rutas × 4 anchos × ES y EN (136 cargas) con el script de contraste, más los estados: reto fallido, reto con pista, reto resuelto (ES y EN), consejos del editor, diálogo «¿Retirar la publicación?» y aviso de progreso pendiente.

**Puntaje: 86/100 → RECHAZADA** (0 P0, 1 P1 nuevo: una regresión de la corrección del foco).
| Criterio | Pts | Criterio | Pts |
|---|---|---|---|
| H1 Estado | 3,5/4 | B1 Logo tapado | 5/6 |
| H2 Lenguaje | 3,5/4 | B2 Paleta | 5,5/6 |
| H3 Control | 3,5/4 | B3 Intercambio | 3/4 |
| H4 Consistencia | 3,5/4 | B4 Blockly | 3,5/4 |
| H5 Prevención | 3,5/4 | C1 Contraste | 8/8 |
| H6 Reconocer | 3,5/4 | C2 Botones | 5/6 |
| H7 Flexibilidad | 3,5/4 | C3 Responsive | 5,5/6 |
| H8 Minimalismo | 3/4 | C4 Teclado | 4/6 |
| H9 Errores | 3,5/4 | C5 Estados | 3,5/4 |
| H10 Ayuda | 3,5/4 | D1 / D2 | 4,5/5 · 4,5/5 |

### Verificación de lo declarado como corregido
| Corrección | Resultado | Evidencia |
|---|---|---|
| P1: abrir un servicio no lo marca ni lo escribe | **Verificado** | **22 aperturas en iframes**, muestreando cada 100 ms:<ul><li>9 cargas seguidas alternando el servicio con bloques, el vacío y el que se publicó después;</li><li>4 cargas con cambio ES→EN→ES→EN→ES, que reinyecta Blockly;</li><li>5 aperturas de retos con progreso guardado (`saludo` ×4, `hola-mundo`);</li><li>4 aperturas más del servicio publicado durante las pruebas de foco.</li></ul>El estado queda siempre en «Guardado»/«Saved», con «Guardar» desactivado. El `updateTime` no cambia (`sr6loop` sigue en `17:06:38.199732Z`, `s43c1f` en `17:06:08.014067Z` y `progress/saludo` en `17:11:48.878628Z`).<br>**Las ediciones reales sí escriben:**<ul><li>arrastrar «responder con» fuera de la pila: «Cambios sin guardar» → «Guardado» y `updateTime` `17:09:04` → `17:09:27`;</li><li>Ctrl+Z: «Cambios sin guardar» → «Guardando…» → «Guardado», `17:09:36`, y vuelve a «Publicado» desactivado porque coincide con lo publicado;</li><li>cambiar el texto del campo `palabra` → `texto`: escribe a las `17:09:47`;</li><li>borrar «añadir 1 a i» con Supr: escribe a las `17:09:52`.</li></ul> |
| P2: conteo de pilas anunciado | **Verificado** | Al abrir, el editor anuncia «1 pila de bloques» con el ciclo y «0 pilas de bloques» con el servicio vacío; en EN, «1 stack of blocks». Al sacar un bloque pasa a «2 pilas de bloques» y con Ctrl+Z vuelve a «1». El reto `saludo` abre con «2 pilas de bloques», igual que en pantalla. |
| P2: foco al cerrar el diálogo de publicar | **Parcial** | Esc → `MAIN#contenido` ✔. X → `MAIN#contenido` ✔. «Retirar publicación» desde el diálogo y luego confirmar → `MAIN#contenido` ✔.<br>**«Retirar» de la cabecera y confirmar → `BODY`**, tanto con clic como con teclado (Tab y Enter). Secuencia con teclado: el foco queda en `BUTTON Retirar` (el de la cabecera, que todavía existe en el cuadro siguiente) y pasa a `BODY` al llegar la instantánea sin publicar. Con clic, en 1,5 s solo se ve `BODY`. Es el mismo caso de la ronda 5.<br>**Además, la corrección creó un P1** (ver abajo). |
| P3: zoom mínimo al abrir a 390 px | Parcial | `translate(92, 134) scale(0.55)`: el texto de los bloques pasa de 6,7 a unos 8 px (cuadro de texto de 10 px). Sigue siendo chico, pero se lee. El programa no cabe:<ul><li>empieza en x=114, debajo del cajón (borde derecho en 118), y se ve «stablecer»;</li><li>termina en x=376, más allá del área (373);</li><li>el control «centrar» sigue encima de «contar con».</li></ul> |
| P3: texto del consejo del ciclo | Verificado | «…Y si el valor inicial resulta mayor que el final, cuenta hacia atrás…». El ícono mide 18 × 18 px. |
| P3: «Reintentar ahora» sin conexión | Verificado | Al pulsarlo pasa en menos de 60 ms a «Reintentando…» (desactivado). Unos 4 s después vuelve a «Reintentar ahora» con el aviso «Todavía sin conexión. Se reintentará solo.», que dura unos 5,6 s. |
| P3: aviso pendiente compacto a 390 px | Verificado | El aviso mide 49 px de alto (antes 132): «Progreso sin guardar (1 reto).» + «Reintentar ahora». No hay desborde horizontal y el contraste da 0 fallos. |

**Regresiones de las rondas 4 y 5:**
- **`/unirse` en frío:** sin regresión. 8 iframes (`N3X979` y `n3x979`) y 2 navegaciones de la pestaña. Todas muestran «Este grupo es tuyo» en cada muestra (`TTTTTTTTTTTTTT`), con la sesión `critic6`. El emulador de Auth tiene 1 usuario y 0 anónimos.
- **Cola de progreso sin conexión:** sin regresión.
  - `hola-mundo` se resolvió sin red. Al reconectar, el aviso se va en 1,17 s, la cola queda `{}` y el servidor dice `solved`, `attempts 1`, `solvedAt`.
  - En `saludo`, una comprobación fallida sin red seguida de «Aprender» en las migas: el aviso se mantiene en `/aprender`. Al reconectar, el servidor queda `started`, `attempts 1`, `failed 1` y la cola `{}`; el aviso tardó más de 8 s en irse (no medí el tiempo exacto).
  - Un iframe abierto sin red a 390 px muestra el aviso compacto. El reto queda en «Preparando el reto…» y, a los 16 s, en el estado de error «No se pudo cargar tu progreso… Reintentar» (correcto).

**Barrido de regresión:**
- 136 cargas con 0 fallos de contraste y 0 desbordes horizontales. Lo único fuera son los 40 textos sobre el degradado de la portada, que no se pueden medir y ya se revisaron a mano.
- Los estados extra (reto fallido, reto con pista, reto resuelto en ES y EN, consejos, diálogo de retirar en EN) también dan 0 fallos.
- Consola: 0 errores; solo las advertencias de React Router.

### P1
1. **El diálogo de confirmación abierto desde el diálogo de publicar no tiene el foco** · editor, «Publicar» → «Retirar publicación» (regresión de la corrección de la ronda 5).
   - **Qué pasa:** con teclado, Shift+Tab ×2 hasta «Retirar publicación» y Enter. Se abre «¿Retirar la publicación?», pero `activeElement` es `MAIN#contenido`, fuera del diálogo (`closest('[role=dialog]') = false`).
   - El primer Tab lleva a «Mis proyectos» (las migas, **detrás** del modal) y el tercero a «Ajustes». Con un clic de JS pasa lo mismo: a los 400 ms el foco está en `MAIN`.
   - **Causa:** `Dialog` (`src/components/ui.tsx`, función de limpieza) mueve el foco en un `requestAnimationFrame`. El diálogo de publicar se cierra en el mismo render en que se abre el de confirmación. Ese rAF corre *después* de que el confirm puso el foco en «Cancelar» y se lo quita: como el origen era `BODY`, lo manda a `#contenido`.
   - **Criterio:** C4 (los diálogos atrapan el foco) y `aria-modal` incumplido.
   - **Se espera:** que el rAF de restauración no actúe si el foco ya está dentro de otro `[role=dialog]` (o si `document.activeElement` ya no es `BODY` ni está dentro del diálogo que se cerró), o que el diálogo abierto vuelva a enfocar su `[data-autofocus]` en un rAF.

### P2
- **Foco a `BODY` tras confirmar «Retirar» desde la cabecera.** Ver la tabla. El rAF encuentra el botón «Retirar» de la cabecera todavía «usable», porque `unpublishService` aún no terminó; el botón desaparece después.
  - Se espera mover el foco **después** de `await unpublishService()` (por ejemplo, al botón «Publicar» que lo reemplaza) o vigilar con un `MutationObserver`/efecto que el destino siga conectado (C4).

### P3
- **A 390 px, el programa del ciclo abre recortado por los dos lados** (4 px bajo el cajón y 3 px pasado el borde derecho), con «centrar» encima de «contar con». Se espera alinear el ajuste al borde izquierdo del área visible (después del cajón) cuando el programa no cabe a 0,55.
- **A 1024 px en ES, con un correo largo, la píldora de la cuenta toca el borde derecho** (header 1008 px con `clientWidth` 1007): no queda margen junto a la barra de desplazamiento.
- **Un bloque de valor suelto no genera consejo.** En `saludo`, con «parámetro nombre de la URL» suelto y «responder con "Hola"», los consejos dicen «Sin consejos por ahora: el servicio responde y no hay bloques incompletos», aunque las 2 pruebas fallan.
- **Sin conexión, `/aprender` sigue mostrando «Cargando tu progreso…»** tras navegar desde un reto, y «Hola, mundo» (resuelto) aparece sin su estado.
- «Retirar» sigue activo en «Sin confirmar».
- Siguen los P3 anteriores: «1 fallidas», «Ver la solución» después de verla, el contador n/80 sin `aria-describedby`, y «Exportar CSV» activo en un grupo sin estudiantes.

### Próxima vez
- Abrir y cerrar diálogos anidados con teclado (publicar → retirar, cuenta → borrar datos).
- Retirar con la red lenta.
- El editor entre 640 y 768 px: a 662 px el área de bloques mide unos 215 px.

## Ronda 6 · correcciones (verificadas por el autor contra los emuladores)
- **P1, confirmación anidada sin foco.** Al cerrarse un diálogo, el foco ya no se mueve si otro diálogo está abierto o ya lo tiene. Verificado: «Publicar» → «Retirar publicación» deja el foco en «Cancelar», dentro de la confirmación.
- **P2, foco tras retirar desde la cabecera.** Al terminar de retirar, el foco pasa al botón «Publicar» que reemplaza a «Retirar». Verificado tanto desde el diálogo como desde la cabecera: el foco queda en «Publicar».
- **P3:**
  - **Zoom a 390 px:** si el zoom mínimo (0,55) no deja ver el programa entero, se muestra su comienzo a 16 px del borde en lugar del centro recortado. Verificado: el bloque empieza a la derecha del cajón y bajo la cabecera del área.
  - **Bloque de valor suelto:** consejo nuevo `loose-value`.
  - **«Aprender» sin conexión:** a los 6 s muestra la ruta sin estados, en vez de quedarse en «Cargando…».
  - **«Retirar» en la cabecera:** deshabilitado sin conexión o sin confirmar.
  - **Tabla del docente:** «1 fallida» (plurales).
  - **Cuenta en la cabecera:** el nombre o correo se recorta con «…» a 18 caracteres.
