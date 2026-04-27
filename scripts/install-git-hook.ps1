$ErrorActionPreference = "Stop"

$repo = Split-Path -Parent $PSScriptRoot
git -C $repo config core.hooksPath .githooks
Write-Host "prompt-guard git hooks enabled for $repo"
