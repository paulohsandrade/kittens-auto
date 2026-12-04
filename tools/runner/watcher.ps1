# Kittens Auto job runner (pattern copied from the Stuck in Time runner, 2026-12-04).
# Watches tools\runner\jobs\ for *.job files written by Claude and runs them from the repo root, up to $maxParallel
# at once (harness jobs already use all CPU threads inside). Output -> tools\runner\results\<name>.txt, then a
# <name>.txt.done marker. Only `python tools/harness/<script>.py ...` is accepted. No shell is involved: Python is
# started directly on tools\harness\job.py, which reads the job file and splits it like bash, so JSON and quotes
# survive. Heartbeat file runner.alive lets run.sh/wait.sh say "RUNNER CLOSED". Close this window to stop.

$ErrorActionPreference = 'Continue'
$env:PYTHONIOENCODING = 'utf-8'
$env:PYTHONUTF8 = '1'

$here    = $PSScriptRoot
$root    = Split-Path -Parent (Split-Path -Parent $here)
$jobs    = Join-Path $here 'jobs'
$done    = Join-Path $jobs 'done'
$results = Join-Path $here 'results'
$alive   = Join-Path $here 'runner.alive'
New-Item -ItemType Directory -Force -Path $jobs, $done, $results | Out-Null
Set-Location $root
# Interpreter chosen by setup.bat (a Python that has Playwright); falls back to "python".
$pyFile = Join-Path $here 'python.txt'
$pyExe = if (Test-Path $pyFile) { (Get-Content $pyFile -Raw).Trim() } else { 'python' }
$maxParallel = 2

function Test-Allowed([string]$cmd) {
    if ($cmd -match '[\r\n]') { return $false }
    return $cmd -match '^python tools/harness/[A-Za-z0-9_]+\.py( |$)'
}

function Finish($r) {
    $code = $r.Proc.ExitCode
    foreach ($f in @("$($r.Out).out", "$($r.Out).err")) {
        if (Test-Path -LiteralPath $f) { Get-Content -LiteralPath $f -Encoding utf8 | Add-Content -LiteralPath $r.Out -Encoding utf8; Remove-Item -LiteralPath $f }
    }
    "[runner] exit $code, finished in $([math]::Round($r.Sw.Elapsed.TotalSeconds,1)) s" | Add-Content -LiteralPath $r.Out -Encoding utf8
    New-Item -ItemType File -Force -Path "$($r.Out).done" | Out-Null
    Write-Host "[$(Get-Date -Format HH:mm:ss)] $($r.Name) done (exit $code, $([math]::Round($r.Sw.Elapsed.TotalSeconds,1)) s)"
}

Write-Host "Kittens Auto simulation runner"
Write-Host "Repo:   $root"
Write-Host "Jobs:   $jobs  (up to $maxParallel at once)"
Write-Host "Python: $pyExe"
Write-Host "Leave this window open while Claude runs simulations. Close it to stop (running jobs stop too)."
Write-Host ""

$running = @()
while ($true) {
    (Get-Date).ToString('s') | Set-Content -LiteralPath $alive -Encoding ascii
    foreach ($r in @($running)) { if ($r.Proc.HasExited) { Finish $r; $running = @($running | Where-Object { $_ -ne $r }) } }

    if ($running.Count -lt $maxParallel) {
        $pending = Get-ChildItem -Path $jobs -Filter '*.job' -File -ErrorAction SilentlyContinue | Sort-Object LastWriteTime
        foreach ($job in $pending) {
            if ($running.Count -ge $maxParallel) { break }
            $name = $job.BaseName
            $out  = Join-Path $results "$name.txt"
            $cmd  = (Get-Content -LiteralPath $job.FullName -Raw).Trim()
            $dest = Join-Path $done $job.Name
            Move-Item -LiteralPath $job.FullName -Destination $dest -Force
            Remove-Item -LiteralPath "$out.done" -ErrorAction SilentlyContinue
            if (-not (Test-Allowed $cmd)) {
                "REJECTED (only 'python tools/harness/<script>.py ...' is allowed): $cmd" | Set-Content -LiteralPath $out -Encoding utf8
                New-Item -ItemType File -Force -Path "$out.done" | Out-Null
                Write-Host "[$(Get-Date -Format HH:mm:ss)] rejected $name"
                continue
            }
            "COMMAND: $cmd" | Set-Content -LiteralPath $out -Encoding utf8
            $p = Start-Process -FilePath $pyExe -ArgumentList @('tools/harness/job.py', "`"$dest`"") `
                 -WorkingDirectory $root -NoNewWindow -PassThru `
                 -RedirectStandardOutput "$out.out" -RedirectStandardError "$out.err"
            $null = $p.Handle   # keeps ExitCode readable after the process ends
            $running += [pscustomobject]@{ Name = $name; Out = $out; Proc = $p; Sw = [Diagnostics.Stopwatch]::StartNew() }
            Write-Host "[$(Get-Date -Format HH:mm:ss)] $name ($($running.Count)/$maxParallel): $cmd"
        }
    }
    Start-Sleep -Milliseconds 1000
}
