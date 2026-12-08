$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
if (-not $env:SKILLSWAP_POSTGRES_URL) { throw 'Set SKILLSWAP_POSTGRES_URL to an existing local PostgreSQL database first.' }
& node scripts/setup-local.js
if ($LASTEXITCODE -eq 0) { & node scripts/migrate.js }
