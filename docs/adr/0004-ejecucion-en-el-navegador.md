# ADR-0004: Ejecutar los servicios en el navegador, en un Worker aislado

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Contexto

En el original, el servidor ejecutaba con `require()` el código de cada servicio, lo que era ejecución remota de código (ADR-0001). En el plan Spark de Firebase no hay Cloud Functions: no hay dónde ejecutar código del lado del servidor. El autor eligió ejecutar en el navegador.

## Decisión

1. **Mismo modelo de servicio que en 2019.** El código generado es el cuerpo de un manejador `(req, res)` estilo Express. `src/runtime/execute.ts` es una función pura que lo ejecuta contra objetos simulados:
   - `req`, inmutable: `method`, `query`, `body`, `headers`, `get()` y una `ip` de documentación (`203.0.113.24`, RFC 5737).
   - `res`, que registra lo que se responde: `status`, `type`, `send`, `json` y `redirect`.
   
   Devuelve `{responded, status, type, body, redirect, logs, warnings, error, lastBlockId, steps}`.
2. **Aislamiento en cuatro capas:**
   - **Un Web Worker nuevo por ejecución** (`src/runtime/service.worker.ts`), que se termina al responder o a los **1,5 s** (`sandbox.ts`).
   - **Antes de ejecutar nada, el Worker elimina de su ámbito y de la cadena de prototipos** `fetch`, `XMLHttpRequest`, `WebSocket`, `WebTransport`, `EventSource`, `importScripts`, `indexedDB`, `caches`, `Worker`, `BroadcastChannel`, `postMessage` y `close`, entre otros. Así el código no puede usar la red ni leer la sesión de Firebase, que vive en IndexedDB, aunque escape a `globalThis` con `Function('return this')()` (probado). Tampoco puede falsificar la respuesta: solo responde una referencia ya enlazada.
   - **En Hosting, el archivo del Worker lleva** `Content-Security-Policy: default-src 'none'; script-src 'self' 'unsafe-eval'; connect-src 'none'` (`firebase.json`). El navegador bloquea la red aunque fallara la capa anterior.
   - **Límite de pasos** (`__loop()` en los ciclos, 200 000 pasos), que da un mensaje claro de «ciclo infinito» antes del tiempo límite.
3. **Respuestas HTML** en un `iframe sandbox=""` con `srcdoc`: sin scripts, formularios ni navegación. Las redirecciones se muestran como enlace (solo `http(s)`) y no se siguen solas.
4. **Tres versiones del código** (`generateCode`):
   - `display`, limpia, para la pestaña JavaScript;
   - `run`, con `__trace(id)` por bloque, para señalar el bloque que falló, el primer paso hacia el depurador que pedía la tesis;
   - `publish`, solo con el control de ciclos.
5. **Enlace público `/s/:id`.** Lee `published/{id}` y ejecuta esa versión igual que el editor. Con parámetros GET en la URL se ejecuta al cargar.

## Límite que se acepta (y se dice en la interfaz)

El enlace público **no es una API**: otro programa no puede llamarlo con `curl` ni `fetch`, porque eso exigiría Cloud Functions (plan Blaze). Se explica en el diálogo de publicación, en la página pública y en `/acerca#limites`.

## Consecuencias

- El costo de ejecución es cero y no hay superficie de ataque en el servidor.
- Abrir un servicio ajeno ejecuta código de otra persona en el navegador de quien lo abre, pero sin red, sin almacenamiento y con tiempo limitado: el peor caso es una respuesta engañosa en un iframe sin scripts.
- Pruebas: `tests/runtime.test.ts` (ciclos, errores con bloque, respuesta doble, JSON, IP de documentación) y la verificación manual del aislamiento en el navegador.
