# ADR 004 - Advanced simulation / Simulación avanzada

Accepted locally for 5.1.

- Extend ADR 003 with a free-text synthetic editor. Session checks 16,384 UTF-16 units for raw JSON and 256 for the optional key before parsing or counting. The editor allows one extra unit to flag overflow. The domain still validates key syntax and its 128-character limit. Empty key means omitted.
- Keep the raw submission for display as escaped text. Parse once with JSON.parse. D10 establishes HTTP 422 before workflow execution. Record only that status, mark receipt failed and skip domain stages. No invented response body or workflow ID. Valid JSON including null goes through simulateLead.
- Wrap LeadStore per submission. Throw before the selected operation. Existing resolution can skip append. Keep the adapter out of snapshot reads and reset. No retries.
- Keep the last 50 completed attempts newest first, with session sequence and ISO start time. Raw bodies occupy at most 819,200 UTF-16 units plus keys, results and metadata. This bounds history independently of the session store, which retains all created rows until reset or reload. Update totals on completion only.

La sesión comparte el bloqueo entre ambos formularios. El historial conserva hasta 50 ejecuciones en memoria. Consultar o descartar entradas antiguas no cambia registros ni contadores. El reinicio confirmado borra la sesión completa.
