# ADR-0009: Modo docente y privacidad

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Decisión

**Flujo:**
1. El docente entra con Google, crea un grupo (nombre y retos asignados) y obtiene un **código de 6 caracteres** sin 0/O ni 1/I/L, para dictarlo en clase.
2. Comparte el código o el enlace `/unirse/CODIGO`.
3. El estudiante, **sin crear cuenta** (sesión anónima), elige el nombre con el que su docente lo verá y se une.
4. Al unirse se copia su progreso actual al grupo, y desde ahí cada cambio se refleja en tiempo real.

**Vista del docente** (`/docente/:gid`): una tabla de estudiantes por reto con estado, tiempo, comprobaciones, fallidas y pistas, y si vio la solución. Una fila final resume cuántos lo resolvieron y la mediana de tiempo. Se puede **exportar a CSV** (UTF-8 con BOM, para Excel), retirar estudiantes, editar los retos y eliminar el grupo.

**Privacidad:**
- El docente ve solo el **alias** que eligió el estudiante y su progreso en los retos. No ve su correo, sus proyectos ni su código.
- El estudiante puede salir del grupo; su progreso personal no se borra.
- Desde «Tu cuenta» se pueden **borrar todos los datos**: proyectos, publicados, progreso, grupos propios y membresías, y después la cuenta.
- Lo explican el diálogo de unirse, la cuenta y `/acerca#privacidad`.

**Por qué el docente necesita Google:** un grupo no puede depender de la sesión de un navegador. La regla lo exige (ADR-0006).

## Consecuencias

- Permite replicar la prueba de usabilidad de la tesis con un grupo real: tiempo activo y comprobaciones del reto 3 frente a los 17 minutos de media de 2019.
- El CSV usa alias, no identificadores personales.
- Lo que no se hace: roles de varios docentes por grupo, fechas límite ni calificaciones. Quedan como trabajo futuro.
