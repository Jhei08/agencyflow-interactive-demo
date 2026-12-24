# AgencyFlow Interactive Demo

Technical preview with an English and Spanish simulation notice. No lead processing, storage or network integration. See [quality gates](docs/QUALITY_GATES.md) and [private synchronization](docs/SYNC.md).

Vista previa bilingüe con datos exclusivamente sintéticos. No procesa ni guarda prospectos. La validación visual y la CI remota siguen pendientes.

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
