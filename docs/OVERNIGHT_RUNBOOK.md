# Seven-hour shift · Windows PowerShell

**Do not launch until explicit approval.** No scheduled tasks. No public push as part of this procedure. Use the host terminal with the existing Tirion sign-in, not a nested sandbox. One trusted local checkout; keep `.runs` private and free of links or junctions. Allow several GB of disk space, reliable AC, network, no sleep/reboot and sufficient existing model allowance. Confirm time zone and clock. Do not put credentials in the checkout.

## Before launch

1. Confirm approved public revision, registration, main, Cloud analysis and unchanged passing gate. Follow [Sonar](SONAR.md) to import that revision's CI artifact into `.runs/sonar.json`. Check project key and SHA against Cloud yourself. This local file is not signed or automatic merge authorization.
2. Ensure no controller is active. Never rebuild or edit input under an active run. Verify before the shift, not during it:

```powershell
Set-Location C:\Users\ASUS\NightShift
git status --short --branch
git rev-parse HEAD
npm ci --ignore-scripts
npm run lint
npm run typecheck
npm run coverage
$env:LAST_RECEIPT_CALLS = '3'
$env:LAST_RECEIPT_PREFLIGHT = 'check02'
node dist/cli.js preflight $env:LAST_RECEIPT_PREFLIGHT
node dist/cli.js status $env:LAST_RECEIPT_PREFLIGHT
Start-Process ".runs\$env:LAST_RECEIPT_PREFLIGHT\report.html"
```

Use a new ID if taken. Stop on any command error. Require all four boundaries, clean balance, verified regression and matching Cloud PASS. Record actual disk growth and throughput; project to seven hours with margin. Preflight does not certify seven hours. If the model rate-limits or yields invalid JSON, do not switch to a paid service. Preserve `.held` or unresolved intent evidence. Resolve quota or access outside the run. Use a new ID after correcting a failed preflight.

## After approval only

```powershell
.\scripts\awake.ps1 -RunId night01 -Mode overnight -Confirmed
```

Run in the same terminal environment. The supplied wrapper requests Windows system availability on its current thread only, clears it in `finally`, and does not edit the power plan. Keep the lid open, stay plugged in and prevent OS reboots. It cannot prevent manual sleep or override organization policy. Use `.\scripts\awake.ps1 -RunId rehearsal01 -Mode drill` for a separate offline trial. Direct Node equivalent (no sleep protection): `node dist/cli.js supervise night01 overnight --confirmed`. No prompting, commits, interactive fixes or intentional controller kills during the qualifying interval. The scheduler runs continuously to 25,200,000 ms of measured process intervals before final review; it does not wait to inflate duration. One job at a time, seeds 1009 onward, 4–32 records, rotating boundaries and positions. Limit 100,000 cases, 512 MiB reserve, 60 s per target child, two persisted attempts per case with short backoff. Three planned model dispatches (Scout at start, Examiner and Repair at close), max one model request each and 90 s Tirion timeout, no blind retries or external writes. Budget range 0–16; overnight requires at least three. The elapsed display is wall time, not proof of qualifying work. Clock gaps, failed work and any intervention must be reviewed.

## Read-only inspection and recovery

```powershell
node dist/cli.js status night01
Get-Content .runs\night01\events.jsonl -Tail 12
Start-Process .runs\night01\index.html
```

The dashboard refreshes every 10 s while marked running. Check updated UTC and real progress, not just the flag. Ctrl+C requests a stop between cases. For an abrupt test use the [separate drill](RECOVERY_DEMO.md). After loss of the controller ensure the old process has exited. Preserve the original folder and checkout. With specific approval for resuming the shift:

```powershell
node dist/cli.js resume night01 --confirmed
node dist/cli.js replay night01 0
Start-Process .runs\night01\report.html
```

Replay only after the shift. The supervised entry point restarts a lost controller up to twice while its parent survives. Parent loss, shutdown, exhausted retries or a recorded HOLD require operator review. The direct `resume` command is unsupervised. A touched run is not continuous evidence. Restart a new qualifying window if needed. Do not clear a lock, rewrite a digest or delete request intents. Quarantine corruption or unknown model outcomes. Reconcile counts and timestamps against case receipts and event log. Review sanitized copies before publishing; never add `.runs` wholesale. Target Dec 22 22:00–Dec 23 05:00 IST; fallback 07:00–14:00 IST. Submission closes Dec 23 23:59 IST. Do not stitch intervals.
