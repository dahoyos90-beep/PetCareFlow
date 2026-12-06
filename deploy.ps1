$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$root = $PSScriptRoot

function Invoke-DeployStep {
    param(
        [Parameter(Mandatory = $true)][string]$Name,
        [Parameter(Mandatory = $true)][string]$Directory,
        [Parameter(Mandatory = $true)][string]$Executable,
        [Parameter(Mandatory = $true)][string[]]$Arguments
    )

    Write-Host "`n== $Name =="
    Push-Location -LiteralPath $Directory
    try {
        & $Executable @Arguments
        if ($LASTEXITCODE -ne 0) {
            throw "'$Executable $($Arguments -join ' ')' terminó con código $LASTEXITCODE."
        }
    }
    finally {
        Pop-Location
    }
}

$branch = (& git -C $root branch --show-current).Trim()
if ($LASTEXITCODE -ne 0) {
    throw 'No fue posible determinar la rama actual.'
}
if ($branch -ne 'main') {
    throw 'Ejecuta el despliegue desde la rama main.'
}

$status = & git -C $root status --porcelain --untracked-files=all
if ($LASTEXITCODE -ne 0) {
    throw 'No fue posible comprobar el estado de Git.'
}
if ($status) {
    throw 'El árbol de trabajo debe estar limpio y todos los cambios deben estar commiteados.'
}

Invoke-DeployStep 'Pruebas backend' (Join-Path $root 'backend') 'mvn' @('test')
Invoke-DeployStep 'Pruebas Worker' (Join-Path $root 'worker-notificaciones') 'npx' @('vitest', 'run')
Invoke-DeployStep 'Pruebas frontend' (Join-Path $root 'frontend') 'npm' @('test', '--', '--run')
Invoke-DeployStep 'Build frontend' (Join-Path $root 'frontend') 'npm' @('run', 'build')

Invoke-DeployStep 'Verificar sesión Wrangler' (Join-Path $root 'worker-notificaciones') 'npx' @('wrangler', 'whoami')
Invoke-DeployStep 'Verificar sesión Vercel' (Join-Path $root 'frontend') 'npx' @('--yes', 'vercel@68.2.0', 'whoami')

Invoke-DeployStep 'Desplegar Worker' (Join-Path $root 'worker-notificaciones') 'npx' @('wrangler', 'deploy')
Invoke-DeployStep 'Publicar main y tags (activa el deploy automático de Render)' $root 'git' @('push', 'origin', 'main', '--tags')
Invoke-DeployStep 'Desplegar frontend en Vercel' (Join-Path $root 'frontend') 'npx' @('--yes', 'vercel@68.2.0', '--prod')

Write-Host "`nDespliegue CLI completado. Verifica el healthcheck de Render, CORS y el checklist de docs/deploy.md."
