# Quality gates / Controles

For the original interactive workspace see [Phase 4 checks](PHASE4.md). The earlier browser and remote evidence below belongs to prior versions.

## Release browser review

Use the existing isolated Playwright installation in .npm-cache/browser and installed Chrome. For the isolated installation command see [Phase 4](PHASE4.md). The script routes requests to the compiled HTML, CSS, JavaScript and local WOFF2 files in memory and rejects other requests. Run from the repository in PowerShell.

```powershell
npm.cmd run check
if ($LASTEXITCODE) { throw 'Local check failed' }
node scripts/browser-check.mjs
if ($LASTEXITCODE) { throw 'Browser check failed' }
$env:AGENCYFLOW_BROWSER = 'msedge'
try {
    node scripts/browser-check.mjs
    if ($LASTEXITCODE) { throw 'Edge check failed' }
} finally {
    Remove-Item Env:AGENCYFLOW_BROWSER
}
Get-ChildItem test-results/release-* -Filter '*-scene-*.png'
```

See [the workflow profile](REFINEMENT.md) for the separate measurement command. The browser check also covers keyboard menu access, restoring drafts, HTTP 422, simulated storage failure and cancellation on space changes and reset. Scene captures use zero-based indices 0–4. Local headless Chrome and Edge passed 320, 375, 768, 1024, 1440 and 1920 px. The script checks dialog overflow, navigation, reset, validation, conflict, scoring details, Escape, restored focus and workspace regressions. It checks reduced motion, playback and motion suppression at 1440 and fullscreen entry and exit at 1920 × 1080. Inspect captures for typography and visual hierarchy. They use reduced motion and cannot establish animation quality alone.

Estas pruebas no certifican conformidad WCAG ni sustituyen la revisión con lectores de pantalla, dispositivos físicos y otros navegadores.

## Required checks

Run npm ci with a reviewed lockfile, then npm run check. Each step stops on failure in this order.

1. TypeScript
2. ESLint with zero warnings
3. Prettier check
4. Vitest unit and static rendering tests
5. Vite build after type checking

Inspect dist for HTML, local CSS, JavaScript, WOFF2 files and license notices. See [release evidence](RELEASE.md). Record sizes, review npm audit and scan all staged files for secrets before push. No forced fixes.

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

### AF-TECH-001 — Local fix, remote verification pending

The foundation pins setup-node v4 with the deprecated internal Node 20 runtime. Rechecked [v6.0.0](https://github.com/actions/setup-node/releases/tag/v6.0.0) at [2028fbc5c25fe9cf00d9f06a71cc4710d4507903](https://github.com/actions/setup-node/commit/2028fbc5c25fe9cf00d9f06a71cc4710d4507903). Selected the later stable [v7.2.0 release](https://github.com/actions/setup-node/releases/tag/v7.2.0). Its [pinned manifest](https://github.com/actions/setup-node/blob/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce/action.yml) uses Node 24 internally and accepts package-manager-cache. Keep it false. The [runner requirement](https://github.com/actions/setup-node/blob/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce/README.md) is 2.327.1 or newer. Project Node remains 26.15.1.

Retained [checkout v6.0.2](https://github.com/actions/checkout/releases/tag/v6.0.2) at [de0fac2e4500dabe0009e67214ff5f5447ce83dd](https://github.com/actions/checkout/commit/de0fac2e4500dabe0009e67214ff5f5447ce83dd) with credential persistence disabled. No billing or deployment changes.

Close only after recording the new engine run URL, SHA, actual runner version, successful verify steps and inspection of run annotations and logs without the Node 20 action warning. A green workflow with a skipped job is insufficient. The historical foundation still has the old pin.

## Phase 3 — Local verification

Vitest passed 111 tests in six files, including the two existing preview tests, 87 new domain cases and 22 integration cases. Five synthetic examples reproduced the documented scores. See [parity matrix](DOMAIN_PARITY.md). No new dependencies. No engine import in the preview build. Remote synchronization and CI for the new commits remain pending.

All six npm scripts exited 0. The preview still totals 220696 bytes and 68718 gzip bytes using the same per-file method above. Staged-file pattern checks and static asset inspection found no credential indicators or business endpoints. This is a heuristic check, not live network monitoring.

## Phase 3 — CI governance

The owner confirmed private synchronization at 5bf053a and 62862f9. The cached tracking refs matched both. See [controlled synchronization](BRANCHES.md) for the follow-up commits.

- Push verifies the tip of main or any feat/** branch. PRs targeting main test the merge ref separately. Keep branch names lowercase because [concurrency groups](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#concurrency) are case insensitive.
- Group by workflow and full ref. Newer runs supersede older runs on that ref. Separate PR numbers and branch refs remain independent. A manual run on the same ref can cancel the push run, so avoid dispatch during release verification.
- [Manual dispatch](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch) requires the updated workflow on the default branch. The cached default was feat/project-foundation. Creating main alone does not update the default or its workflow.
- Use only standard ubuntu-latest, contents read, ten-minute job timeout, FREE_CI_CONFIRMED and the confirmed zero-spend controls. Check available included minutes before remote work. Never treat absent, skipped, cancelled or stale checks as approval.
- Local validation uses the installed Prettier YAML parser and structural assertions for triggers, group, cancellation, permissions, job guard, runner, timeout, SHA pins, inputs and commands. GitHub expression evaluation still requires a remote run.

Governance rerun after 8ec5703: typecheck, lint, format:check, test:run, build and check all exited 0. Six test files passed with 111 distinct cases and zero failures both alone and inside check. YAML structural assertions passed. The ten PowerShell snippets parsed without remote execution. No new packages, engine edits or changes to the billing controls.
