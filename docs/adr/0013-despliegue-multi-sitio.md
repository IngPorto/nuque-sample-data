# ADR-0013: Despliegue en el sitio `nuque-demo` del proyecto `sandbox-a806a`

- **Estado:** Aceptada — desplegado en https://nuque-demo.web.app (Firestore `(default)` en us-east1; Auth: Anónimo y Google, nombre público «Demos de IngPorto»)
- **Fecha:** 2026-12-02

## Contexto

Tabica ya está en el sitio `tabica-demo` del mismo proyecto (ver el ADR-0009 de Tabica). Nuque necesita su propio sitio y, a diferencia de Tabica, usa Auth y Firestore.

## Decisión

**Hosting:**
- Sitio `nuque-demo` (https://nuque-demo.web.app), con el deploy target `nuque` declarado en `.firebaserc` y en `firebase.json`.
- Cabeceras:
  - `**` → `no-cache`, `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`;
  - `/assets/**` → `immutable` por un año;
  - `/assets/service.worker-*.js` → además, la CSP que aísla el Worker (ADR-0004).
- `noindex`: es una demo.

**Firestore y Auth del proyecto, compartidos con futuros sitios:**
- Reglas en `firestore.rules` (ADR-0006), desplegadas desde este repositorio.
- Si otro sitio del proyecto llega a usar Firestore, sus reglas tendrán que convivir en el mismo archivo.

**Pasos, con confirmación del autor:**

```bash
firebase hosting:sites:create nuque-demo --project sandbox-a806a
firebase apps:create web "Nuque demo" --project sandbox-a806a      # configuración web → src/firebase/config.ts
firebase firestore:databases:create "(default)" --location=<región> --project sandbox-a806a
# Consola → Authentication → habilitar Anónimo y Google; dominios autorizados: nuque-demo.web.app
npm run build
firebase deploy --only hosting:nuque,firestore:rules,firestore:indexes
```

## Consecuencias

- Las reglas de Firestore son del proyecto, no del sitio: un despliegue de reglas desde este repositorio aplica a todo `sandbox-a806a`.
- La región de Firestore no se puede cambiar después de crearla.
