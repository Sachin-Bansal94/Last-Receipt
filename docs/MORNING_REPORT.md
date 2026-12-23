# Last Receipt · Morning report · night01

**27,647 of 27,647 experiments passed.** All 497,583 expected receipts were present exactly once in the tested local indexing workload. No repair is indicated. One regression test awaits review.

[Download the full UTC event log (gzip, 3.30 MB)](https://github.com/Sachin-Bansal94/Last-Receipt/releases/download/night01/events.jsonl.gz) · [All experiment results](https://github.com/Sachin-Bansal94/Last-Receipt/releases/download/night01/results.jsonl.gz) · [Release and checksums](https://github.com/Sachin-Bansal94/Last-Receipt/releases/tag/night01)

## What ran overnight

On December 22, 2026, the controller ran from 16:13:10.216 to 23:13:45.366 UTC. It recorded 25,236 active seconds including review, 82,950 Omega checkpoint callbacks and **zero controller resumes**. The log contains 331,782 events. Between 17:00 and 23:00 UTC, work continued across all six hours. The longest gap between case commits over the entire run was 18.917 seconds. [Inspect hourly activity](../evidence/night01/audit.json).

Each experiment interrupted a disposable target, restarted it from disk and compared its output with an uninterrupted control and an independent expected result.

| Target interruption | Experiments |
|---|---:|
| Before receipt | 6,911 |
| After receipt | 6,912 |
| After cursor advancement | 6,912 |
| Before summary rename | 6,912 |

**Reconciliation:** 497,583 expected · 497,583 observed · 0 missing · 0 duplicates · 0 anomalies · 0 inconclusive cases.

![Completed night01 dashboard](../evidence/night01/index.png)

## Decision for the developer

Scout prioritized the gap between writing a receipt and advancing the cursor. Examiner selected [case 0](../evidence/night01/cases/0/result.json). Repair proposed an [exactly-once regression test](../evidence/night01/regression.diff) at position 1, seed 1009, four records. The [fresh replay passed](../evidence/night01/regression-result.json). Review the ledger, cursor and frequency index before deciding whether to adopt the test. No generated change was merged.

## The Receipt We Couldn't Issue

This run tested process interruptions in one local publisher, not power loss or external side effects. The [supervised controller-loss drill](DEMO_RECORDING_GUIDE.md) is separate from the overnight run.

## Verify the evidence

This web edition summarizes the preserved reports. The [night01 release](https://github.com/Sachin-Bansal94/Last-Receipt/releases/tag/night01) pins `73537121d6e87e30e20d9a55aaf36a90c0bd1fb5`. The [SonarQube snapshot](../evidence/night01/sonar.json) passed for that revision. [Overnight CI](https://github.com/Sachin-Bansal94/Last-Receipt/actions/runs/51058492008) · [Original file inventory](https://github.com/Sachin-Bansal94/Last-Receipt/releases/download/night01/original.sha256.gz) · [Archive SHA-256 checksums](https://github.com/Sachin-Bansal94/Last-Receipt/releases/download/night01/RELEASE.sha256) · [Verification instructions](EVIDENCE_MANIFEST.md)
