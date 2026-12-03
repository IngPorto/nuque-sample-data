# ADR-0005: Solo capacidades gratuitas de Firebase (plan Spark)

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Decisión

| Capacidad | Uso en Nuque | Límite gratuito relevante |
|---|---|---|
| **Hosting** (sitio `nuque-demo`) | SPA, Blockly empaquetado, fuente Roboto, SVG y recursos de Blockly. Todo lo estático se sirve desde aquí. | 10 GB de almacenamiento, 360 MB/día de transferencia |
| **Authentication** | **Anónima** (al primer uso que guarda algo) y **Google** (vinculando la cuenta anónima, o para crear grupos). | 50 000 usuarios activos al mes; sin SMS |
| **Firestore** | Proyectos, servicios (workspace JSON y código), versiones publicadas, progreso y grupos. | 1 GiB; 50 000 lecturas y 20 000 escrituras al día; 1 MiB por documento |

**No se usan:**
- **Cloud Functions**, que requiere Blaze; ver ADR-0004.
- **Cloud Storage**: no hay binarios de usuario (ADR-0012), y los buckets nuevos también exigen Blaze.
- **App Check**: queda como mejora, porque reCAPTCHA añade configuración y dependencias.

## Cómo se cuida la cuota

- **La sesión anónima se crea solo al entrar a una vista que guarda.** La portada, la investigación y los servicios publicados no crean usuarios.
- **Autoguardado espaciado:** a los 2 s de inactividad en el editor y a los 4 s en los retos, además de al salir y con Ctrl+S.
- **Lecturas acotadas:**
  - Los listeners están solo en la vista activa.
  - Las consultas filtran por dueño (`where owner == uid`) y se ordenan en el cliente, para no necesitar índices compuestos.
  - Nunca se lista una colección completa: `published` y `joinCodes` solo admiten `get` por id.
- **Tamaños acotados en las reglas:** workspace ≤ 200 KB, código ≤ 100 KB, nombres ≤ 80 caracteres.

## Configuración web

`src/firebase/config.ts` contiene la configuración web del proyecto `sandbox-a806a`. **No es un secreto**: identifica el proyecto ante Google y viaja a cada navegador. La protección está en las reglas y en los proveedores habilitados. Con `VITE_USE_EMULATORS=1` se usa el proyecto ficticio `demo-nuque` de los emuladores.

## Consecuencias

- **Pasos manuales en la consola, una vez:**
  - habilitar los proveedores Anónimo y Google;
  - agregar `nuque-demo.web.app` a los dominios autorizados;
  - crear la base de datos Firestore, cuya región no se puede cambiar después.
- **Datos anónimos sin dueño.** Las sesiones anónimas que nadie vuelve a abrir dejan datos huérfanos. Se ofrece «Borrar mis datos» (ADR-0009), y la limpieza automática de cuentas anónimas requiere Identity Platform, que queda fuera del alcance.
