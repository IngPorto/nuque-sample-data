# ADR-0002: La investigación detrás de Nuque y su trazabilidad

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Contexto

El proyecto de grado *Herramienta de programación visual para crear servicios web* lo hizo David Portocarrero Caicedo, con la dirección de Simena Dinas, Ph. D. Es de la Maestría en Ingeniería de Software, Santiago de Cali, junio de 2019. Lo que este ADR toma de él:

- **Problema.** La curva de aprendizaje de los servicios web y las API es alta para quien empieza.
- **Propuesta.** Un entorno gráfico sobre Blockly para programar la lógica de un servicio sin depender del lenguaje que se domine.
- **Usuario objetivo.** Alguien con conocimientos de lógica de algoritmos (variables, condicionales, ciclos, funciones), no niños ni personas que nunca han programado.
- **Método.**
  - RUP combinado con Design Thinking.
  - 4 entrevistas, con una tarea cronometrada en Blockly.
  - Una encuesta enviada a 120 personas, con 43 respuestas.
  - 18 requisitos funcionales y 10 no funcionales.
  - La prueba de usabilidad CP02, con 5 participantes.
  - Una evaluación con las heurísticas de Nielsen.
- **Resultados.**
  - Los 5 participantes completaron la tarea, sin defectos funcionales.
  - El tiempo medio fue de unos 17 minutos; el más rápido, 12 min 21 s.
  - Defectos de uso: no se podía pulsar en todo el cuerpo de la tarjeta, la gente salía sin guardar, no encontraba el «sino» y el botón «atrás» del navegador no funcionaba.
  - Pedidos de los participantes: acceso rápido a los bloques, tutoriales, más contraste entre categorías y recomendaciones de buenas prácticas.
- **Trabajo futuro.** Tutoriales con retos, un depurador, una biblioteca de componentes, un precompilador de seguridad y una nueva prueba de usabilidad.

La tesis no plantea objetivos pedagógicos formales, pero cita a Ko, Myers y Aung (seis barreras de aprendizaje en sistemas para usuarios finales) y a Weintrop (el paso de bloques a texto).

## Decisión

1. **El eje de esta versión es la investigación.** La página `/investigacion` resume problema, método y resultados, e incluye una **tabla de trazabilidad**: cada hallazgo o pedido de la tesis junto a lo que cambia esta versión.
2. **La capa pedagógica se apoya en lo que cita la tesis:**
   - Una ayuda concreta para cada barrera de Ko et al.: diseño, selección, coordinación, uso, comprensión e información (detalle en ADR-0008).
   - El JavaScript generado siempre a la vista (Weintrop).
3. **Los ejercicios de la tesis se convierten en retos:** HolaMundo, CP02 (`genero`), la tarea de la entrevista (adaptada a POST) y el escenario de pedidos de postres.
4. **Las mismas métricas que en 2019,** para poder replicar el estudio: tiempo activo, comprobaciones, fallos y pistas. El modo docente las exporta a CSV (ADR-0009).
5. **Honestidad:** las ayudas se presentan como hipótesis de diseño que todavía no se han evaluado con personas.

## Consecuencias

- La demo sirve para mostrar el producto y como instrumento para una nueva ronda de evaluación.
- Datos personales: la página nombra al autor y a la directora, como en la portada de la tesis y en la sección de equipo del dashboard original, pero sin fotos.
