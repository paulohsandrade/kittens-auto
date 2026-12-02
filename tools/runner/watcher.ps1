# Kittens Auto simulation runner (same pattern as the TFWR runner).
# Watches tools\runner\jobs\ for *.job files written by Claude, runs each from the repo root,
# writes output to tools\runner\results\<name>.txt plus a <name>.txt.done marker.
# Only the commands in $allowedPrefixes are accepted. Close this window to stop.

$ErrorActionPreference = 'Continue'
$env:PYTHONIOENCODING = 'utf-8'
$env:PYTHONUTF8 = '1'

$here    = $PSScriptRoot
$root    = Split-Path -Parent (Split-Path -Parent $here)
$jobs    = Join-Path $here 'jobs'
$done    = Join-Path $jobs 'done'
$results = Join-Path $here 'results'
New-Item -ItemType Directory -Force -Path $jobs, $done, $results | Out-Null
Set-Location $root

$allowedPrefixes = @(
    'python tools/harness/kg.py ',
    'python tools/harness/bench.py ',
    'python tools/harness/longrun.py ',
    'python tools/harness/profile.py ',
    'git pull --ff-only',
    'python --version'
)

function Test-Allowed([string]$cmd) {
    if ($cmd -match '[&|<>^`%\r\n;]') { return $false }
    foreach ($p in $allowedPrefixes) { if ($cmd.StartsWith($p)) { return $true } }
    return $false
}

Write-Host "Kittens Auto simulation runner"
Write-Host "Repo:  $root"
Write-Host "Jobs:  $jobs"
Write-Host "Leave this window open while Claude runs simulations. Close it to stop."
Write-Host ""

while ($true) {
    Get-ChildItem -Path $jobs -Filter *.job -File | Sort-Object LastWriteTime | ForEach-Object {
        $name = $_.BaseName
        $cmd  = (Get-Content $_.FullName -Raw).Trim()
        $out  = Join-Path $results "$name.txt"
        if (-not (Test-Allowed $cmd)) {
            "REJECTED (not an allowed simulator command): $cmd" | Out-File -Encoding utf8 $out
        } else {
            Write-Host "[$(Get-Date -Format HH:mm:ss)] $name -> $cmd"
            $sw = [Diagnostics.Stopwatch]::StartNew()
            $parts = $cmd.Split(' ', 2)
            & $parts[0] ($parts[1] -split ' (?=(?:[^"]*"[^"]*")*[^"]*$)' | ForEach-Object { $_.Trim('"') }) *>&1 | Out-File -Encoding utf8 $out
            "`n[runner] finished in $([math]::Round($sw.Elapsed.TotalSeconds,1)) s" | Out-File -Encoding utf8 -Append $out
            Write-Host "[$(Get-Date -Format HH:mm:ss)] $name done ($([math]::Round($sw.Elapsed.TotalSeconds,1)) s)"
        }
        New-Item -ItemType File -Force -Path "$out.done" | Out-Null
        Move-Item -Force $_.FullName (Join-Path $done $_.Name)
    }
    Start-Sleep -Seconds 2
}
