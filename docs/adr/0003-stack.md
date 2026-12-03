# ADR-0003: Stack de la reconstrucción

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Decisión

- **Vite 5 + React 18 + TypeScript + react-router-dom 6**, el mismo stack de la demo de Tabica, para compartir componentes y criterios.
- **Blockly 13** desde npm (`blockly/core`, `blockly/blocks`, `blockly/javascript` y los mensajes `es` y `en`). Reemplaza la copia minificada de 2020 que estaba en `static/`.
- **Firebase 13** modular: solo `auth` y `firestore` (ADR-0005).
- **Sin framework de UI.** Hay un sistema propio en `src/styles/app.css`, y de Tabica se reutilizan el diálogo accesible, los toasts y la confirmación.
- **Vitest** para:
  - el runtime y los retos, en Node, generando código con Blockly sin interfaz;
  - las reglas de Firestore, con `@firebase/rules-unit-testing` sobre el emulador.
- **Carga diferida:**
  - Firestore se inicializa en `src/firebase/firestore.ts`, aparte de Auth.
  - Las vistas que usan datos o Blockly se cargan con `lazy()`.
  - Resultado: la portada y la investigación pesan unos 105 KB comprimidos; Blockly (unos 240 KB) solo se descarga al abrir el editor o un reto.
- Blockly 13 pide `jsdom` < 31 como dependencia par, así que se fija `jsdom@30` para las pruebas.

## Consecuencias

- Es un SPA estático servido por Firebase Hosting, con reescritura de `**` a `/index.html`.
- Las rutas son reales: el botón «atrás» funciona, que era un defecto de la tesis.
