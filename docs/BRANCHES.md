# Cierre de Fase 3 — Sincronización y versiones

El propietario confirmó la sincronización de la fundación y el motor previo a la corrección. Los bloques siguientes son instrucciones para PowerShell en el equipo autorizado. Ejecutarlos por separado, en orden y en la misma sesión. Detenerse ante un error, una referencia inesperada o falta de autorización. No pegar todo el documento en la terminal.

## 1. Verificar y sincronizar solo el motor

Antes de enviar, verificar en GitHub la cuota incluida, el límite efectivo de gasto adicional cero y la sesión de GitHub CLI con permisos para editar workflows. No cambiar facturación ni imprimir credenciales. Usar exclusivamente el repositorio privado indicado.

```powershell
Set-Location -LiteralPath "$HOME\AgencyFlow\interactive-demo" -ErrorAction Stop
$ErrorActionPreference = 'Stop'
$repo = 'Jhei08/agencyflow-interactive-demo'
$url = "https://github.com/$repo.git"
$engine = 'feat/domain-engine'
$foundation = '5bf053a7bcb428af254b7696814c989712b96ad5'
$prior = '62862f9dfffe9edad33ad47d6ba3bd59e8fea1df'
function Assert-AgencyCommand {
    if ($LASTEXITCODE -ne 0) { throw "Comando fallido ($LASTEXITCODE)" }
}
function Get-AgencyRef([string]$ref) {
    $lines = @(git ls-remote $url $ref)
    Assert-AgencyCommand
    foreach ($line in $lines) {
        $pair = $line -split '\s+'
        if ($pair[1] -ceq $ref) { return $pair[0] }
    }
}
function Assert-AgencyRef([string]$ref, [string]$sha) {
    if ((Get-AgencyRef $ref) -cne $sha) { throw "Revisar $ref" }
}
$login = gh api --hostname github.com user --jq .login
Assert-AgencyCommand
if ($login -cne 'Jhei08') { throw 'Cuenta inesperada' }
$info = gh repo view "github.com/$repo" --json nameWithOwner,visibility,defaultBranchRef | ConvertFrom-Json
Assert-AgencyCommand
if ($info.nameWithOwner -cne $repo -or $info.visibility -cne 'PRIVATE') { throw 'Destino incorrecto' }
$flag = gh variable get FREE_CI_CONFIRMED --repo "github.com/$repo"
Assert-AgencyCommand
if ($flag -cne 'true') { throw 'Revisar cuota y control de gasto' }
$urls = @(git remote get-url --push --all origin)
Assert-AgencyCommand
if ($urls.Count -ne 1 -or $urls[0] -cne $url) { throw 'Revisar origin' }
$changes = git status --porcelain
Assert-AgencyCommand
if ($changes -or (git branch --show-current) -cne $engine) { throw 'Revisar rama y cambios' }
$tip = git rev-parse HEAD
Assert-AgencyCommand
git merge-base --is-ancestor 8ec5703d61b797e2890bc7217c7bd7510edbfb37 $tip
Assert-AgencyCommand
Assert-AgencyRef 'refs/heads/feat/project-foundation' $foundation
$old = Get-AgencyRef "refs/heads/$engine"
if ($old -notin @($prior,$tip)) { throw 'El remoto cambió' }
git log --oneline "$prior..$tip"
git diff --stat $prior $tip
```

Confirmar que el último SHA coincide con el informe de entrega y que solo cambiaron el workflow y la documentación. Enviar en un único push para evitar ejecuciones por cada commit.

```powershell
if ($old -eq $prior) {
    git push --dry-run origin "${tip}:refs/heads/$engine"
    Assert-AgencyCommand
    git push origin "${tip}:refs/heads/$engine"
    Assert-AgencyCommand
}
Assert-AgencyRef "refs/heads/$engine" $tip
"Motor sincronizado: $tip"
```

## 2. Verificar CI remota y AF-TECH-001

Definir esta función y ejecutarla. Si GitHub todavía no muestra el run, repetir únicamente la llamada de verificación. Si hay varias ejecuciones, identificar la más reciente para el SHA exacto. No sustituir el push por un run manual.

```powershell
function Confirm-AgencyPush([string]$branch, [string]$sha) {
    Assert-AgencyRef "refs/heads/$branch" $sha
    $runs = gh run list --repo "github.com/$repo" --workflow quality.yml --event push --branch $branch --commit $sha --limit 1 --json databaseId | ConvertFrom-Json
    Assert-AgencyCommand
    $runId = $runs.databaseId
    if (-not $runId) { throw 'Falta el run del push' }
    gh run watch $runId --repo "github.com/$repo" --exit-status
    Assert-AgencyCommand
    $run = gh run view $runId --repo "github.com/$repo" --json headSha,headBranch,event,conclusion,jobs,url | ConvertFrom-Json
    Assert-AgencyCommand
    if ($run.headSha -cne $sha -or $run.headBranch -cne $branch -or $run.event -ne 'push' -or $run.conclusion -ne 'success') { throw 'Run inválido' }
    $job = @($run.jobs | Where-Object { $_.name -eq 'verify' -and $_.conclusion -eq 'success' })
    if ($job.Count -ne 1) { throw 'verify ausente u omitido' }
    foreach ($step in @('Run npm ci','Run npm run check')) {
        if (-not ($job[0].steps | Where-Object { $_.name -eq $step -and $_.conclusion -eq 'success' })) { throw "Revisar $step" }
    }
    $run.url
    gh run view $runId --repo "github.com/$repo"
    Assert-AgencyCommand
    Assert-AgencyRef "refs/heads/$branch" $sha
}
Confirm-AgencyPush $engine $tip
```

Abrir la URL y revisar Summary, anotaciones y logs de verify. Registrar SHA, URL, runner, setup-node fijado, Node del proyecto, npm ci, 111 pruebas, build y ausencia de advertencia del runtime Node 20. Mantener AF-TECH-001 abierta si falta evidencia. Los pasos restantes son futuros y requieren autorización para las operaciones correspondientes.

## 3. Crear main desde la fundación y comprobarla

Solo tras aprobar la verificación anterior y autorizar main. Si main ya existe con otro SHA, detenerse sin moverla. Si ya coincide, comprobar el run existente. No usar el HEAD del motor para esta operación.

```powershell
Assert-AgencyRef 'refs/heads/feat/project-foundation' $foundation
$existing = Get-AgencyRef 'refs/heads/main'
if ($existing -and $existing -cne $foundation) { throw 'main divergente' }
if (-not $existing) {
    git push --dry-run origin "${foundation}:refs/heads/main"
    Assert-AgencyCommand
    git push origin "${foundation}:refs/heads/main"
    Assert-AgencyCommand
}
Confirm-AgencyPush 'main' $foundation
```

La fundación contiene el workflow histórico con setup-node v4 y dos pruebas. Puede mostrar la advertencia antigua. Si falla, bloquear la etiqueta y revisar sin cambiar el commit. No confundir esta ejecución con la del motor. Cambiar la rama predeterminada es una decisión administrativa separada.

## 4. Etiqueta anotada de la fundación

Solo después de verificar main y autorizar la etiqueta. La función rechaza etiquetas existentes y comprueba el commit remoto desreferenciado. No crea una GitHub Release.

```powershell
function New-AgencyVerifiedTag([string]$version, [string]$sha) {
    Assert-AgencyRef 'refs/heads/main' $sha
    $ref = "refs/tags/$version"
    $localTag = git tag --list $version
    Assert-AgencyCommand
    if ($localTag -or (Get-AgencyRef $ref)) { throw 'Etiqueta existente: revisar sin reemplazar' }
    git tag -a $version $sha -m "AgencyFlow Interactive Demo $version"
    Assert-AgencyCommand
    git push origin "${ref}:${ref}"
    Assert-AgencyCommand
    Assert-AgencyRef "$ref^{}" $sha
}
New-AgencyVerifiedTag 'v0.1.0' $foundation
```

## 5. Pull request y revisión

Comprobar que no hay ya un PR abierto para esta pareja de ramas. Si existe, reutilizarlo y omitir el comando de creación. Revisar el diff, la base, el SHA del motor y la ejecución del evento pull_request. El PR prueba la referencia de integración, que puede tener un SHA distinto del HEAD del motor.

```powershell
Assert-AgencyRef 'refs/heads/main' $foundation
Assert-AgencyRef "refs/heads/$engine" $tip
Assert-AgencyRef 'refs/tags/v0.1.0^{}' $foundation
gh pr list --repo "github.com/$repo" --base main --head $engine --state open
Assert-AgencyCommand
```

```powershell
gh pr create --repo "github.com/$repo" --base main --head $engine --title 'feat: integrate the simulated domain engine' --body 'Review v0.3 parity, 111 tests and CI governance. No deployment.'
Assert-AgencyCommand
```

```powershell
$pr = gh pr view $engine --repo "github.com/$repo" --json number,baseRefName,headRefOid,url | ConvertFrom-Json
Assert-AgencyCommand
if ($pr.baseRefName -cne 'main' -or $pr.headRefOid -cne $tip) { throw 'PR inesperado' }
$pr.url
gh pr checks $pr.number --repo "github.com/$repo" --watch
Assert-AgencyCommand
```

Confirmar en la URL del PR que verify ejecutó instalación y controles completos con 111 pruebas. Una verificación omitida o antigua bloquea la integración.

## 6. Integración y v0.2.0

Solo con CI del PR aprobada, revisión técnica y autorización explícita posterior. Conservar el historial mediante merge commit. No habilitar auto-merge, saltar protecciones ni eliminar ramas. Si el repositorio requiere cola de integración o no admite merge commits, detenerse antes de ejecutar el comando y revisar el procedimiento.

```powershell
Assert-AgencyRef 'refs/heads/main' $foundation
Assert-AgencyRef "refs/heads/$engine" $tip
gh pr merge $pr.number --repo "github.com/$repo" --merge --match-head-commit $tip
Assert-AgencyCommand
$merged = gh pr view $pr.number --repo "github.com/$repo" --json state,mergeCommit | ConvertFrom-Json
Assert-AgencyCommand
if ($merged.state -ne 'MERGED' -or -not $merged.mergeCommit.oid) { throw 'Falta integración' }
$release = $merged.mergeCommit.oid
git fetch --no-tags $url refs/heads/main
Assert-AgencyCommand
Assert-AgencyRef 'refs/heads/main' $release
git merge-base --is-ancestor $tip $release
Assert-AgencyCommand
git merge-base --is-ancestor $foundation $release
Assert-AgencyCommand
git diff --exit-code $tip $release
Assert-AgencyCommand
Confirm-AgencyPush 'main' $release
```

Revisar el run de main del merge, las 111 pruebas y las advertencias. Solo con autorización de etiquetado y el SHA integrado validado:

```powershell
New-AgencyVerifiedTag 'v0.2.0' $release
```

No publicar ni desplegar. Si se pierde la sesión, verificar las referencias de nuevo antes de retomar cualquier etapa. No volver a crear etiquetas ni repetir integraciones.
