# AgencyFlow Interactive Demo

Select **Qualified lead**, run the simulation and run it again. The first request creates one synthetic record. The second returns that record. Check the score factors, trace and HTTP response. Try **Key conflict** to compare two different requests under one key. Session counters start at zero.

The bilingual UI calls the TypeScript engine in a secure browser context with Web Crypto. Use synthetic inputs only. The tab holds records temporarily. Reset or reload to clear them. No live workflow, customer system or spreadsheet is involved. External links open the original public portfolio or video on demand. See [verification and synchronization](docs/PHASE4.md).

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

## Local setup

Use Node 26.15.1 and npm 11.21.3. Run commands inside this repository. For a clean installation in PowerShell use `npm.cmd ci` with the committed lockfile. Run `npm.cmd audit` and `npm.cmd run check`.

Use `npm.cmd run <script>` with these scripts.

- `dev` and `preview` start local development and build preview servers only when authorized.
- `typecheck` checks strict TypeScript. `lint` rejects warnings.
- `format` writes formatting. `format:check` checks without writing.
- `test` starts Vitest. `test:run` runs once with one worker.
- `build` checks types and creates dist. `check` runs the required checks in order.

## Direct dependency versions

- react and react-dom 19.3.1
- @types/react 19.3.4 and @types/react-dom 19.3.0
- typescript 5.9.3, vite 8.4.5 and vitest 5.1.2
- eslint 10.17.0, @eslint/js 10.0.1, typescript-eslint 8.77.0 and eslint-plugin-react-hooks 7.1.1
- prettier 3.10.3

See [architecture](docs/ARCHITECTURE.md) and [decisions](docs/adr/001-foundation.md).
