$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $projectRoot
$pythonPath = Join-Path $projectRoot '.venv\Scripts\python.exe'
if (-not (Test-Path -LiteralPath $pythonPath)) { throw 'Install the backend first; see README.md.' }
& $pythonPath backend\manage.py migrate
if ($LASTEXITCODE -ne 0) { throw 'Database migration failed.' }
& $pythonPath backend\manage.py seed_catalog
if ($LASTEXITCODE -ne 0) { throw 'Catalog seeding failed.' }
$backendProcess = Start-Process -FilePath $pythonPath -ArgumentList @('backend\manage.py', 'runserver', '127.0.0.1:8000', '--noreload') -WorkingDirectory $projectRoot -WindowStyle Hidden -PassThru
Write-Host 'Storefront: http://127.0.0.1:3000  |  API: http://127.0.0.1:8000/api/v1/health/'
try {
    Set-Location -LiteralPath (Join-Path $projectRoot 'frontend')
    npm run dev
} finally {
    if (-not $backendProcess.HasExited) { Stop-Process -Id $backendProcess.Id }
    Set-Location -LiteralPath $projectRoot
}
