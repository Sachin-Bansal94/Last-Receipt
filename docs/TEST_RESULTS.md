# Verification ledger · 22 Dec 2026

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
