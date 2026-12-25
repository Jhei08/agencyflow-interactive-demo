# AgencyFlow Interactive Demo

**[Interactive demo / Demostración interactiva](https://jhei08.github.io/agencyflow-interactive-demo/)**

When enquiries arrive through different channels, a sales team needs to decide whom to contact first and avoid following up twice. AgencyFlow shows how a single enquiry becomes a validated, prioritized record. Start **Guided demo** to follow a synthetic example in about a minute.

Cuando llegan consultas por distintos canales, el equipo necesita decidir a quién responder primero y evitar contactos duplicados. Abre **Demostración guiada** para seguir una solicitud ficticia desde la validación hasta la clasificación. Elige **ES** para ver el recorrido en español.

[Watch the animated demo / Ver la demostración animada](https://youtu.be/o1-6I7-BwiA) · 90 s · Español · Narración generada por inteligencia artificial con Supertonic 3.

## Explore / Explorar

- **Home · Inicio** — Follow the five scenes or open Presentation. The tour has its own session.
- **Simulator · Simulador** — Run a qualified lead twice. Compare the score, trace and single record. Try a changed key or budget.
- **Lab · Laboratorio** — Edit JSON, simulate lookup and storage failures, and compare the last 50 requests and responses.

Use synthetic data only. This browser simulation is separate from the [original n8n workflow](https://github.com/Jhei08/agencyflow-lead-management). It does not contact a CRM, spreadsheet or live workflow. Sessions process one request at a time. Created records accumulate in tab memory until reset or reload. Scores illustrate rules and do not predict sales.

Usa solo datos ficticios. La simulación no ejecuta n8n ni escribe en sistemas externos. Reiniciar o recargar borra la sesión. Los ejemplos secuenciales no demuestran garantías de concurrencia ni validación para producción.

## Architecture and local checks / Arquitectura y pruebas

React renders the bilingual interface. A TypeScript session calls `simulateLead` for validation, scoring, idempotency and deduplication. Web Crypto identifies requests and a memory store isolates each session. Vite produces a static site. Use a secure browser context such as HTTPS or localhost.

With Node 26.15.1 and npm 11.21.3, run in PowerShell from the repository root.

```powershell
npm.cmd ci
npm.cmd run check
npm.cmd run preview -- --host 127.0.0.1
```

Open the address printed by Vite including `/agencyflow-interactive-demo/`. For development use `npm.cmd run dev`. The check runs strict type checking, ESLint, Prettier, Vitest and the build. [Local QA](docs/RELEASE.md) records 141 passing tests and Chrome and Edge checks at six widths. These are local results, not evidence of public deployment or WCAG certification.

[Architecture](docs/ARCHITECTURE.md) · [Parity and limits](docs/DOMAIN_PARITY.md) · [Browser tests](docs/QUALITY_GATES.md) · [Deployment](docs/PAGES.md)

## Rights / Derechos

All rights in original AgencyFlow code are reserved by their respective holders. Public access does not grant a general license to reuse it. Rights under applicable law and the [GitHub Terms of Service](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service) remain unaffected. Third-party dependencies and assets retain their own licenses.

Los titulares se reservan los derechos sobre el código original de AgencyFlow. El acceso público no concede una licencia general de reutilización. Se mantienen los derechos derivados de la ley y de las condiciones de GitHub. Las dependencias y los activos de terceros conservan sus propias licencias.

[Third-party notices](public/THIRD-PARTY-NOTICES.txt) · [Font sources and licenses](docs/REFINEMENT.md)
