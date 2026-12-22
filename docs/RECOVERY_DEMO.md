# Pull the plug — separate from the qualifying shift

For automatic recovery, `node --test dist/supervisor.test.js` runs a separate real kill test. The owning supervisor restarts the interrupted controller and checks both the completed case and in-flight control bytes, one commit event and one resume. The tests also check shutdown and reject invalid operations. Never kill the supervisor in the automatic recovery demonstration.

Build with `npm ci --ignore-scripts` and `npm run build`. Use a fresh safe ID each time. Two distinct proofs:

1. `node probe.mjs live` sends a real Omega Scout question to headless Tirion. After an `after_superstep` save the parent kills the owned worker and resumes in a different PID. The resumed provider throws if asked to repeat inference. Compare the recovered text. `node probe.mjs` instead uses a clearly labeled fixture.
2. `node --test dist/shift.test.js` runs a real controller kill after the second case's control receipt. It checks unchanged first case and control bytes after resume, final counts, a second resume and a fresh replay. Its temporary test evidence is cleaned up. To retain evidence for video, do this in PowerShell instead:

```powershell
$id = 'video01'
$p = Start-Process node -ArgumentList @('dist/cli.js','drill',$id) -PassThru -NoNewWindow
$control = ".runs\$id\cases\1\job\control.json"
$until = (Get-Date).AddSeconds(60)
while (!(Test-Path $control) -and !$p.HasExited -and (Get-Date) -lt $until) { Start-Sleep -Milliseconds 50 }
if ($p.HasExited -or !(Test-Path $control)) { throw 'No active control; do not kill' }
$p.Kill()
$p.WaitForExit()
$before = (Get-FileHash $control).Hash
node dist/cli.js resume $id
if ($LASTEXITCODE -ne 0 -or (Get-FileHash $control).Hash -ne $before) { throw 'Resume not verified' }
node dist/cli.js status $id
Start-Process ".runs\$id\report.html"
```

Use only the process object just created. Do not kill by image name. Film real PIDs, checkpoint, immutable control and resulting balance; show the model-backed preflight separately from this offline fault drill. No staged failure, synthetic outage or hidden restart. A verified control is not the same thing as a completed case. An incomplete attempt may rerun. Check the original JSONL and artifact timestamps. Do not claim this drill counts toward the no-touch interval.
