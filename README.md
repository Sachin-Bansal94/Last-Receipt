# Last Receipt

**Your code passed CI. But will it survive a crash?**

Last Receipt interrupts a disposable publisher at a real write boundary, restarts it from persisted files, and checks the result against both an uninterrupted control and an independent oracle. A successful exit is not sufficient. An extra side effect, stale cursor or lost occurrence is a discrepancy.

The included job indexes words in this repository's architecture document. The same occurrence can survive a restart without being published twice. This is a controlled local audit, not an incident monitor or a claim of general crash safety. [Use another publisher](docs/ADAPTER.md).

## Try it on Windows

Use Git and Node 24.14+ in a local checkout with at least one commit. Run from the repository root. IDs must be new for each start.

```powershell
npm ci --ignore-scripts
npm run lint
npm run typecheck
npm test
node dist/cli.js drill local01
Start-Process .runs\local01\index.html
node dist/cli.js status local01
node dist/cli.js replay local01 0
```

`drill` performs 20 real control/kill/restart experiments via Omega without calling a model. It is not a qualifying agent shift. For a live check, use an ordinary terminal signed in to Tirion. This uses the configured model allowance. Confirm the account and usage limits first. Do not paste secrets or change providers to make a test pass.

```powershell
node probe.mjs live
node dist/cli.js preflight check01
Start-Process .runs\check01\report.html
```

The probe kills its own worker, not the target, and restores an actual Omega checkpoint. Preflight runs three model-backed roles and four cases plus a declarative regression replay. `node dist/cli.js resume check01` resumes the same run or regenerates a finished report. Never edit pinned inputs mid-run. `npm run coverage` runs tests and emits LCOV. Node may flag its built-in SQLite API as experimental.

## Who does what

- Omega 1.9.0 orchestrates named Scout, Examiner and Repair agent graphs plus deterministic case tools. The custom provider invokes `tirion --prompt` with all tools denied. The Scout ranks four boundaries, the Examiner reviews evidence, and Repair drafts a constrained JSON test. The engine verifies it on a fresh run. No generated code is executed, committed or merged.
- A controller lock, checksummed state, per-phase receipts and persisted Omega callbacks let a fresh process reuse completed work. Only the owned target child is interrupted. A crash inside a phase can require another attempt. A model dispatch with an uncertain outcome is held for review, not retried automatically.
- A dashboard (`index.html`), morning reports (`report.html`, `report.md`), UTC event stream (`events.jsonl`), case artifacts, `regression.diff` and `regression-result.json` live under `.runs/<id>/`. Private by default. Review before exporting any evidence. Dashboard refreshes on a timer while the saved state is live; verify timestamp freshness.
- GitHub Actions checks the exact revision using SonarQube Cloud; the local snapshot is neither a live query nor permission to merge. No automatic push, publication, scheduler or external notification.

## Automatic recovery

`node dist/cli.js supervise local02 drill` runs the offline drill with an owning parent and up to two automatic restarts. `node dist/cli.js status local02` reports the last persisted controller PID, sampled peak controller RSS, active seconds and resume count. The supervisor is not a reboot service. See the runbook for the Windows thread-scoped power request, preflight and approval requirements. Windows executable locations are pinned to Git under `C:\Program Files\Git\cmd` and Tirion under the current user's `AppData\Local\Programs\tirion`; other installations need a reviewed change to `src/host.ts`. Build before running the probe.

## Operator guides

[Architecture](docs/ARCHITECTURE.md) · [Sonar setup](docs/SONAR.md) · [Integration evidence](docs/INTEGRATION_EVIDENCE.md) · [Tests](docs/TEST_RESULTS.md) · [Recovery demo](docs/RECOVERY_DEMO.md) · [Overnight runbook](docs/OVERNIGHT_RUNBOOK.md) · [Submission checklist](docs/SUBMISSION_CHECKLIST.md) · [Status](PROJECT_STATUS.md)

## AI assistance and license

Built primarily with Sonar Tirion using OpenAI GPT-6.3 Astra, including delegated Tirion sessions for engineering and tests. Future AGI Omega runs the workflow; Tirion is the model-backed worker. Offline tests use explicit fixtures, not claimed model evidence. The deterministic verifier alone decides reconciliation. [MIT](LICENSE).
