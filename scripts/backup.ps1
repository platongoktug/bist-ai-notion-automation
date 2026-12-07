# Backup of the n8n Docker volume (workflows, credentials, execution history).
# Usage: powershell -ExecutionPolicy Bypass -File scripts\backup.ps1 [-Keep 8] [-Target <folder>]
param(
  [int]$Keep = 8,
  [string]$Target = "$HOME\Backups\n8n",
  [string]$Volume = "n8n_data"
)
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force $Target | Out-Null
$file = "n8n_data-$(Get-Date -Format 'yyyyMMdd-HHmm').tgz"

docker run --rm -v "${Volume}:/data:ro" -v "${Target}:/out" alpine tar czf "/out/$file" -C /data .
if ($LASTEXITCODE -ne 0) { throw "Backup failed (docker exit code $LASTEXITCODE)" }

# keep only the newest $Keep archives
Get-ChildItem $Target -Filter 'n8n_data-*.tgz' | Sort-Object Name -Descending |
  Select-Object -Skip $Keep | ForEach-Object { [IO.File]::Delete($_.FullName) }

Write-Output "Backup written: $(Join-Path $Target $file)"

# Restore:
#   docker stop n8n
#   docker run --rm -v n8n_data:/data -v "<backup folder>:/in" alpine sh -c "rm -rf /data/* && tar xzf /in/<file> -C /data"
#   docker start n8n
