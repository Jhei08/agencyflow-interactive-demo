# ADR 001 — Isolated preview / Vista previa aislada

Accepted for Phase 2.

- Keep an independent private repository and review feature branches before main. No release until approval.
- Use React state and typed dictionaries to avoid a translation dependency. Keep domain rules out of presentation.
- Use TypeScript 5.9.3 within the documented typescript-eslint range. Defer Zod pending parity tests and Playwright until browser verification.
- Use local CSS and static rendering tests to avoid browser downloads. Interaction and accessibility checks remain pending.

La separación limita el alcance de los cambios al proyecto de demostración. La pantalla no ejecuta n8n ni acredita persistencia o concurrencia.
