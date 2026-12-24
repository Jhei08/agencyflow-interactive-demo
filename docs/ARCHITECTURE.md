# Architecture / Arquitectura

React renders App from src/main.tsx. The only state is the selected locale. Typed messages in src/i18n use English as the default and define the Spanish keys from the English shape. Keep HTTP statuses and error identifiers outside translations.

La presentación usa CSS local. No hay entradas de usuarios, almacenamiento, telemetría, HTML dinámico ni conexiones empresariales. Se admiten únicamente datos sintéticos. No incorporar credenciales ni exportaciones.

## Phase 3 — Standalone engine

The UI does not import the engine. Tests invoke application/simulateLead with a parsed unknown body, optional key, a store and optional clock/UUID runtime. Domain modules own validation, normalization, scoring, UTF-8 canonical identity and replay decisions. Infrastructure provides a memory store that copies flat rows on both read and append. All row fields are scalars. Reset clears the instance.

Trace stages start skipped. Successful operations mark completed, invalid input and conflicts mark their rejecting stage failed. Lookup and append failures produce generic 500 responses. No retry is attempted. Read failures are represented by a thrown error or rejected promise instead of Sheets error items. The typed store retains null for a blank budget. No spreadsheet adapter is involved.

El resultado distingue mode=simulation y storage=memory. El campo persisted reproduce la respuesta original y solo indica almacenamiento simulado. El desglose corresponde a la solicitud normalizada. Un replay devuelve la fila original sin processed_at ni metadatos internos. Esperar cada operación antes de enviar otra o reiniciar. No hay exclusión mutua ni persistencia durable.

## Reference / Referencia

Phase 1 audited Lead Management v0.3. The portfolio reference workflow.sanitized.json identifies Validate and Normalize, Prepare Lead and Resolve Existing Lead. Compare with ARCHITECTURE.md and TEST_REPORT.md in the lead-management portfolio. D14 and D18 are partial. D15 and D16 document concurrent duplicates. No production guarantees apply.
