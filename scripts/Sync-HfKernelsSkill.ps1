[CmdletBinding()]
param(
    [switch]$Check
)

$ErrorActionPreference = 'Stop'

if ($PSVersionTable.PSVersion -lt [version]'7.0') {
    throw 'PowerShell 7 or later is required.'
}

$nodeCommand = Get-Command node -ErrorAction Stop
$nodeVersionOutput = & $nodeCommand.Source --version
if ($LASTEXITCODE -ne 0 -or $nodeVersionOutput -notmatch '^v?(?<Version>\d+\.\d+\.\d+)') {
    throw 'Could not determine the installed Node.js version.'
}

$nodeVersion = [version]$Matches.Version
if ($nodeVersion -lt [version]'20.12.0') {
    throw "Node.js 20.12.0 or later is required; found $nodeVersion."
}

$syncScript = Join-Path $PSScriptRoot 'sync-hf-kernels-skill.cjs'
if (-not (Test-Path -LiteralPath $syncScript -PathType Leaf)) {
    throw "Missing synchronization script: $syncScript"
}

$mode = if ($Check) { '--check' } else { '--sync' }
& $nodeCommand.Source $syncScript $mode
if ($LASTEXITCODE -ne 0) {
    throw "Hugging Face kernel skill synchronization failed with exit code $LASTEXITCODE."
}
