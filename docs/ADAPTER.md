# Auditing a local incremental publisher

The built-in subject is a word concordance for this repository's `docs/ARCHITECTURE.md`, not the controller's own report or an external production system. It incrementally publishes a searchable occurrence index and a frequency summary. These are deliberate process-interruption experiments; a discrepancy is not evidence of a real outage.

After building, call `experiment` from `dist/engine.js` with a private, dedicated local case directory. For example, from the repository root:

```sh
node --input-type=module -e "import {experiment} from './dist/engine.js'; console.log(await experiment({seed:92,size:16,position:7,boundary:'after-receipt'},'./.runs/example-case'))"
```

Use a fresh directory to repeat the actual work. The same directory resumes verified phases and returns their original timestamps. The caller owns the single-writer lock and must provide a trusted directory tree without redirected ancestors. No shell command, executable, filename or output directory comes from the workload.

## Reproduction and evidence

- `manifest.json` pins Node version, compiled engine and target SHA-256 digests, normalized source digest, plan and ordered entries. Canonical JSON recursively sorts object keys in JS string order, preserves array order and uses UTF-8 without whitespace. Timestamps and PIDs are evidence, not inputs. Keep the repository revision and compiler settings for replay.
- Normalize CRLF to LF. Each contiguous sequence of Unicode letters or numbers has a unique zero-based UTF-16 offset in that snapshot. Equal words at different offsets are distinct occurrences. A safe integer seed selects a contiguous window of 1–32 entries by the first 48 bits of SHA-256 of its decimal string modulo the number of windows. Different seeds can select the same window. Position is zero-based within it.
- `control.json`, `interrupt.json` and `restart.json` each contain an exact filename → UTF-8 content snapshot, UTC process events and a digest bound to manifest and phase. Restart also binds the interrupted snapshot. The engine writes flushed temporary files then renames, validates receipts before reuse and rejects gaps or changed inputs. Checksums detect accidental damage, not hostile rewrites. Each phase has a unique working directory; restart restores all files, including staged output, into a new one. Uncommitted attempts never become restart input. Successful cleanup leaves four small files per case; a controller crash may leave an isolated attempt directory or temporary file. Remove abandoned scratch only after stopping all owners.

## Worker protocol

`src/target.ts` runs in a fresh Node child with empty application environment and no inherited Node flags. IPC delivers `{entries:[{id,token}],stop?:{boundary,position}}`. Without `stop`, publish to completion and exit zero. At the requested boundary send exactly the stop object and stop doing work. The parent records the checkpoint, kills only that child, waits for close, then starts the next phase. Timeout (60 seconds per process), invalid signal, failed control, unreadable artifact or worker failure throws; callers must not count these as clean recoveries.

|Checkpoint at occurrence i|Expected durable state|
|---|---|
|`before-receipt`|i publications, cursor i, summary through i exclusive|
|`after-receipt`|i+1 publications and effects, cursor i, old summary|
|`after-cursor`|i+1 publications, cursor i+1, old summary|
|`before-summary-rename`|Same, plus fully staged `summary.next` for i+1|

Receipt filenames derive only from numeric IDs. Existing publications are not emitted again. `effects` logs each new publication ID in order. On restart the worker discards staged summary data and recomputes counts from pinned input, including the committed prefix. Completion requires `complete=true`. The independent `audit` function checks IDs, multiplicity, lowercase values, original-token hashes, exact effect sequence, cursor, pending writes, summary and completion. The engine also compares final files byte-for-byte with control. Missing/duplicate counts concern final receipts; inspect **all** issues, including interrupted-state discrepancies. Any issue prevents a clean verdict.

## Adapting another job

Pass a trusted `PublisherAdapter` as the third argument of `experiment(plan, dir, adapter)` to select a different local `worker` module URL, `source` text file URL, `initial` file contents and deterministic `verify(entries, files, stop?)` returning a `Result`. For example `{...concordance, source: new URL('../docs/RESEARCH.md', import.meta.url)}` from a compiled module in dist. The CLI selects `concordance`; no untrusted dynamic plugin loader. This interface is for compatible occurrence publishers, not arbitrary job formats. A private directory and stripped environment are not an OS sandbox: review the worker first, including imports, and run without external privileges. For a different protocol keep `experiment(plan, dir)` and `Result` stable. Replace the fixed source/window mapping and artifact allowlist in `src/engine.ts`, the job type and actual I/O in `src/target.ts`, and the **independent** expected-state calculation in `audit`. Align `boundaries` with reachable durable writes. Use private replayable file effects only, model any additional side-effect journal explicitly and extend `src/engine.test.ts` with invalid snapshots and real child interruptions. Never accept arbitrary executable paths or commands as plan fields.

The test covers the named process boundaries, not power loss, arbitrary instruction-level interruption (including between receipt and journal writes), concurrent writers, network effects or filesystem metadata. Each experiment requests one kill and one fresh-process recovery. The tests additionally restart an already completed worker repeatedly.
