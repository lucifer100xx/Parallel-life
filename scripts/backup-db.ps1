param(
  [string]$BackupDir = ".\backups",
  [string]$DatabaseUrl = $env:DATABASE_URL
)

if (-not $DatabaseUrl) {
  Write-Error "DATABASE_URL must be set."
  exit 1
}

New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null
$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
$outFile = Join-Path $BackupDir "parallellife_$stamp.dump"

pg_dump --format=custom --no-owner --no-privileges --file=$outFile $DatabaseUrl
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Output "Backup written to $outFile"
