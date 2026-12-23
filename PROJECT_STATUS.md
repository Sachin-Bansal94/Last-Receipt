# Night Shift 2026 — Last Receipt approved

**Phase 4 · Dec 23.** [Audited night01](docs/EVIDENCE_MANIFEST.md) at `73537121d6e87e30e20d9a55aaf36a90c0bd1fb5`: 27,647 passes, 497,583 matched receipts, zero controller resumes. Separate [supervised drill](docs/DEMO_RECORDING_GUIDE.md): 20 commits, 368 matched receipts, one automatic resume. Presentation work does not change the tested application. All four [night01 release](https://github.com/Sachin-Bansal94/Last-Receipt/releases/tag/night01) downloads were verified anonymously: [events](https://github.com/Sachin-Bansal94/Last-Receipt/releases/download/night01/events.jsonl.gz), [results](https://github.com/Sachin-Bansal94/Last-Receipt/releases/download/night01/results.jsonl.gz), [original hashes](https://github.com/Sachin-Bansal94/Last-Receipt/releases/download/night01/original.sha256.gz) and [release digests](https://github.com/Sachin-Bansal94/Last-Receipt/releases/download/night01/RELEASE.sha256). Final main gate, video, feedback and manual submission are tracked on the [current checklist](docs/SUBMISSION_CHECKLIST.md).

## Historical milestones and planning notes (not current instructions)

**Phase 3 · Dec 22.** Published main; both GitHub settings verified. The token-backed scanner found no remaining vulnerabilities after executable and action pinning. Its first new-code coverage verdict required additional tests. Use the latest CI artifact, not an older pass, to authorize the preflight. Automatic recovery and bounded desktop drills implemented. No unattended shift started.

**Archived Phase 2 local build, Dec 22.** Core Windows execution, real Tirion handoff, Omega resume, controller interruption, deterministic verification, CI configuration, dashboard and reports implemented. 20 automated tests passed. Pilot reconciled 16/16 receipts. No seven-hour run, public push, Cloud result or submission yet. The original plan is preserved below; see [current architecture](docs/ARCHITECTURE.md), [evidence](docs/INTEGRATION_EVIDENCE.md), [verification](docs/TEST_RESULTS.md), [runbook](docs/OVERNIGHT_RUNBOOK.md) and [release checklist](docs/SUBMISSION_CHECKLIST.md).

**Next:** verify the current SHA and Cloud artifact, then require explicit approval before launch. Do not count development tests toward the six-hour requirement.

## Archived Phase 1 review

**Decision pending: recommend Last Receipt.** Use an Omega team to interrupt a disposable copy of a real incremental reporting job, restart it and prove whether any result went missing or was counted twice. Tirion builds it and drafts every change; SonarQube evidence determines whether a change can advance. The team's own morning handover is the first job under test. No application built, run scheduled, Cloud project created, code pushed or prizes claimed.

- [Research, official sources and local compatibility](docs/RESEARCH.md)
- [16 ideas, five adversarial reviews and three finalists](docs/IDEA_SCORECARD.md)
- [Architecture, safety model and morning report](docs/ARCHITECTURE.md)

**Hard deadline:** Wednesday Dec 23, 2026, 23:59 IST. [Official rules](https://www.wemakedevs.org/hackathons/nightshift/rules) · [judging and submission](https://www.wemakedevs.org/hackathons/nightshift). Local baseline Dec 22 ~15:03 IST, ~33 hours remaining then. The following is a proposed schedule, not an activity log. No Phase 2 work before review.

## Critical path (IST)

|When|Owner and exit condition|
|---|---|
|Dec 22, review–16:00|Team: approve scope, confirm registration, permitted data and existing account limits. After approval create public GitHub repo/main, license, README, safe ignore rules and Cloud project. Verify unchanged event gate and access. Capture actual Tirion build footage from the start.|
|16:00–17:00|Integration: pin Node and Omega libraries, lock dependencies, prove real two-role Omega → headless Tirion handoff, checkpoint save/resume, Windows child termination and local storage. No unattended prompts, paid fallback or credential transfer. If auth fails, stop and resolve with owner.|
|17:00–18:30|Builder: implement actual receipt publisher, input ledger and clean comparator first. Capture real development evidence. Verify child interruption between publication and cursor and fresh-process restart. If isolation fails by 18:30, use finalist 2 only if genuine tested code exists.|
|18:30–20:00|Runtime: connect agent decisions, sequential cases, receipt deduplication, budgets, supervisor, diagnostics and deterministic Markdown. Capture genuine Sonar findings and fixes as they arise. Cut external adapters, UI and automated publishing first.|
|20:00–21:00|QA: execute failure matrix and recorded manual pull-the-plug on real work. Demonstrate a working re-run from a clean checkout. Resolve gate issues with Tirion.|
|21:00–22:00|Operator: run 15-minute throughput pilot plus multi-slot rehearsal, check quota, private/public separation, links, AC, disk, power policy, timing and silent execution. Freeze revision. Do not launch with missing recovery or AI proof.|
|22:00–05:00 Dec 23|Launch once. No interaction for seven hours. Let supervisor recover within budgets. No manual demonstration in this interval.|
|05:00–07:00|Reviewer: independently reconcile times, artifacts, claims and gate. Preserve originals. If invalid start a new seven-hour window promptly, target 07:00–14:00. Never stitch runs.|
|14:00–18:00|Review changes, retest, scan and verify main. Publish reviewed evidence, README and report. Re-record actual drill separately if needed.|
|18:00–21:30|Finish ≤180-second video, feedback, public-link checks and submission. Save confirmation. Reserve 149 minutes for upload or form trouble.|

If delayed, move the first shift later rather than drop validation. A 14:00 Dec 23 start leaves seven hours plus 2h59 for finalization. 17:59 is the mathematical six-hour boundary with **zero** submission margin, not a viable plan. If no valid window remains, report nonqualification honestly.

## Historical test and evidence plan

|Check|Pass condition and retained proof|
|---|---|
|Environment and agent handoff|Fresh install from lock, typecheck, tests and real worker call under launch account. Two distinct Omega role traces, validated output affecting a case and a corresponding review. No API keys in logs.|
|Oracle|Empty, one, multi-batch, repeated delivery, duplicate IDs, malformed record, Unicode, late event and reordered input. Define rejection vs deduplication explicitly. Unit fixtures with missing, extra, duplicate and altered receipts must be detected even if summary says green. Fixtures are never overnight findings.|
|Child boundaries|Control, each reachable interruption point, repeated restart and restart after successful completion. Compare exact sets, multiplicity, hashes, cursor and aggregate; absent signal or timeout is inconclusive. Preserve manifests and independent comparison.|
|Controller recovery|Terminate before first checkpoint, during child, after durable receipt before checkpoint, and after terminal checkpoint. Fresh PID resumes correct graph; completed effect counters stay one, no duplicate proposal. Verify two concurrent starts cannot own the same work.|
|Storage faults|Throw during saver, corrupt latest checkpoint, change graph revision, simulate full disk and locked output. No downstream action on failed save, silent start-over or green report. Verify recoverable intact generation or explicit quarantine.|
|Auth and faults|Expired auth, stalled headless prompt, invalid AI JSON, quota exhaustion, transient rate limit, stale gate, child hang, restart storm. Enforce timeouts and persisted budgets; no inferred approval, unbounded wait or charge.|
|Safety|Malicious event instructions, traversal, oversized output and disallowed diff refused. Dummy secret canary absent from public export. Attempted push, merge and finding suppression blocked. No real secrets in tests.|
|Report|Recompute counts from receipts, resolve relative links on clean checkout, distinguish intentional kills, unknowns and real outages. Red/missing/wrong-SHA analysis cannot render green. Compare degraded output against ledger.|
|Endurance|Real timestamps span ≥6 uninterrupted hours with progress, role traces, slot outcomes, bounded resource use and no human input. Inspect gaps and unique work, not just first/last timestamps. Hash and review evidence before publication.|

## Pull-the-plug protocol and video

Use a **separate real run**, not simulation or edited logs. Document exact tested start and resume commands in README once they exist. Give judges a short reproducible case using safe, published inputs and normal persistence, not a special success mode.

1. Start with a fresh run ID and supervisor auto-restart disabled for this attended drill. Show graph version, process ID, durable completed control and its effect count. Wait for the next real in-flight case.
2. Stop only the controller process abruptly, not just its test child. Record the termination and last saved checkpoint; preserve state. Ensure any orphan is fenced before retry. Start a fresh process with the same manifest/store.
3. Show the exact checkpoint and first resumed step, unchanged committed receipt digest and count, completion of the outstanding case and comparison to uninterrupted execution. Show a real failure if one occurs. Repeat with the receipt/checkpoint gap in QA. Keep original footage and drill log distinct from overnight evidence.
4. Video budget: 0–15s question and report; 15–45s real Tirion build/issue/test; 45–75s Omega roles, decisions and seven-hour timeline if earned; 75–125s live stop and resume; 125–155s comparison and Cloud gate for actual SHA; 155–175s honest handover and decision. Disclose time cuts; no reenacted results. Leave five seconds spare.

## Risk register

|Risk / likelihood × impact|Trigger → owner response|
|---|---|
|Astra route mismatch / high × critical|Core list lacks exact ID or child asks for sign-in → integration owner verifies supported existing headless route before launch; no alias, token copying, unapproved service or echo stand-in.|
|Weak sponsor proof / medium × critical|Omega only starts a script or Sonar merely a badge → builder shows real handoffs, checkpoint callbacks, issue-linked decisions and gated changes; don't manufacture findings.|
|No meaningful six-hour backlog / medium × critical|Pilot exhausts case set → operator adds valid distinct input partitions and restart histories, or rejects plan. No idle log padding.|
|Windows file locks or orphan / medium × high|Missing boundary acknowledgement, competing PID or rename failure → QA isolates owned child, fails closed, uses bounded retries and verified receipts.|
|Storage/replay divergence / medium × critical|Checksum, graph or cursor mismatch → operator quarantines; never drop ledger to make demo pass.|
|Model hallucination or unsafe patch / medium × high|Uncited claim or unexpected path → reviewer rejects; use deterministic facts, inert proposals and explicit approvals.|
|Cloud unavailable or red / medium × critical|No revision match or gate fails → team sets up early, fixes real issues, waits for new analysis; no weakening, suppression or false green.|
|Power, sleep, network or operator touch / medium × critical|Progress gap → operator preserves log and uses reserve full run. Offline tools continue only within verified plan.|
|Privacy or publication error / low × critical|Unreviewed output or private link → reviewer blocks release, sanitizes derived copy, records omissions, checks public access.|
|Deadline slip / high × high|Integration milestone missed → lead cuts optional features, protects real run and upload margin; no staged fallback.|

## Archived planning checklist — see [current status](docs/SUBMISSION_CHECKLIST.md)

- [ ] All members registered, one team each, ≤4, personal assets and equipment, event-created work and project; Code of Conduct followed.
- [ ] Public GitHub repo, open-source license, README with exact Windows setup, prerequisites, auth boundaries, commands, architecture, other tools, costs, limitations and judge restart instructions. No secrets or private checkpoints in Git/history.
- [ ] Demonstrable Tirion authorship and Omega agents; actual Cloud project URL, final main analysis SHA and unchanged passing event gate. Check again after final push.
- [ ] Reviewed `runs/` evidence with start/end/time zone, work, interruptions, resumptions and ≥6 continuous unattended hours. Link morning report, replay manifest and separate drill from README.
- [ ] Accessible ≤3-minute video showing Tirion, working agents, qualifying log, plug test, Sonar and morning report. Test all links signed out.
- [ ] Complete feedback on both products: what worked, broke and is missing. Submit project, Cloud, log, video and feedback on WeMakeDevs before cutoff; retain receipt. Social links only if separately entering that bonus.
