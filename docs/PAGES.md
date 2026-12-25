# Publicación controlada en GitHub Pages

El sitio es un ejemplo estático de portafolio con entradas ficticias. No procesa transacciones ni presta un servicio comercial alojado. Mantener este alcance y comprobar los [límites de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Antes del despliegue

1. Revisar los cambios desde la [auditoría local](RELEASE.md), referencias remotas, adjuntos, PR y registros de Actions antes de cambiar la visibilidad. No exponer información privada. Confirmar el bloqueo del gasto adicional y el margen incluido de cómputo y almacenamiento en [Billing](https://github.com/settings/billing). Usar solo runners estándar. Si no se puede garantizar un coste adicional de cero, detenerse.
2. Ejecutar `npm.cmd ci`, `npm.cmd run check` y `node scripts/verify-pages.mjs`. Este último comprueba el prefijo del proyecto, los archivos permitidos, las licencias y el límite de 200 KiB gzip para JavaScript.
3. Sincronizar la rama con `git push -u origin feat/public-release`. Abrir un PR a main, comprobar Quality en el SHA correcto y revisar el diff. Integrar con **Create a merge commit**. Comprobar Quality sobre el nuevo main. Una tarea omitida no es una aprobación.
4. Tras la revisión final y con autorización, en Settings → General → Danger Zone comprobar el nombre exacto Jhei08/agencyflow-interactive-demo antes de elegir Change visibility → Public. Comprobar que siguen activos Actions y la variable FREE_CI_CONFIRMED. Elegir Settings → Pages → Build and deployment → Source → GitHub Actions. Limitar el entorno github-pages a la rama main.
5. En Actions → Deploy Pages → Run workflow elegir main. Comprobar los jobs build y deploy, la URL del entorno y el commit. No usar una ejecución anterior como evidencia.

## Controles del workflow

[Deploy Pages](../.github/workflows/deploy-pages.yml) usa acciones oficiales con SHA completos y versiones junto a cada referencia. El build requiere el repositorio público autorizado, main y FREE_CI_CONFIRMED=true. El primer merge privado no publica. Una vez público, los pushes a main y el despacho manual desde main permiten publicar.

El build solo lee contenidos y empaqueta dist tras las pruebas y la comprobación de la punta de main. El artefacto se retiene un día. Solo deploy obtiene pages: write e id-token: write mediante el entorno github-pages. Los jobs tienen límites de diez minutos y la concurrencia serializa despliegues. No se usan secretos adicionales.

## Verificación

Abrir [el sitio](https://jhei08.github.io/agencyflow-interactive-demo/) sin sesión. Contrastar el SHA con el despliegue y los archivos HTTP con el build. Verificar recursos locales, avisos, consola, teclado, idiomas, navegación, datos sintéticos, recorrido, presentación, móvil y recarga. Guardar evidencias fuera del historial. Si falla, no etiquetar. Corregir mediante PR y verificar de nuevo.

Solo tras validar el sitio, asociar la etiqueta anotada v1.0.0 al SHA desplegado y verificar la referencia remota desreferenciada. No mover etiquetas anteriores ni crear una Release adicional.

Referencias oficiales: [workflow de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [costes de Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions) y [visibilidad del repositorio](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility).
