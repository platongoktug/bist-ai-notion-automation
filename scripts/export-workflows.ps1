# Exports all workflows from the running n8n container and writes sanitized copies to ./workflows.
# Review the diff before committing:  git diff workflows/
param([string]$Container = 'n8n')
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$tmp = Join-Path $env:TEMP "n8n-export-$(Get-Random)"
New-Item -ItemType Directory -Force $tmp | Out-Null
try {
  docker exec $Container sh -c "rm -rf /tmp/wfexp && mkdir -p /tmp/wfexp && n8n export:workflow --all --separate --output=/tmp/wfexp/ >/dev/null 2>&1"
  docker cp "${Container}:/tmp/wfexp/." $tmp
  docker exec $Container rm -rf /tmp/wfexp
  node (Join-Path $PSScriptRoot 'sanitize.js') $tmp (Join-Path $root 'workflows') (Join-Path $root 'notion-ids.local.json')
  # final safety net: nothing personal may remain
  $hits = Select-String -Path (Join-Path $root 'workflows\*.json') -Pattern '@gmail|notion\.(so|com)/[0-9a-f]{8}|"id": "(?!REPLACE_ME)[A-Za-z0-9]{16}"' -AllMatches
  if ($hits) { $hits | ForEach-Object { Write-Warning "$($_.Filename):$($_.LineNumber) $($_.Line.Trim())" }; throw 'Possible personal data left in workflows/' }
} finally { Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue }
