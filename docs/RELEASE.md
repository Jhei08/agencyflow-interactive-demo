# Fase 6 · Preparación para publicación

**Dictamen técnico**. El build de la rama de revisión es apto para una demostración estática secuencial. Requiere revisión del PR, CI y autorización del propietario antes de publicar. La etiqueta anotada v0.4.0 marca la base 099c0b1 (PR #3) y no contiene las correcciones posteriores. No mover la etiqueta. El campo privado de npm conserva su versión interna 0.0.0.

## Seguridad y privacidad

- En la base se revisaron las referencias locales alcanzables con git rev-list --objects --all y git cat-file --batch. Se examinaron 48 commits, cuatro etiquetas, 166 blobs y 68 rutas. Las coincidencias de revisión correspondieron a firmas, metadatos técnicos de Git y el lockfile. Los únicos binarios eran tres WOFF2. No se detectaron credenciales ni datos privados en la revisión. La búsqueda por patrones no garantiza ausencia absoluta ni abarca objetos remotos no disponibles, incidencias o registros de CI.
- La aplicación usa ejemplos sintéticos. El editor libre permite escribir otros datos. No introducir contactos reales ni secretos. JSON.parse procesa hasta 16.384 unidades UTF-16 y la clave local admite 256 antes de validar el dominio. React presenta texto escapado. No se identificaron evaluación dinámica, analítica, almacenamiento persistente ni llamadas empresariales. Copiar JSON escribe en el portapapeles solo a petición del usuario.
- Los enlaces HTTPS de vídeo y portafolio usan noopener y noreferrer. Se verificaron destinos y atributos sin abrirlos. Los navegadores solo solicitaron recursos permitidos del sitio.
- npm audit y npm audit --omit=dev devolvieron cero avisos en esta revisión. El lockfile v3 incluye 199 entradas de paquetes con origen npm y SHA-512. Las doce versiones directas instaladas coinciden. React, React DOM y Scheduler son MIT. Las herramientas y sus dependencias declaran licencias MIT, Apache-2.0, ISC, BSD-2-Clause, BSD-3-Clause, BlueOak-1.0.0, MPL-2.0 y CC-BY-4.0. No distribuir node_modules.
- El build incluye los avisos MIT de Meta y Vite y las tres licencias SIL OFL 1.1. Los WOFF2 de Inter, Manrope y JetBrains Mono coinciden con las copias locales de [las descargas documentadas](REFINEMENT.md). Mantener los avisos junto al artefacto.

## Pruebas locales

Node 26.15.1, npm 11.21.3 y Playwright aislado 1.66.1. Ver [comandos](QUALITY_GATES.md). Pasaron 141 pruebas en 11 archivos y todos los controles de npm.cmd run check. Vitest cubre validación, puntuación, creación, repetición, conflicto, duplicado, fallos, recuperación, historial, aislamiento y reinicio. Las pruebas del navegador incluyen teclado, foco, EN/ES, movimiento reducido, navegación, sesión, recorrido, presentación y fullscreen.

Chrome 159.0.8154.113 y Edge 159.0.4402.78 en modo headless pasaron 320, 375, 768, 1024, 1440 y 1920 px. Se comprobó pantalla completa a 1920 × 1080. Las capturas se guardan en test-results/release-chrome y test-results/release-msedge. Firefox no estaba instalado ni disponible en la caché de Playwright. No se verificaron dispositivos físicos ni lectores de pantalla. Los contrastes muestreados se mantienen entre 6,27 y 15,75 para texto y en 3,66 para el borde de control sobre superficie elevada. No se certifica WCAG.

Se probó además Vite Preview en 127.0.0.1 bajo /agencyflow-interactive-demo/ con ambos navegadores, salto al contenido, envío, acceso al inspector, carga de tres fuentes y recarga. Se observaron seis recursos distintos en total. La recarga volvió a Inicio con los contadores a cero. No se probó un despliegue remoto.

| Archivo            |   Bytes | Gzip o WOFF2 |
| ------------------ | ------: | -----------: |
| HTML               |     469 |          295 |
| CSS                |  22.763 |        6.410 |
| JavaScript         | 271.778 |       85.494 |
| Inter              |  48.256 |       48.256 |
| Manrope            |  24.836 |       24.836 |
| JetBrains Mono     |  21.168 |       21.168 |
| Avisos y licencias |  15.623 |        6.771 |

Total en disco de 404.893 bytes. Estimación inicial de 165.291 bytes con gzip por archivo de texto mediante Node y WOFF2 sin recomprimir, sin cabeceras. JetBrains Mono se solicita al mostrar contenido técnico. Los avisos no se cargan al abrir la aplicación. Límite de JavaScript de 204.800 bytes gzip.

## Incidencias

| ID          | Clasificación                     | Tratamiento                                                                                                   |
| ----------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| AF-UI-001   | Aplazada                          | Decisión del propietario. Sin cambios visuales.                                                               |
| AF-TECH-008 | No bloqueante                     | El historial conserva 50 ejecuciones. Los prospectos crecen hasta reiniciar o recargar. Usar sesiones breves. |
| AF-TECH-009 | No bloqueante                     | Versión aislada y comandos documentados. Depende de navegadores instalados fuera del lockfile.                |
| AF-TECH-010 | No bloqueante                     | Identidad técnica por commit. Confirmar atribución antes de exponer el historial.                             |
| AF-TECH-001 | No bloqueante para el build local | Conservar pendiente la revisión de anotaciones y runtime de CI remota antes de aprobar el PR.                 |

## Fase 7 · Solo tras autorización

1. Revisar cambios y nuevas referencias desde la auditoría. Confirmar presupuesto gratuito, visibilidad deseada, atribución, derechos sobre los contenidos y decisión sobre la licencia del código propio. No asumir que publicar la demo autoriza abrir el repositorio.
2. Sincronizar la rama de revisión y abrir PR hacia main. Verificar el SHA y los controles de CI ejecutados. Rechazar verificaciones omitidas, obsoletas o canceladas.
3. Tras la integración autorizada, reconstruir desde el commit aprobado con npm.cmd ci y npm.cmd run check. Repetir las auditorías npm y los controles de navegador. No reutilizar el artefacto original de v0.4.0.
4. Confirmar que el nombre del proyecto coincide con la subruta y revisar [las opciones de origen de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Si se autoriza y no implica costes, preparar un despliegue separado que entregue solo el contenido de dist, con index.html en la raíz del artefacto.
5. Verificar HTTPS, rutas, fuentes, navegación, recarga y red. Conservar el artefacto aprobado para restauración y suspender la publicación ante problemas de privacidad o funcionamiento.
