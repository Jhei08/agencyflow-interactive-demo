# AgencyFlow Interactive Demo

AgencyFlow simulates sequential lead processing in a browser. It uses synthetic examples and temporary memory. It does not run n8n, sync a CRM or provide production concurrency guarantees.

Esta demostración reproduce el flujo comercial con datos sintéticos. No ejecuta el workflow original ni guarda registros fuera de la sesión. Usa solo ejemplos ficticios, también en el editor JSON.

Start **Guided demo** for a five-scene walkthrough. Choose **Presentation** for a wider stage. Use the arrows, numbered steps or Play. Escape leaves presentation, then closes the tour. The workspace keeps its own records. Choose **Simulator** for the form and records, or **Lab** for the JSON editor, inspector and history. The menu beside the language switch contains motion preferences and external links.

Abre **Demostración guiada** para seguir una consulta comercial. En **Presentación**, usa las flechas, los números o **Reproducir**. Puedes pausar, ajustar la velocidad, omitir el movimiento y abrir el inspector. Escape sale de la presentación y después del recorrido. Reiniciar el recorrido conserva el espacio de trabajo. **Simulador** reúne el formulario, el flujo y los registros. **Laboratorio** contiene el editor JSON, el inspector y el historial.

See [performance and font provenance](docs/REFINEMENT.md), [presentation and motion](docs/adr/005-presentation.md) and [local checks](docs/QUALITY_GATES.md).

## Interactive workspace

Select **Qualified lead**, run the simulation and run it again. The first request creates one synthetic record. The second returns that record. Check the score factors, trace and HTTP response. Try **Key conflict** to compare two different requests under one key. Session counters start at zero.

The bilingual UI calls the TypeScript engine in a secure browser context with Web Crypto. Use synthetic inputs only. The tab holds records temporarily. Reset or reload to clear them. No live workflow, customer system or spreadsheet is involved. External links open the original public portfolio or video on demand. See [release checks and known limitations](docs/RELEASE.md).

```ts
import { simulateLead } from './src/application/simulateLead';
import { MemoryLeadStore } from './src/infrastructure/memoryLeadStore';

const store = new MemoryLeadStore();
const request = {
  body: { name: 'Demo', email: 'demo@example.com', service: 'CRM' },
  idempotencyKey: 'demo-1',
};
const created = await simulateLead(request, store);
const replay = await simulateLead(request, store);
store.reset();
```

Selecciona ES, ejecuta el prospecto cualificado y reenvíalo. Verás dos solicitudes y un único registro. Los escenarios de duplicado, repetición y conflicto requieren crear el original y enviar una segunda solicitud. Revisa el inspector y la [matriz de paridad](docs/DOMAIN_PARITY.md). Las pruebas visuales de la fundación no validan esta nueva interfaz.

## API Playground / Laboratorio de API

Use synthetic data only. Choose a lookup or storage failure before submitting a fresh valid lead. Restore the example to clear the fault, then submit twice for creation and replay. A replay skips storage. Compare malformed JSON (422) with invalid fields (400). History keeps the latest 50 attempts in this tab. Confirm reset to clear records, history, editor and totals.

Usa solo datos sintéticos. Elige un fallo de consulta o almacenamiento con un prospecto nuevo. Restablece el ejemplo y ejecuta dos veces para crear y repetir. El historial permite filtrar y revisar las 50 solicitudes más recientes sin reenviarlas. Consulta los [límites locales](docs/adr/004-advanced-simulation.md).

## Local setup

Use Node 26.15.1 and npm 11.21.3. Run commands inside this repository. For a clean installation in PowerShell use `npm.cmd ci` with the committed lockfile. Run `npm.cmd audit` and `npm.cmd run check`.

Use `npm.cmd run <script>` with these scripts.

- `dev` and `preview` start local development and build preview servers only when authorized.
- `typecheck` checks strict TypeScript. `lint` rejects warnings.
- `format` writes formatting. `format:check` checks without writing.
- `test` starts Vitest. `test:run` runs once with one worker.
- `build` checks types and creates dist. `check` runs the required checks in order.

Vite serves the static project under `/agencyflow-interactive-demo/`. Open that path on the local URL printed by Vite. A refresh starts a fresh session on Home. See [browser tests](docs/QUALITY_GATES.md) and [Phase 7 prerequisites](docs/RELEASE.md).

## Distribution notices

Keep [third-party notices](public/THIRD-PARTY-NOTICES.txt) and the three font licenses with the build. See [font sources](docs/REFINEMENT.md). These notices cover third-party materials. The repository contains no separate open-source license for AgencyFlow code.

## Direct dependency versions

- react and react-dom 19.3.1
- @types/react 19.3.4 and @types/react-dom 19.3.0
- typescript 5.9.3, vite 8.4.5 and vitest 5.1.2
- eslint 10.17.0, @eslint/js 10.0.1, typescript-eslint 8.77.0 and eslint-plugin-react-hooks 7.1.1
- prettier 3.10.3

See [architecture](docs/ARCHITECTURE.md) and [decisions](docs/adr/001-foundation.md).
