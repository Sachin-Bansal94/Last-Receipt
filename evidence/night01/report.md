# Last Receipt · Morning report

[Dashboard](index.html) · [HTML report](report.html) · [Full event log](events.jsonl)

- Run: night01
- Status: Reconciled in tested scope · overnight
- Quality gate: PASS &#40;Sonar snapshot&#41;
- Revision: 73537121d6e87e30e20d9a55aaf36a90c0bd1fb5
- Started: 2026-12-22T16:13:10.216Z
- Updated: 2026-12-22T23:13:45.366Z
- Elapsed / target: 07:00:35 / 07:00:00

Case and event lists are samples. Totals cover the full run.

## Cases

- Completed: 27647
- Passed: 27647
- Anomalies: 0
- Inconclusive: 0

## Receipts

- Expected: 497583
- Observed: 497583
- Missing: 0
- Duplicates: 0

## Recovery

- Checkpoints: 82950
- Resumes: 0

## Interruption boundaries

- after-receipt: 6912
- after-cursor: 6912
- before-summary-rename: 6912
- before-receipt: 6911

## The Receipt We Couldn't Issue

- No claim about power loss, external services or untested boundaries.

## Risks

- Controlled interruptions only. Review evidence and approve changes manually.
- Controller active seconds: 25200 before review. Gate is separate from data correctness.

## Agent decisions & regression review

- Scout: Each stable token offset must contribute exactly once to the frequency index. Recovery must reconcile receipts, effects and cursor without skipping or duplicating tokens, then atomically republish the summary. Priority: after-receipt, after-cursor, before-summary-rename, before-receipt
- Examiner &#35;0: All 27,647 checks passed with zero anomalies; the Sonar snapshot passed. Regression check: resume after receipt at position 1 and compare token offsets, publication ledger, cursor, and frequency index against an uninterrupted run.
- Repair: Concordance recovery after receipt at position 1. regression.diff — PASS on fresh replay; pending human approval. No source change merged.

## Recent cases

- [Case 27646](cases/27646/result.json) · before-summary-rename · No issues listed  
  `node dist/cli.js replay night01 27646`
- [Case 27645](cases/27645/result.json) · after-cursor · No issues listed  
  `node dist/cli.js replay night01 27645`
- [Case 27644](cases/27644/result.json) · after-receipt · No issues listed  
  `node dist/cli.js replay night01 27644`
- [Case 27643](cases/27643/result.json) · before-receipt · No issues listed  
  `node dist/cli.js replay night01 27643`
- [Case 27642](cases/27642/result.json) · before-summary-rename · No issues listed  
  `node dist/cli.js replay night01 27642`
- [Case 27641](cases/27641/result.json) · after-cursor · No issues listed  
  `node dist/cli.js replay night01 27641`
- [Case 27640](cases/27640/result.json) · after-receipt · No issues listed  
  `node dist/cli.js replay night01 27640`
- [Case 27639](cases/27639/result.json) · before-receipt · No issues listed  
  `node dist/cli.js replay night01 27639`

## Recent events

- 2026-12-22T23:13:45.364Z · Reconciled in tested scope · overnight
- 2026-12-22T23:13:45.362Z · Regression &#35;0: PASS on fresh replay; pending human approval
- 2026-12-22T23:13:44.898Z · Tirion → Omega Repair; response saved
- 2026-12-22T23:13:44.896Z · Omega checkpoint Repair finished 1
- 2026-12-22T23:13:44.892Z · Omega checkpoint Repair after&#95;superstep 1
- 2026-12-22T23:13:44.888Z · Omega checkpoint Repair after&#95;superstep 0
- 2026-12-22T23:13:28.568Z · Omega Repair → Tirion; gate PASS &#40;Sonar snapshot&#41;
- 2026-12-22T23:13:28.566Z · Tirion → Omega Examiner; response saved
- 2026-12-22T23:13:28.565Z · Omega checkpoint Examiner finished 1
- 2026-12-22T23:13:28.561Z · Omega checkpoint Examiner after&#95;superstep 1
- 2026-12-22T23:13:28.556Z · Omega checkpoint Examiner after&#95;superstep 0
- 2026-12-22T23:13:09.510Z · Omega Examiner → Tirion; gate PASS &#40;Sonar snapshot&#41;
- 2026-12-22T23:13:09.498Z · Committed case 27646: 0 discrepancies
- 2026-12-22T23:13:09.497Z · Target 27646 2026-12-22T23:13:09.460Z restart pid&#61;22500 exit code&#61;0 signal&#61;null
- 2026-12-22T23:13:09.496Z · Target 27646 2026-12-22T23:13:09.375Z restart pid&#61;22500 started
- 2026-12-22T23:13:09.495Z · Target 27646 2026-12-22T23:13:09.357Z interrupt pid&#61;23364 exit code&#61;null signal&#61;SIGKILL
