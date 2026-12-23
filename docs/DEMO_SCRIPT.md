# Last Receipt · 2:45 walkthrough

| Time | Show on screen | Say |
|---|---|---|
| 0:00–0:15 | Dashboard → case 0 interruption record | “A receipt is on disk. The cursor hasn’t advanced. If the job dies here, will it count the word twice? Last Receipt tests that question.” |
| 0:15–0:35 | Actual Tirion build session, source and failed coverage run → passing analysis | “We built this with Tirion. Sonar rejected our new-code coverage. We added tests rather than changing the gate. A passing scan still can’t tell us what happens after a crash.” |
| 0:35–1:00 | Fresh live preflight, Omega dispatch and saved Scout answer, case checkpoint | “Scout uses Tirion to rank the risky writes. Omega runs a control, kills the target at the selected boundary and starts it again. Code, not a model, compares the receipts, cursor and frequency index.” |
| 1:00–1:25 | Switch to saved night01; first and last commits, hourly totals and dashboard | “This is the completed overnight run. Over seven hours, 27,647 experiments passed. We saw all 497,583 expected receipts, none missing or doubled. The controller never restarted overnight.” |
| 1:25–2:05 | Separate live offline drill, uninterrupted from start through verdict | “Now I’ll kill the controller itself. Case zero is committed. Case one has saved its control. Watch the PID change without a manual resume. Compare the two hashes. The completed result and control stayed unchanged, and there’s one commit per case.” Read the actual balance only if verified. |
| 2:05–2:35 | Handoff → Examiner answer → regression.diff → fresh replay | “Examiner picked the receipt-to-cursor gap. Repair proposed a four-record test at position one. Its fresh replay passed. My decision this morning is whether to keep that test. No source change was merged.” |
| 2:35–2:45 | Scope note and evidence links | “This tests one local publisher, not power loss or external services. The full log and checksums are in the evidence package.” |

Use the last line only after publication. Keep 15 seconds in reserve. If results differ, narrate what happened, not the expected outcome.
