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
