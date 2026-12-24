# Architecture / Arquitectura

React renders App from src/main.tsx. The only state is the selected locale. Typed messages in src/i18n use English as the default and define the Spanish keys from the English shape. Keep HTTP statuses and error identifiers outside translations.

La presentación usa CSS local. No hay entradas de usuarios, almacenamiento, telemetría, HTML dinámico ni conexiones empresariales. Se admiten únicamente datos sintéticos. No incorporar credenciales ni exportaciones.

Future domain modules own normalization, validation and scoring once. Application code will sequence operations. Infrastructure will provide browser primitives and temporary memory. These layers have no implementation yet.

## Reference / Referencia

Phase 1 audited Lead Management v0.3. The portfolio reference workflow.sanitized.json identifies Validate and Normalize, Prepare Lead and Resolve Existing Lead. Compare with ARCHITECTURE.md and TEST_REPORT.md in the lead-management portfolio. D14 and D18 are partial. D15 and D16 document concurrent duplicates. No production guarantees apply.
