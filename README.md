# AgencyFlow Interactive Demo

The English and Spanish preview screen has no lead processing, storage or network integration. See [quality gates](docs/QUALITY_GATES.md) and [private synchronization](docs/BRANCHES.md).

The browser preview remains unchanged. Phase 3 adds a separate TypeScript engine used by tests. Use synthetic inputs only. In a secure context with Web Crypto, create one MemoryLeadStore per session and await each operation before starting the next.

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

El motor de Fase 3 simula solicitudes secuenciales en memoria. La interfaz aún no lo invoca. Consultar la [matriz de paridad](docs/DOMAIN_PARITY.md) y el [procedimiento de sincronización de ambas ramas](docs/BRANCHES.md).

Vista previa bilingüe con datos exclusivamente sintéticos. El propietario verificó ambos idiomas y la CI de la fundación en a012c94.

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
