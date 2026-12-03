# ADR-0006: Modelo de datos en Firestore y reglas de seguridad

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Modelo

| Colección | Campos | Quién lee / escribe |
|---|---|---|
| `users/{uid}` | alias, lang, groups[], createdAt, updatedAt | solo su dueño |
| `users/{uid}/progress/{retoId}` | status, attempts, failed, hints, timeMs, startedAt, solvedAt, workspace | solo su dueño |
| `projects/{pid}` | owner, name, description, fechas | solo su dueño (lista con `where owner == uid`) |
| `services/{sid}` | owner, projectId, name, description, method, workspace, code, params[], publishedAt, publishedCode, fechas | solo su dueño; el proyecto debe ser suyo |
| `published/{sid}` | owner, name, description, method, code, params[], publishedAt | **lectura pública por id** (no se lista); escribe el dueño del servicio |
| `groups/{gid}` | owner, ownerName, name, joinCode, challenges[], fechas | el docente; los miembros pueden leerlo |
| `groups/{gid}/members/{uid}` | alias, joinCode, joinedAt, progress{retoId: …}, updatedAt | el estudiante escribe el suyo; el docente lee y retira |
| `joinCodes/{CODIGO}` | owner, gid, name, challenges[] | `get` con sesión (nunca `list`); escribe el docente |

## Decisiones

- **Lo publicado va en una colección aparte.** Las reglas de Firestore no filtran campos, así que si `services` fuera pública expondría el workspace y la versión en edición. `published/{sid}` copia solo lo necesario para ejecutar.
- **Unirse prueba que se conoce el código.** El documento de miembro debe traer `joinCode`, y la regla comprueba que `joinCodes/{joinCode}.gid` coincide con el grupo. Los códigos no se pueden listar: se adivinan por fuerza bruta en un espacio de 31⁶ ≈ 887 millones.
- **Crear un grupo exige cuenta no anónima** (`sign_in_provider != 'anonymous'`), para que un docente no pierda su grupo al cambiar de navegador.
- **El docente ve el alias, nunca el correo.** El progreso del estudiante se refleja en su documento de miembro (`saveProgress`), así que el docente no lee `users/*`.
- **Validación en las reglas:** solo se admiten las claves esperadas (`keys().hasOnly`), tipos, enumeraciones (`GET`/`POST`, `started`/`solved`), tamaños, que el dueño no cambie y que el código del grupo no cambie al editarlo.
- **Fechas en milisegundos** (`Date.now()`). Son informativas: las reglas no dependen de ellas.

## Verificación

`tests/rules/firestore.test.ts` (16 casos, `npm run test:rules` con el emulador) comprueba:
- que nadie lee ni lista lo ajeno;
- que no se crea a nombre de otro;
- que no se cambia el dueño;
- que un servicio solo va en un proyecto propio;
- que se rechazan claves desconocidas y tamaños excesivos;
- que lo publicado es legible sin sesión pero no se lista;
- que una sesión anónima no crea grupos;
- que unirse exige el código correcto;
- que un estudiante no ve a los demás y que otro docente no ve el grupo;
- y que el estudiante actualiza su progreso pero no su código.
