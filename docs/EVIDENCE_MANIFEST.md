# night01 | Evidence and verification

**Tested revision:** `73537121d6e87e30e20d9a55aaf36a90c0bd1fb5` · Windows, Node 24.14.1, Omega 1.9.0. Later documentation, Git byte-preservation rules and presentation files are not the tested revision.

## What happened

December 22, 2026, **16:13:10.216–23:13:45.366 UTC** (21:43:10.216 IST to 04:43:45.366 IST next day). Wall interval: 25,235.150 s. Final monotonic controller counter: 25,236.197 s, including review. The clocks differ by 1.047 s; neither is CPU time. The original report's 25,200 s is the pre-review sample. Both measures exceed six hours.

The 331,782-event UTC stream has no backwards timestamps. First/last case commits: 16:14:20.927 / 23:13:09.498. The six consecutive hours beginning 17:00 UTC contain 2,103 / 4,174 / 4,669 / 4,651 / 4,674 / 4,645 commits. Maximum gap between case commits across the entire run: 18.917 s. Longest event gap: 69.785 s while awaiting Scout. One controller, no recorded resumes, holds or intervention. This supports continuous work; local logs cannot independently attest who touched the machine or authenticate the clock.

All 27,647 numbered cases committed once, with no retries, skipped indices, unexpected failures, anomalies or inconclusive results. Each includes a successful control, intentional SIGKILL and successful restart. Expected = observed = 497,583; missing = duplicates = 0. After receipt / after cursor / before summary rename: 6,912 each; before receipt: 6,911. Distinct seeds, **not** unique workloads: 29 sizes, 22,667 distinct size/start windows in one document. The extra regression replay is outside these totals.

## What was checked

The read-only audit checked saved envelopes, manifest inputs against the indexed document and compiled engine/target, plans, phase digests, target events against the log, completed Omega outputs and case hashes. It rebuilt expected receipt IDs, word hashes, ledger, summary and cursor from source offsets, compared every final file set with control and expected data, and reconciled totals against state. Re-rendering state in memory reproduced both HTML views and Markdown byte for byte. This was not a second execution.

Three request intents, saved answers, role outputs, finished checkpoints and timestamped dispatch/return pairs support real Tirion handoffs. [Scout](../evidence/night01/Scout/output.json) chose the invariant and order; [Examiner](../evidence/night01/Examiner/output.json) selected case 0; [Repair](../evidence/night01/Repair/output.json) proposed a constrained [test](../evidence/night01/regression.diff). [Fresh replay](../evidence/night01/regression-result.json) passed; adoption awaits a human. These are local records, not provider-signed transcripts. 82,950 checkpoint callbacks = three per case plus three per role. Only final checkpoint files persist, not 82,950 separate snapshots.

## Download map

Clone the [repository](https://github.com/Sachin-Bansal94/Last-Receipt) or download raw files; GitHub may not preview large files or render HTML. From `evidence/night01/`:

- [Audit totals and timeline](../evidence/night01/audit.json), [online morning report](MORNING_REPORT.md) and [dashboard screenshot](../evidence/night01/index.png). The preserved `report.md`, `index.html` and `report.html` are offline artifacts. Their log links require the restoration steps below; recent lists are samples. The original replay commands require private state; do not run them against the archive.
- The [morning handoff screenshot](../evidence/night01/morning.png) shows the offline `morning.html` presentation. `index.png`, `report.png` and `morning.png` are post-run browser viewport captures, not live footage.
- `events.jsonl` is the entire original log (36,168,752 bytes), not an excerpt. The records in `results.jsonl.gz` preserve every result value plus index, attempt count and final checkpoint ID. Full phase files and checkpoints for cases 0–3 and 27639–27646 cover the first cycle and report links. See [example](../evidence/night01/cases/0/workflow/omega.json). All three role outputs and checkpoints and the regression directory are included.
- [Sonar snapshot](../evidence/night01/sonar.json) from outside the run folder: analysis `69de42bb-a453-409e-a30b-00f1c878ee47`, OK at 12:35:05 UTC. [Successful Actions run](https://github.com/Sachin-Bansal94/Last-Receipt/actions/runs/51058492008) · [Cloud project](https://sonarcloud.io/project/overview?id=Sachin-Bansal94_Last-Receipt). This is not a gate for subsequent commits.
- Original inventory (`original.sha256.gz`): SHA-256 for all 221,200 original files, relative to `.runs/night01/`. Uncompressed inventory SHA-256 `79cb44ee3dfa1502a4262984e3fae16c199de79f71da6b7e9df3471601229a3d`. [Package checksums](../evidence/night01/SHA256SUMS) cover every exported file except the checksum list itself. Hashes detect changes, not authorship.

No edits or redactions to copied originals. Credential, email and local-path pattern scan plus review of role content and report surfaces; not a guarantee against all sensitive content. Operational PIDs, timestamps, public project identity and case IDs retained. Private state, request journal, lock and unsampled job directories stay local. The aggregate is sufficient to recount outcomes, not to reconstruct every intermediate file. The [night01 release](https://github.com/Sachin-Bansal94/Last-Receipt/releases/tag/night01) points to the tested revision, not the later documentation commits. All four attachments were downloaded anonymously. The checksums matched the local copies and the decompressed event stream matched the original byte for byte. The [release digests](../evidence/night01/RELEASE.sha256) cover the three compressed downloads. The [original package manifest](../evidence/night01/SHA256SUMS) covers all 120 files after restoring the uncompressed log, including both other gzip files. The original report links intentionally use local filenames; restore these downloads before opening the HTML offline.

## Verify from a fresh clone (PowerShell)

Use a clone of `main`, not the release source ZIP. Download these files into `evidence/night01/`:

| Attachment | Bytes | Verified contents |
|---|---:|---|
| [events.jsonl.gz](https://github.com/Sachin-Bansal94/Last-Receipt/releases/download/night01/events.jsonl.gz) | 3,297,248 | 331,782 UTC events |
| [results.jsonl.gz](https://github.com/Sachin-Bansal94/Last-Receipt/releases/download/night01/results.jsonl.gz) | 2,854,002 | 27,647 experiments, 497,583 observed receipts |
| [original.sha256.gz](https://github.com/Sachin-Bansal94/Last-Receipt/releases/download/night01/original.sha256.gz) | 7,876,537 | 221,200 unique original paths |
| [RELEASE.sha256](https://github.com/Sachin-Bansal94/Last-Receipt/releases/download/night01/RELEASE.sha256) | 250 | Identical to the tracked digest list; no need to overwrite it |

Run from the repository root. Keep `original.sha256.gz` and `results.jsonl.gz` compressed. These commands verify the downloads before extracting the log and refuse to replace a different file. They never touch `.runs/`.

```powershell
Push-Location evidence/night01
try {
  Get-Content RELEASE.sha256 | ForEach-Object {
    $digest,$file = $_ -split '  ',2
    if (!(Test-Path -LiteralPath $file) -or (Get-FileHash -LiteralPath $file).Hash -ne $digest) { throw $file }
  }
  if (!(Test-Path events.jsonl)) {
    $source = [IO.File]::OpenRead((Resolve-Path events.jsonl.gz).Path)
    try {
      $reader = [IO.Compression.GzipStream]::new($source,[IO.Compression.CompressionMode]::Decompress)
      try {
        $output = [IO.File]::Open((Join-Path $PWD 'events.jsonl'),[IO.FileMode]::CreateNew)
        try { $reader.CopyTo($output) } finally { $output.Dispose() }
      } finally { $reader.Dispose() }
    } finally { $source.Dispose() }
  }
  Get-Content SHA256SUMS | ForEach-Object {
    $digest,$file = $_ -split '  ',2
    if (!(Test-Path -LiteralPath $file) -or (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $digest) { throw $file }
  }
} finally { Pop-Location }
```

For new experiments follow [quick start](../README.md) and the [automatic loss drill](DEMO_RECORDING_GUIDE.md). For identical source use a separate clone checked out at the tested SHA before building. Historical outputs are not a resumable workspace. New model decisions, timing and throughput may differ. No assurances about power loss, external writes or other jobs.
