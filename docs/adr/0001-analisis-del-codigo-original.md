# ADR-0001: Análisis del dashboard y el backend originales

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Contexto

Nuque se construyó en 2019-2021 como proyecto de grado, en dos repositorios:

- `nuque-dashboard` (108 commits, 2019-03 → 2021-01): Next.js 8, React 16, Material-UI 3, Redux y Blockly cargado desde `static/blockly/`.
- `nuque-backend` (8 commits, 2021-01): Express 4 y mongoose 5.

## Hallazgos del dashboard

- **Los proyectos solo viven en Redux.** Al recargar la página se pierden; los archivos de los servicios sí quedan en el servidor.
- **No hay inicio de sesión.** El nombre y la foto del autor están escritos en el código (`MenuGlobal`).
- **Muchos controles no hacen nada:** «Importar servicio», el buscador, el interruptor en línea/apagado, y las acciones del menú de cada servicio (duplicar, mover, modificar, eliminar).
- **Guardar y desplegar son el mismo clic**, que hace dos POST en paralelo sin revisar errores. Si no existe el archivo, el servidor responde con una frase y `Blockly.Xml.textToDom` falla.
- **`componentDidUpdate` vuelve a inyectar Blockly** en cada actualización de React.
- **Bloques con errores:**
  - `request_ip` genera `req.ip;` dentro de una expresión.
  - `object_get_value` es una instrucción (debería ser un bloque de valor) y genera `obj.'clave'`.
  - En el cajón están `text_print` y `text_prompt`, que no tienen sentido en un servidor.
- **Restos de un curso de Next.js:** las páginas `podcast/*`.
- **Recursos pesados o sin uso:** 12 TTF de Roboto (2 MB, la mitad sin usar), un GIF de carga de 278 KB y logotipos SVG con imágenes raster incrustadas (53-99 KB).

## Hallazgos del backend

- **No hay autenticación** y CORS está abierto a cualquier origen. Los modelos `User` y `Service` existen pero nada los usa; el modelo de usuario tenía la contraseña en texto plano.
- **Ejecución remota de código.** `POST /deployService` escribe el JavaScript que llegue en el cuerpo, y `GET /users_services/:p/:s` lo ejecuta con `require()` dentro del proceso del servidor. Ese código tiene acceso a `child_process`, `fs`, las variables de entorno y la red.
- **Path traversal.** `projectCode`, `serviceCode` y `filename` se concatenan en rutas sin sanear, así que se puede leer o escribir cualquier archivo, incluido el código del propio servidor.
- **Errores con detalle.** Los 500 devuelven el objeto de error completo, y hay rutas que intentan enviar dos respuestas.
- **El estado depende del disco del servidor.** En un PaaS con disco efímero, como Heroku, todo se pierde al reiniciar.

## Decisión

- No se reutiliza código del backend.
- Del dashboard se conservan la **idea de producto** (proyectos → servicios → editor de bloques), la **identidad visual** (logotipo, paleta, Roboto, barra lateral y franja azul), el **modelo de servicio** (cuerpo de un manejador `(req, res)` estilo Express) y los **bloques Web y Objetos**, corregidos (ADR-0007).
- La aplicación se reescribe sobre Firebase en el plan gratuito (ADR-0003, 0004 y 0005).

## Consecuencias

- Los riesgos del backend desaparecen por diseño: no hay servidor que ejecute código (ADR-0014).
- Los repositorios originales se dejan intactos. Si se publican, conviene añadir un aviso de seguridad en su README.
