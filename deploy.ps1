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

Invoke-DeployStep 'Publicar main y tags (activa el deploy automático de Render)' $root 'git' @('push', 'origin', 'main', '--tags')
Invoke-DeployStep 'Desplegar Worker' (Join-Path $root 'worker-notificaciones') 'npx' @('wrangler', 'deploy')
Invoke-DeployStep 'Desplegar frontend en Vercel' (Join-Path $root 'frontend') 'npx' @('--yes', 'vercel@68.2.0', '--prod')

$healthUrl = 'https://petcareflow.onrender.com/api/v1/health'
$workerUrl = 'https://worker-notificaciones.dahoyos90.workers.dev/notify'
$frontendUrl = 'https://petcareflow-frontend.vercel.app'

Write-Host "`n== Verificar Render y Neon =="
$health = Invoke-RestMethod -Uri $healthUrl -Method Get -TimeoutSec 30
if ($health.status -ne 'UP' -or $health.database -ne 'CONNECTED') {
    throw "El healthcheck de Render no confirma UP y database CONNECTED: $healthUrl"
}
Write-Host 'Render responde y Neon está CONNECTED.'

Write-Host "`n== Verificar Worker =="
$workerStatus = & curl.exe --silent --show-error --output NUL --write-out '%{http_code}' --max-time 30 $workerUrl
if ($LASTEXITCODE -ne 0) {
    throw "No se pudo consultar el Worker en $workerUrl."
}
if ($workerStatus -ne 405) {
    throw "El Worker debe responder HTTP 405 a GET /notify; recibió HTTP $workerStatus."
}
Write-Host 'Worker responde HTTP 405 (método GET no admitido); no se envió ningún correo.'

Write-Host "`n== Verificar Vercel =="
$frontendStatus = & curl.exe --location --silent --show-error --output NUL --write-out '%{http_code}' --max-time 30 $frontendUrl
if ($LASTEXITCODE -ne 0 -or $frontendStatus -ne 200) {
    throw "Vercel debe responder HTTP 200; respondió HTTP $frontendStatus."
}
Write-Host 'Vercel responde HTTP 200.'
Write-Host "`nDespliegue CLI y verificaciones completados."
