# Sincronización privada desde PowerShell

Procedimiento histórico para el primer envío de la fundación. Para el cierre y la Fase 3 usar [BRANCHES.md](BRANCHES.md).

Requiere Git y GitHub CLI autenticados. Si falta la sesión, ejecutar `gh auth login --hostname github.com --web` y elegir Jhei08. No compartir tokens. Ejecutar desde el equipo del propietario. Si Git informa de propiedad dudosa, detenerse y revisar el propietario del directorio. No cambiar las políticas globales.

## 1. Revisar el destino

```powershell
Set-Location -LiteralPath "$HOME\AgencyFlow\interactive-demo" -ErrorAction Stop
$repo = 'Jhei08/agencyflow-interactive-demo'
$branch = 'feat/project-foundation'
$url = "https://github.com/$repo.git"
function Assert-DemoSuccess {
    if ($LASTEXITCODE -ne 0) { throw "Comando fallido ($LASTEXITCODE)" }
}
$login = gh api --hostname github.com user --jq .login
Assert-DemoSuccess
if ($login -cne 'Jhei08') { throw 'Cuenta inesperada' }
gh repo view "github.com/$repo" --json nameWithOwner,visibility,defaultBranchRef
```

Si ya existe, revisar las ramas y el historial en GitHub antes de continuar. Si la consulta falla, confirmar desde la cuenta propietaria que el repositorio no existe. Solo en ese caso crear el repositorio vacío y privado con `gh repo create Jhei08/agencyflow-interactive-demo --private`. No inicializar main.

## 2. Verificar y subir solo la rama autorizada

Comprobar primero que la variable de Actions FREE_CI_CONFIRMED esté ausente o desactivada. Este bloque se detiene ante un remoto con otras ramas para permitir revisión manual. No fuerza cambios.

```powershell
$info = gh repo view "github.com/$repo" --json nameWithOwner,visibility | ConvertFrom-Json
Assert-DemoSuccess
if ($info.nameWithOwner -cne $repo -or $info.visibility -cne 'PRIVATE') { throw 'Destino incorrecto' }
$vars = gh variable list --repo "github.com/$repo" --json name,value | ConvertFrom-Json
Assert-DemoSuccess
if ($vars | Where-Object { $_.name -eq 'FREE_CI_CONFIRMED' -and $_.value -eq 'true' }) { throw 'Revisar cuota y gastos antes de continuar' }
$root = git rev-parse --show-toplevel
Assert-DemoSuccess
if ((Resolve-Path $root).Path -ne (Get-Location).Path) { throw 'Raíz incorrecta' }
if ((git branch --show-current) -cne $branch) { throw 'Rama incorrecta' }
$changes = git status --porcelain
Assert-DemoSuccess
if ($changes) { throw 'Hay cambios locales' }
git merge-base --is-ancestor 8c8f56f HEAD
Assert-DemoSuccess
git ls-files --error-unmatch package-lock.json
Assert-DemoSuccess
git log --oneline
git ls-files
if ((git remote) -notcontains 'origin') {
    git remote add origin $url
    Assert-DemoSuccess
}
foreach ($target in @((git remote get-url --all origin)) + @((git remote get-url --push --all origin))) {
    if ($target -cne $url) { throw 'URL inesperada' }
}
$refs = @(git ls-remote --refs origin)
Assert-DemoSuccess
if ($refs | Where-Object { ($_ -split '\s+')[1] -cne "refs/heads/$branch" }) { throw 'Revisar referencias remotas existentes' }
if ($refs.Count) {
    git fetch origin $branch
    Assert-DemoSuccess
    git merge-base --is-ancestor FETCH_HEAD HEAD
    Assert-DemoSuccess
}
git push --dry-run origin "HEAD:refs/heads/$branch"
Assert-DemoSuccess
git push -u origin "HEAD:refs/heads/$branch"
Assert-DemoSuccess
$remote = git ls-remote --exit-code origin "refs/heads/$branch"
Assert-DemoSuccess
$local = git rev-parse HEAD
Assert-DemoSuccess
if (($remote -split '\s+')[0] -cne $local) { throw 'Los hashes difieren' }
"HEAD verificado: $local"
git status -sb
gh run list --repo "github.com/$repo" --branch $branch --limit 3
```

Una tarea omitida no acredita la CI. Confirmar en Billing el saldo de minutos y el bloqueo efectivo de gasto antes de activar el indicador. No publicar, desplegar ni integrar en main.
