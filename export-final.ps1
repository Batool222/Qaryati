# Run inside the original qaryati-backend folder after applying documentation fixes and committing final changes.
$ErrorActionPreference = 'Stop'
if (-not (Test-Path .\docs\openapi.yaml)) { throw 'Missing docs/openapi.yaml in project' }
if (-not (Test-Path .\docs\erd.md)) { throw 'Missing docs/erd.md in project' }
if (-not (Test-Path .\migrations\app)) { throw 'Missing migrations/app in project' }
if (-not (Test-Path .\performance\PERFORMANCE-REPORT.md)) { throw 'Missing performance report' }
if (git status --porcelain --untracked-files=no) { throw 'Tracked edits are not committed yet. Commit before exporting.' }
$archive = Join-Path (Get-Location) 'qaryati-final-source.zip'
git archive --format=zip --output=$archive HEAD
if ($LASTEXITCODE -ne 0) { throw 'git archive failed' }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[System.IO.Compression.ZipFile]::OpenRead($archive)
try {
  $names = @($zip.Entries | ForEach-Object FullName)
  foreach($f in @('docs/openapi.yaml','docs/erd.md','prisma/schema.prisma','docker-compose.yml','performance/PERFORMANCE-REPORT.md')) {
    if ($names -notcontains $f) { throw "Export missing: $f" }
  }
  if (-not @($names | Where-Object { $_ -like 'migrations/app/*' }).Count) { throw 'Export missing migrations/app/' }
  if (@($names | Where-Object { $_ -match '(^|/)(\.env$|node_modules/|\.git/)' }).Count) { throw 'Export contains sensitive/undesired paths' }
  Write-Host 'PASS: Final source archive includes documentation and migrations and excludes .env' -ForegroundColor Green
  Write-Host "Archive: $archive"
} finally { $zip.Dispose() }
