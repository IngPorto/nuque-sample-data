# ADR-0008: Ruta de retos con comprobación automática

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Decisión

**Ocho retos** (`src/learn/challenges.ts`), uno por concepto, en orden:

| # | Reto | Concepto | Origen |
|---|---|---|---|
| 1 | Hola, mundo | responder | Figs. 31-32 de la tesis |
| 2 | Saluda por nombre | parámetros de URL | — |
| 3 | Decide según un valor | decisiones y valor inválido | **tarea CP02** de la prueba de usabilidad |
| 4 | Datos que no van en la URL | cuerpo POST; las contraseñas no van en la URL | tarea de la entrevista, adaptada |
| 5 | Pedido de postres | JSON y objetos | escenario de la entrevista |
| 6 | Rechaza pedidos inválidos | códigos 201/400 y validación | — |
| 7 | Envía a otra dirección | 302 y 404 | — |
| 8 | Tu propio servicio | entrada, proceso y salida | — |

**Cada reto trae:**
- el objetivo en una frase y el concepto web;
- el origen, cuando viene de la tesis;
- el método y un cajón reducido;
- pruebas, que son peticiones simuladas con lo que se espera;
- tres pistas progresivas (qué bloque, cómo combinarlo, la estructura completa);
- y una **solución de referencia**, escrita con un constructor compacto del JSON de Blockly (`build.ts`).

**Comprobación** (`grade.ts`):
- Compara el estado, el cuerpo exacto o parcial, los campos JSON, la redirección y el tipo.
- Al comparar texto ignora mayúsculas, tildes, espacios dobles y el punto final: se evalúa el concepto, no la tipografía.
- Cada fallo dice **qué se esperaba y qué llegó**. Si el número llega como texto, sugiere «a número».
- Si todas las pruebas fallan por la misma causa, la muestra una sola vez.

**Ayudas para cada barrera de Ko et al.:**
- **Diseño:** objetivo y concepto.
- **Selección:** cajón reducido, «Frecuentes» y la pista 1.
- **Coordinación:** huecos con tipo, «si/sino» armado y la pista 2.
- **Uso:** tooltips y lenguaje llano.
- **Comprensión:** simulador, JavaScript y el bloque que falló.
- **Información:** consola y esperado frente a obtenido.

**Solución:**
- Se habilita tras **2 comprobaciones fallidas o las 3 pistas**, con confirmación.
- Se puede deshacer con Ctrl+Z.
- Si se ve, queda registrado como `hints = 4`.

**Métricas por reto** (las de la tesis):
- **tiempo activo**, que solo cuenta con la pestaña visible y se congela al resolver;
- comprobaciones, fallidas y pistas;
- fechas de inicio y de resolución;
- el workspace, para retomar donde se dejó.

## Verificación

`tests/challenges.test.ts`: en ES y EN, cada solución de referencia pasa todas sus pruebas y una respuesta fija equivocada no pasa (28 casos).

## Consecuencias

- Agregar un reto es agregar un objeto con pruebas y solución; la prueba automática lo valida en ambos idiomas.
- El reto 3 reproduce exactamente la tarea de 2019, así que permite comparar tiempos con los 5 participantes originales.
