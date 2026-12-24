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

## 2026-12-24

Registry access failed with EACCES. No lockfile, npm ci or audit result. All six verification scripts exited 1 due to missing tools. Neither Vitest test ran. Node directly checked the English default, locale keys and Spanish notice successfully. No build artifact or remote CI result.
