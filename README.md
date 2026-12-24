# AgencyFlow Interactive Demo

Technical preview with an English and Spanish simulation notice. No lead processing, storage or network integration. Phase 2 verification is blocked. See [quality gates](docs/QUALITY_GATES.md).

Vista previa bilingüe con datos exclusivamente sintéticos. No procesa ni guarda prospectos. La verificación sigue pendiente.

## Local setup

Use Node 26.15.1 and npm 11.21.3. Run commands inside this repository. In PowerShell use `npm.cmd`. The first connected setup must generate and review the missing lockfile with `npm.cmd install --package-lock-only --ignore-scripts`. Review resolved sources and integrity, commit package-lock.json and use `npm.cmd ci` for subsequent clean installations. Run `npm.cmd audit` and `npm.cmd run check`.

Use `npm.cmd run <script>` with these scripts.

- `dev` and `preview` start local development and build preview servers only when authorized.
- `typecheck` checks strict TypeScript. `lint` rejects warnings.
- `format` writes formatting. `format:check` checks without writing.
- `test` starts Vitest. `test:run` runs once with one worker.
- `build` checks types and creates dist. `check` runs the required checks in order.

## Direct pins pending installation

- react and react-dom 19.3.1
- @types/react 19.3.4 and @types/react-dom 19.3.0
- typescript 5.9.3, vite 8.4.5 and vitest 5.1.2
- eslint 10.17.0, @eslint/js 10.0.1, typescript-eslint 8.77.0 and eslint-plugin-react-hooks 7.1.1
- prettier 3.10.3

See [architecture](docs/ARCHITECTURE.md) and [decisions](docs/adr/001-foundation.md).
