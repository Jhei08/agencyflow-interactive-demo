# Sincronización posterior al cierre

Ejecutar en PowerShell del propietario con Git y GitHub CLI autenticados. Mantener el presupuesto adicional en cero. Si falla una comprobación, detenerse y revisar. No cambiar las restricciones de seguridad ni forzar el envío.

```powershell
Set-Location -LiteralPath "$HOME\AgencyFlow\interactive-demo" -ErrorAction Stop
$repo = 'Jhei08/agencyflow-interactive-demo'
$base = 'feat/project-foundation'
$engine = 'feat/domain-engine'
function Assert-AgencyCommand {
    if ($LASTEXITCODE -ne 0) { throw "Comando fallido ($LASTEXITCODE)" }
}
$login = gh api --hostname github.com user --jq .login
Assert-AgencyCommand
if ($login -cne 'Jhei08') { throw 'Cuenta inesperada' }
$info = gh repo view "github.com/$repo" --json nameWithOwner,visibility | ConvertFrom-Json
Assert-AgencyCommand
if ($info.nameWithOwner -cne $repo -or $info.visibility -cne 'PRIVATE') { throw 'Verificar destino' }
$urls = @(git remote get-url --push --all origin)
Assert-AgencyCommand
if ($urls.Count -ne 1 -or $urls[0] -cne "https://github.com/$repo.git") { throw 'Revisar origin' }
$changes = git status --porcelain
Assert-AgencyCommand
if ($changes -or (git branch --show-current) -cne $engine) { throw 'Revisar árbol y rama' }
if ((git rev-parse $base) -cne (git rev-parse 5bf053a)) { throw 'Revisar cierre' }
git merge-base --is-ancestor $base $engine
Assert-AgencyCommand
foreach ($branch in @($base,$engine)) {
    $ref = "refs/heads/$branch"
    $local = git rev-parse $ref
    Assert-AgencyCommand
    $previous = git ls-remote --refs $urls[0] $ref
    Assert-AgencyCommand
    if ($previous -and ($previous -split '\s+')[0] -cne $local) {
        if ($branch -ne $base -or ($previous -split '\s+')[0] -cne 'a012c945a2bccf4926fee64b65575f05442b6135') { throw 'Historial remoto inesperado' }
    }
    if (-not $previous -and $branch -eq $base) { throw 'Falta la fundación remota' }
    git push --dry-run origin "${ref}:${ref}"
    Assert-AgencyCommand
    git push -u origin "${ref}:${ref}"
    Assert-AgencyCommand
    $remote = git ls-remote --exit-code $urls[0] $ref
    Assert-AgencyCommand
    if (($remote -split '\s+')[0] -cne $local) { throw 'Hashes distintos' }
    "$branch verificada $local"
    gh run list --repo "github.com/$repo" --commit $local --limit 3
    Assert-AgencyCommand
}
git status -sb
```

El workflow actual escucha pushes a main y feat/project-foundation, además de pull requests hacia main. El push del motor por sí solo no activa CI. Verificar el trabajo verify del cierre y su conclusión real. Una ejecución omitida no acredita éxito.

## Preparación de main y v0.1.0

Después de confirmar la sincronización, la CI y la autorización específica, revisar si main existe. Si falta, su punto de partida propuesto es el commit de cierre 5bf053a de feat/project-foundation. Si ya existe, revisar diferencias y proponer integración solo de la fundación. Verificar que el árbol aceptado en main coincide con el del cierre antes de crear la etiqueta anotada v0.1.0 sobre el commit aprobado. Excluir el motor. No se realizan estas operaciones en el bloque anterior. Reservar el motor para una revisión posterior contra main.
