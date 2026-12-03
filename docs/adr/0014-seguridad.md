# ADR-0014: Seguridad: qué fallaba en el original y por qué no se repite

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

| Riesgo en 2019-2021 | Dónde | En esta versión |
|---|---|---|
| Ejecución remota de código: el servidor ejecutaba con `require()` el JavaScript que cualquiera enviaba | `nuque-backend` `service.controllers.js` | No hay servidor que ejecute código. Los servicios corren en un Worker del navegador, sin red ni almacenamiento, con CSP `connect-src 'none'` y 1,5 s de límite (ADR-0004). |
| Path traversal en lectura y escritura (`../` en los códigos de proyecto y servicio) | rutas construidas por concatenación | No hay sistema de archivos: los ids son documentos de Firestore con reglas por dueño. |
| Sin autenticación y CORS abierto | `server.js` | Sesión anónima o con Google; reglas por `request.auth.uid` (ADR-0006). |
| Contraseñas en texto plano (modelo sin uso) | `user.model.js` | No hay contraseñas: los proveedores son Anónimo y Google. |
| Errores con el objeto completo en la respuesta | `getService` | Los errores se muestran en el navegador de quien prueba, en lenguaje llano. |
| Cadena de conexión de desarrollo versionada | `src/config.json` | No hay conexiones a bases de datos; la configuración web de Firebase no es secreta (ADR-0005). |

**Medidas adicionales:**
- Un servicio publicado ajeno no puede tocar la sesión de quien lo abre: el Worker no tiene `indexedDB` y el HTML se pinta en un `iframe sandbox=""`.
- La redirección no se sigue sola y solo enlaza `http(s)`.
- La respuesta del Worker no se puede falsificar desde el código del servicio: `postMessage` se retira de su ámbito.
- Tamaños acotados en las reglas, para cuidar la cuota y evitar abusos.
- El modo emulador expone un enlace de pruebas (`__nuqueTestLinkGoogle`) que **solo existe con `VITE_USE_EMULATORS=1`**. Vite lo elimina del paquete de producción.

**Pendiente (no bloquea la demo):**
- App Check, para limitar el uso de la API de Firestore a la app.
- Limpieza periódica de cuentas anónimas.
