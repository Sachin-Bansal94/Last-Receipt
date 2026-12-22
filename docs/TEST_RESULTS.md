# Verification ledger · 22 Dec 2026

## Phase 3 — supervised build

`npm ci --ignore-scripts` installed 63 packages, zero audit findings. `npm run lint` passed with six informational suggestions; `npm run typecheck` passed. `npm run coverage` ran `npm run build` and the entire Node suite: **25 passed, zero failed or skipped**. Local c8: 94.68% lines/statements, 85.28% branches, 96.77% functions. No gate conditions changed. Cloud uses its own coverage calculation.

- Manual controller kill 8788 → 4168; automatic recovery 23824 → 1676. Each finished 20 cases and reconciled 368 receipts; the original first case and second control remained byte-identical. The supervisor test additionally checks a single commit event for case zero. Signal handling paused instead of respawning. A simulated quota rejection persisted a hold and a fresh client did not repeat the request.
- The planning test enumerated 100,000 seeds across all 116 size/boundary pairs, positions inside each 4–32 record window and 25,200,000 ms target. Seeds can select overlapping inputs. These were plan validations, not 100,000 physical crashes.
- Offline pilot `node dist/cli.js supervise resources-1797941556050 drill`: 20 actual cases, five per boundary, 368 receipts, 72.043 s including startup, 294,499 bytes across 166 files. Based on active intervals the extrapolation was ~161 MiB logical data per seven hours, not allocation or a guarantee. Disk free ~132 GiB at measurement. ` .\scripts\awake.ps1 -RunId awake01 -Mode drill` completed 20 cases with sampled controller peak RSS 344,510,464 bytes, excluding children. The thread request returned successfully; no long idle test or overnight run was performed.
- Chrome at 762×484 showed the dark dashboard and linked light report with readable headings, navigation and matching counts. The final text adds reconciliation to the header. The pilot did not prove live updates over seven hours.

## Phase 2 — historical baseline

Windows, Node 24.14.1. Commands run at repository root. This is a results summary, not a substitute for original unattended logs.

|Command|Observed result|
|---|---|
|`node probe.mjs` / `node probe.mjs live`|Both successful after correcting an unsupported graph node kind to `output`. Separate fresh-process checkpoint restoration. See [handoff](INTEGRATION_EVIDENCE.md).|
|`npm run build`|TypeScript emitted NodeNext ESM.|
|`npm run lint` / `npm run typecheck`|Biome succeeded with six informational template-literal suggestions; strict TypeScript succeeded.|
|`npm audit`|Zero reported vulnerabilities after updating c8 and overriding transitive glob/minimatch. Earlier dependency graph had four moderate findings.|
|`node --test dist/engine.test.js`|8 passed: controls, all four crash positions, restart idempotency, invalid plans, corrupted phase receipt, malformed worker state and independent oracle mutations.|
|`node --test dist/omega.test.js`|4 passed: checkpoint restoration and corruption, repeated completion, unavailable model, persistent retry exhaustion, controller exclusion.|
|`node --test dist/report.test.js dist/sonar.test.js`|5 passed: refresh behavior, metric and artifact accuracy, escaping, empty samples and gate classification.|
|`node --test dist/shift.test.js`|Passed: PID 6828 killed, PID 21364 resumed. 20 cases, 368 expected and observed, unchanged first result and second control, repeated resume and replay.|
|`npm run coverage`|Full build and 20 tests passed, 0 failures, including two adapter/agent tests. c8 88.42% lines, 83.47% branches, 94.73% functions. LCOV mapped to nine TypeScript source files. Controller 12264 → 36528, 368 receipts. These are local metrics, not a Cloud gate.|
|`node dist/cli.js preflight integration1`|Live Scout, Examiner, Repair, four real interruption experiments and one independent regression replay succeeded during development.|

An earlier coverage attempt was 19/20: editing the indexed architecture document mid-test triggered the intended build mismatch guard. Rerunning with inputs stable passed. No tests were skipped to recover the result. Node warns that built-in SQLite is experimental. The agent unit tests use controlled model fixtures; only the live commands above prove authentication. Coverage of child processes with stripped environment is limited. Gate unit tests use fixture snapshots. No live failed gate, real quota exhaustion, full-duration soak, Windows power failure, CI artifact transfer or automatic machine restart was tested. Use `npm run coverage` on a stable checkout to reproduce the complete offline suite.
