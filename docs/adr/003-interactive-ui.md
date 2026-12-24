# ADR 003 — Interactive UI / Interfaz interactiva

Accepted for local implementation on feat/interactive-ui.

- Keep the engine as the only processing path. Expose the existing numerical scoring tiers as constants consumed by the function and the explanation panel. React never assigns points or classifies a lead.
- Restrict contact fields, messages and idempotency keys to synthetic options. Allow numeric budget entry. Keep localized display labels separate from wire values.
- Run prerequisites explicitly. Guided examples generate a new synthetic address and key based on the next attempt number. The second draft becomes available only after a real 201. Never insert canned rows.
- Use a session-local synchronous guard and React subscriptions. Serialize only requests from this UI. Do not infer concurrency protection for n8n.
- Keep the response immediately available. Use decorative CSS motion and disable it with reduced motion. No artificial timings.
- Keep browser tools out of the application dependency graph. The optional script intercepts page requests and serves only the compiled assets using an isolated Playwright installation.

La interfaz requiere un navegador con JavaScript y Web Crypto. El renderizado estático de App conserva el aviso y la alternativa sin campos. Las pruebas de componentes montan sus vistas por separado para comprobar los controles y la salida. Esta evidencia no reemplaza las pruebas de interacción en un navegador.
