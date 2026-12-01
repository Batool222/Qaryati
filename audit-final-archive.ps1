# Run in the qaryati-backend project root on Windows PowerShell.
$ErrorActionPreference = 'Stop'
$archive = Join-Path (Get-Location) 'qaryati-final-source.zip'
if (-not (Test-Path $archive)) { throw "Archive not found: $archive" }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead($archive)
try {
  $entries = @($zip.Entries)
  $names = @($entries | ForEach-Object { $_.FullName })
  $required = @(
    'README.md', 'Dockerfile', 'docker-compose.yml',
    'src/app.ts', 'prisma/schema.prisma',
    'docs/openapi.yaml', 'docs/erd.md',
    'performance/PERFORMANCE-REPORT.md'
  )
  foreach ($file in $required) {
    $entry = $entries | Where-Object FullName -eq $file | Select-Object -First 1
    if ($null -eq $entry -or $entry.Length -eq 0) { throw "Missing or empty: $file" }
  }
  $adrFiles = @($names | Where-Object { $_ -match '^docs/adr/.*\.md$' -and $_ -match 'ADR-' })
  if ($adrFiles.Count -lt 3) { throw "Expected 3 ADR documents; found $($adrFiles.Count)" }
  $migrationFiles = @($entries | Where-Object { $_.FullName -like 'migrations/app/*' -and $_.Length -gt 0 })
  if ($migrationFiles.Count -eq 0) { throw 'No nonempty migrations/app/ files in source archive' }
  $badFiles = @($names | Where-Object { $_ -match '(^|/)(\.env|node_modules|\.git)(/|$)' -or $_ -match '(^|/)(\.env\.local|\.env\.production)$' })
  if ($badFiles.Count -gt 0) { throw "Sensitive/unwanted paths: $($badFiles -join ', ')" }
  $tsTests = @($names | Where-Object { $_ -match '^src/tests/.*\.test\.ts$' })
  $api = @($entries | Where-Object FullName -eq 'docs/openapi.yaml' | Select-Object -First 1)
  Write-Host 'PASS: Required source, nonempty docs, 3 ADRs, migrations and secret path exclusions.' -ForegroundColor Green
  Write-Host "Archive entries: $($entries.Count)"
  Write-Host "ADR files: $($adrFiles.Count); Migration files: $($migrationFiles.Count); TypeScript test files: $($tsTests.Count)"
  Write-Host 'NOTE: This checks archive structure, NOT all API schemas or embedded secret values.'
} finally { $zip.Dispose() }
