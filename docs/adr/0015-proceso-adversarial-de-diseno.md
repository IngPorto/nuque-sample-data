# ADR-0015: Proceso adversarial de diseño

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Decisión

Se repite el proceso que funcionó en Tabica, con una rúbrica centrada en las heurísticas de Nielsen:

- **Brief de identidad:** `docs/design/identity-brief.md`.
- **Rúbrica:** `docs/design/adversarial-criteria.md`.
  - Nielsen: 40 pts, una prueba de refutación por heurística.
  - Identidad: 20 pts, con la prueba del logotipo tapado y la de intercambio.
  - UI y accesibilidad: 30 pts, con contraste medido, responsive y teclado.
  - Anti «AI slop»: 10 pts.
  - Se aprueba solo con 0 P0, 0 P1 y ≥ 80 puntos.
- **Agentes:**
  - `.claude/agents/nuque-design-critic.md` busca razones para rechazar, mide y entrega evidencia, y no edita código;
  - `.claude/agents/nuque-visual-designer.md` corrige solo lo señalado.
- **Contraste:** `docs/design/contrast-audit.js`, reutilizado de Tabica.
- **Registro de rondas:** `docs/design/iterations.md`.

## Consecuencias

- Cada ronda deja evidencia y se puede repetir.
- El crítico prueba la app contra los emuladores, así que no consume cuota del proyecto real.
