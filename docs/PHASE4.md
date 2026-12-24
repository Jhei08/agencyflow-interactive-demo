# Fase 4 — Verificación de la interfaz

Base local y referencia de seguimiento origin/main verificadas en 4a80863955eaad55a440e2da08c1a81f3011a573. Las etiquetas locales anotadas v0.1.0 y v0.2.0 apuntan respectivamente a 5bf053a y 4a80863. No se consultaron las etiquetas remotas desde el entorno aislado.

## Evidencia y alcance

Los seis comandos typecheck, lint, format:check, test:run, build y check terminaron con código 0. El análisis sintáctico del script opcional y de los tres bloques de PowerShell fue satisfactorio. No se ejecutaron esos bloques contra el remoto.

Vitest ejecutó 125 pruebas en siete archivos, incluidas las 111 anteriores y 14 de sesión y presentación. Se probaron los siete escenarios, entradas, aislamiento de registros, métricas, reinicio, bloqueo síncrono, rechazo asíncrono, desuscripción, idioma, errores accesibles, traza y JSON escapado. El renderizado de componentes se hizo con React en modo estático.

Build medido con Node zlib.gzipSync por archivo. HTML 413/283 bytes, CSS 12615/3997 y JavaScript 249009/78441 (original/gzip). Total 262037/82721 bytes. El presupuesto de JavaScript es de 204800 bytes gzip. Solo se encontraron recursos locales en el HTML y enlaces explícitos al portafolio y video en la aplicación. Los nombres CRM corresponden a un servicio sintético. No se añadieron dependencias al manifiesto.

Contrastes sRGB de referencia: texto principal 15.50:1 sobre la superficie, texto secundario 8.76:1, botón principal 10.02:1 y borde de control 4.24:1 sobre el fondo elevado. Revisar también el foco al navegar con Tab, Shift+Tab, Escape en el diálogo, lector de pantalla, zoom 200 %, reflujo, preferencias de movimiento, portapapeles denegado y teclado móvil. No se afirma conformidad WCAG.

## Navegador pendiente

El navegador integrado no estuvo disponible y Chrome y Edge sin interfaz no produjeron capturas aquí. Playwright no está instalado. Los anchos 320, 375, 768, 1024 y 1440 px quedan pendientes de verificación real.

Ejecutar este bloque en PowerShell con acceso al registro npm. Instala solo Playwright en una carpeta ignorada y usa Chrome instalado. No modifica el manifiesto de la aplicación. Para usar Edge, establecer $env:AGENCYFLOW_BROWSER = 'msedge' antes de ejecutar el script.

```powershell
Set-Location -LiteralPath "$HOME\AgencyFlow\interactive-demo" -ErrorAction Stop
npm.cmd run check
if ($LASTEXITCODE) { throw 'Falló la verificación local' }
New-Item -ItemType Directory -Force .npm-cache/browser | Out-Null
npm.cmd install --prefix .npm-cache/browser --no-save --package-lock=false --ignore-scripts --no-audit --no-fund playwright@1.66.1
if ($LASTEXITCODE) { throw 'No se instaló Playwright' }
node scripts/browser-check.mjs
if ($LASTEXITCODE) { throw 'Revisar prueba de navegador' }
Get-ChildItem test-results/phase4 -Filter *.png
git status -sb
```

El script usa el origen reservado https://agencyflow.test mediante interceptación local en memoria, sin servidor, sin abrir puertos ni permitir otras solicitudes de la página. Comprueba idioma, resultados, errores, traza, filtros, reinicio, ancho del documento y recursos solicitados. Genera cuatro capturas por ancho. Inspeccionarlas manualmente en test-results/phase4. El modo automatizado reduce el movimiento. Para revisar animación y teclado en la máquina propia, abrir el build con `npm.cmd run preview -- --host 127.0.0.1` y cerrar el proceso después con Ctrl+C.

## Sincronización privada con Git y PowerShell

Verificar en la web de GitHub la cuenta Jhei08, la visibilidad privada, minutos disponibles, gasto adicional cero y FREE_CI_CONFIRMED activo. No habilitar gasto. Tras revisión visual, ejecutar en el directorio indicado. El bloque verifica ambas etiquetas remotas, exige que main siga en el merge aprobado y se detiene ante una rama remota inesperada.

```powershell
Set-Location -LiteralPath "$HOME\AgencyFlow\interactive-demo" -ErrorAction Stop
$ErrorActionPreference = 'Stop'
$branch = 'feat/interactive-ui'
$base = '4a80863955eaad55a440e2da08c1a81f3011a573'
$url = 'https://github.com/Jhei08/agencyflow-interactive-demo.git'
function Assert-UiCommand {
    if ($LASTEXITCODE -ne 0) { throw "Error de Git $LASTEXITCODE" }
}
function Get-UiRemoteRef([string]$ref) {
    $lines = @(git ls-remote $url $ref)
    Assert-UiCommand
    foreach ($line in $lines) {
        $pair = $line -split '\s+'
        if ($pair[0] -and $pair[1] -ceq $ref) { return $pair[0] }
    }
}
$changes = git status --porcelain
Assert-UiCommand
if ($changes -or (git branch --show-current) -cne $branch) { throw 'Revisar rama o cambios' }
$urls = @(git remote get-url --push --all origin)
Assert-UiCommand
if ($urls.Count -ne 1 -or $urls[0] -cne $url) { throw 'Origen inesperado' }
$tip = git rev-parse HEAD
Assert-UiCommand
git merge-base --is-ancestor $base $tip
Assert-UiCommand
if ((Get-UiRemoteRef 'refs/heads/main') -cne $base) { throw 'main ha cambiado' }
if ((Get-UiRemoteRef 'refs/tags/v0.1.0^{}') -cne '5bf053a7bcb428af254b7696814c989712b96ad5') { throw 'Verificar v0.1.0' }
if ((Get-UiRemoteRef 'refs/tags/v0.2.0^{}') -cne $base) { throw 'Verificar v0.2.0' }
$ref = "refs/heads/$branch"
$old = Get-UiRemoteRef $ref
if ($old -and $old -cne $tip) { throw 'La rama remota ya contiene otro commit' }
git log --oneline "$base..$tip"
git diff --stat $base $tip
```

Comparar la lista con el informe de entrega. En la misma sesión, enviar solo la rama de interfaz.

```powershell
if (-not $old) {
    git push --dry-run origin "${tip}:${ref}"
    Assert-UiCommand
    git push -u origin "refs/heads/${branch}:${ref}"
    Assert-UiCommand
}
if ((Get-UiRemoteRef $ref) -cne $tip) { throw 'El hash remoto no coincide' }
"Verificado: $tip"
git status -sb
```

Consultar Actions en el repositorio privado por el SHA verificado. Exigir el job verify ejecutado, npm ci, npm run check, 125 pruebas y build correctos. Registrar URL, SHA y resultado. Un job omitido no cuenta. No integrar, etiquetar ni desplegar.
