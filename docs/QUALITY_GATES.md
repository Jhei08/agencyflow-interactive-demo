# Quality gates / Controles

Run npm ci with a reviewed lockfile, then npm run check. Each step stops on failure in this order.

1. TypeScript
2. ESLint with zero warnings
3. Prettier check
4. Vitest unit and static rendering tests
5. Vite build after type checking

Inspect dist for the entry HTML and local CSS and JavaScript only. Record sizes, review npm audit and scan all staged files for secrets before push. No forced fixes.

CI uses a read-only job and a ten-minute timeout. Leave FREE_CI_CONFIRMED unset until included minutes and a hard spending limit preventing charges are verified. A skipped job is not a pass.

Antes de publicar se requiere revisión técnica, pruebas de navegador y accesibilidad, verificación de la ruta base, coste cero y aprobación expresa. Mantener el repositorio privado. No hay despliegue automático.

## 2026-12-24 — Initial attempt

Registry access failed with EACCES. No lockfile, npm ci or audit result. All six verification scripts exited 1 due to missing tools. Neither Vitest test ran. Node directly checked the English default, locale keys and Spanish notice successfully. No build artifact or remote CI result.

## 2026-12-24 — After installation

The owner reported a successful npm ci with 173 installed packages and zero vulnerabilities among 174 audited packages. Local offline checks confirmed all twelve direct pins. Lockfile v3 includes 199 package entries excluding the root, including platform variants. All declare npm registry sources and SHA-512 integrity.

Type checking, ESLint, both Vitest cases and the production build passed individually. Prettier initially rejected two files and stopped the combined check. Formatting only those files resolved the discrepancy.

Artifact bytes, followed by gzip bytes per file using Node zlib.gzipSync defaults.

- HTML 413 / 281
- CSS 763 / 462
- JavaScript 219520 / 67975
- Total 220696 / 68718

Static inspection found both notices in the bundle and only local asset references in HTML. Browser interaction, observed network traffic and remote CI remain unverified.

Final local run: all six scripts exited 0, including the combined check. Two distinct tests passed and none failed.

## Foundation acceptance — 2026-12-24

Owner evidence at a012c945a2bccf4926fee64b65575f05442b6135 includes matching private GitHub HEAD, seven commits, successful Actions with zero additional spending budget, desktop rendering in English and Spanish, a mobile screenshot and initial network inspection with HTML, JS and CSS only. The owner also confirmed npm ci and zero audit findings. These observations apply to the foundation only.

Local inspection found a clean branch, intact history and the matching cached origin tracking ref. Local npm run check passed with two tests. No live remote query. Before integration, compare the new foundation tip to the remote, verify CI and obtain authorization. Only the reviewed foundation belongs in main and the annotated v0.1.0 tag.

### AF-TECH-001 — Open

The pinned setup-node v4 action uses the deprecated internal Node 20 runtime. The application toolchain stays on Node 26.15.1. Proposed follow-up after runner compatibility review (runner 2.327.1 or newer): [setup-node v6.0.0](https://github.com/actions/setup-node/releases/tag/v6.0.0) at [2028fbc5c25fe9cf00d9f06a71cc4710d4507903](https://github.com/actions/setup-node/commit/2028fbc5c25fe9cf00d9f06a71cc4710d4507903), internal Node 24, with package-manager-cache disabled. Verify in CI before closing.

## Phase 3 — Local verification

Vitest passed 111 tests in six files, including the two existing preview tests, 87 new domain cases and 22 integration cases. Five synthetic examples reproduced the documented scores. See [parity matrix](DOMAIN_PARITY.md). No new dependencies. No engine import in the preview build. Remote synchronization and CI for the new commits remain pending.

All six npm scripts exited 0. The preview still totals 220696 bytes and 68718 gzip bytes using the same per-file method above. Staged-file pattern checks and static asset inspection found no credential indicators or business endpoints. This is a heuristic check, not live network monitoring.
