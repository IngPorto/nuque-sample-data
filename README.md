# Nuque · servicios web con bloques

Reconstrucción del proyecto de grado de la Maestría en Ingeniería de Software (2019): una herramienta de programación visual, basada en Blockly, para crear servicios web. Esta versión funciona solo con capacidades gratuitas de Firebase. Los servicios se ejecutan en el navegador, en un Worker aislado, y suma una ruta de retos con comprobación automática y un modo docente.

- Investigación, método y trazabilidad: página `/investigacion` y [ADR-0002](docs/adr/0002-investigacion-y-trazabilidad.md).
- Todas las decisiones: [docs/adr](docs/adr/README.md).
- Código original: [nuque-dashboard](https://github.com/IngPorto/nuque-dashboard) · [nuque-backend](https://github.com/IngPorto/nuque-backend).

## Desarrollo

Necesita Node 20+ y Firebase CLI. Los emuladores necesitan Java 11 o superior.

```bash
npm install
npm run emulators                              # Auth 9099 y Firestore 8080, proyecto ficticio demo-nuque
VITE_USE_EMULATORS=1 npm run dev               # app contra los emuladores
npm test                                       # runtime y retos (soluciones de referencia en ES y EN)
npm run test:rules                             # reglas de Firestore en el emulador
npm run build                                  # tsc + vite build → dist/ (necesita .env.production; ver .env.example)
```

## Despliegue

En vivo: https://nuque-demo.web.app · ver [ADR-0013](docs/adr/0013-despliegue-multi-sitio.md).

```bash
firebase deploy --only hosting:nuque,firestore:rules,firestore:indexes
```

## Licencias

Código bajo licencia MIT, como el original. Blockly: Apache 2.0. Roboto: SIL OFL 1.1.
