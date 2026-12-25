# Architecture / Arquitectura

React renders App from src/main.tsx. Typed messages in src/i18n default to English. Presentation labels change with the document language. The inspector preserves technical keys, synthetic payload values, HTTP statuses and the original error details.

La interfaz usa CSS y SVG locales. Los selectores ofrecen valores sintéticos y el presupuesto admite números sin moneda. El presupuesto vacío omite la propiedad y el cero se conserva. No hay persistencia ni telemetría. El portafolio público y el video son enlaces externos explícitos.

## Phase 3 — Standalone engine

Tests and the session controller invoke application/simulateLead with a parsed unknown body, optional key, a store and optional clock/UUID runtime. Domain modules own validation, normalization, scoring, UTF-8 canonical identity and replay decisions. Infrastructure provides a memory store that copies flat rows on both read and append. All row fields are scalars. Reset clears the instance.

Trace stages start skipped. Successful operations mark completed, invalid input and conflicts mark their rejecting stage failed. Lookup and append failures produce generic 500 responses. No retry is attempted. Read failures are represented by a thrown error or rejected promise instead of Sheets error items. The typed store retains null for a blank budget. No spreadsheet adapter is involved.

El resultado distingue mode=simulation y storage=memory. El campo persisted reproduce la respuesta original y solo indica almacenamiento simulado. El desglose corresponde a la solicitud normalizada. Un replay devuelve la fila original sin processed_at ni metadatos internos. Esperar cada operación antes de enviar otra o reiniciar. No hay exclusión mutua ni persistencia durable.

## Phase 4 — Interactive workspace

App subscribes to one Session per mount with useSyncExternalStore. Session sets busy synchronously before asynchronous work, refuses simultaneous runs, edits and reset, and publishes the final snapshot in finally. Unsubscribing disconnects unmounted views. Changing the draft clears the prior attempt. The inspector reads the submitted snapshot even when a guided scenario has prepared a new draft.

The dashboard counts actual attempts, stored rows and high-priority rows. Replays and business duplicates have dedicated counters. Errors count invalid data, conflicts and failures separately from duplicate rejections. Workflow maps the seven trace stages directly and adds receipt and response boundaries. Animation highlights recorded outcomes without delaying the engine. The score card uses the returned lead and breakdown plus the shared thresholds in scoring.ts.

## Reference / Referencia

Phase 1 audited Lead Management v0.3. The portfolio reference workflow.sanitized.json identifies Validate and Normalize, Prepare Lead and Resolve Existing Lead. Compare with ARCHITECTURE.md and TEST_REPORT.md in the lead-management portfolio. D14 and D18 are partial. D15 and D16 document concurrent duplicates. No production guarantees apply.

## Increment 5.1

Both forms use Session.run. See [ADR 004](adr/004-advanced-simulation.md) for the simulated HTTP boundary, failure adapter and history. The inspector shows the latest submitted request. Historical selection is independent of the active draft and workflow.

## Increment 5.2

TourLauncher keeps the workspace mounted. Studio owns the native dialog and fullscreen lifecycle. Story controls scene selection and timing. SceneView consumes snapshots from application/tour and reuses Score, Workflow and Inspector. See [ADR 005](adr/005-presentation.md).

## Increment 5.3

App owns a local space selection without routes. Simulator and Lab share a session and remain mounted under hidden containers so filters, drafts and selection survive navigation. The browser cancels CSS playback when the workflow becomes hidden. A request count captured on entry suppresses stale playback until the next submission. Reset clears that count. Home mounts the independent guided tour on demand. See [performance evidence](REFINEMENT.md).

## Static distribution

Vite uses the fixed project base `/agencyflow-interactive-demo/` for HTML assets and CSS font URLs. Distribute the contents of `dist/` together, including notices. No API host, server routes or SPA fallback are required. Reloading the document creates a new in-memory session. See [release evidence](RELEASE.md).
