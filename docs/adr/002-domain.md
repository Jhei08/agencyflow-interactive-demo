# ADR 002 — Domain simulation / Simulación del dominio

Accepted for Phase 3.

- Treat the v0.3 nodes as the executable reference. Keep one explicit validator to match normalization order, the original email pattern, error messages, optional null handling and body-error precedence. Zod would still require custom checks and adds a dependency.
- Keep points and thresholds in scoring.ts. UI translations do not own technical values or statuses.
- Use Web Crypto and a replaceable clock and UUID source for deterministic tests. A secure context providing crypto.randomUUID is required before a request can be identified.
- Use the first matching row as the workflow does. A snapshot read and a later append are separate. No guarantee of concurrent uniqueness.
- Keep test expectations independent. Use a fixed digest generated with Node createHash and the public portfolio examples. No extra dependency or coverage tool.

Los nodos v0.3 y la exportación sanitizada coinciden en las reglas revisadas. El diagrama de arquitectura resume el flujo. Los detalles del código determinan la precedencia de errores, la distinción de mayúsculas en service y los campos del replay. Los límites de producción documentados permanecen vigentes.
