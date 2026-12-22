# SonarQube Cloud evidence

[Last Receipt](https://sonarcloud.io/project/overview?id=Sachin-Bansal94_Last-Receipt) uses token-based CI analysis. The first successful scanner submission from the hardened workflow had a red gate: new coverage 78.4% against 80%. See the latest revision-specific Actions artifact for the current result. No Cloud access is needed for `npm ci`, `npm run lint`, `npm run typecheck` or `npm test` (build included). Use Node 24.14 or newer in the 24 series.

## Before enabling CI analysis

1. After publication approval, connect the authorized public GitHub repository to a free SonarQube Cloud project on `https://sonarcloud.io` (EU). Confirm `main` and the unchanged event quality gate. Disable automatic analysis for this project when switching to CI analysis. Do not change gate conditions to get a pass.
2. Organization `sachin-bansal94` is fixed in CI. Set GitHub Actions repository **variable** `SONAR_PROJECT_KEY` to the exact Cloud project key, not display name. An authorized maintainer supplies `SONAR_TOKEN` as a repository **secret** with analysis and result-reading access. Never put it in the checkout, logs or evidence.
3. Require both `checks` and `sonar` before merge. Pushes to `main` and PRs targeting it check the actual head commit, not a synthetic merge. A fresh runner uses the [official scan action](https://github.com/SonarSource/sonarqube-scan-action) with full Git history. It polls the [Cloud API](https://sonarcloud.io/web_api) for the scanner's specific task, then queries the gate by analysis ID. Only Cloud `OK` succeeds. No npm scanner dependency is required.

Missing settings, withheld fork secrets, unsupported PR analysis, API errors and timeouts block the check; they are not evidence of a red or green Cloud gate. Do not expose secrets to untrusted PRs or switch to `pull_request_target`. If configuration or plan limits prevent analysis, keep the change pending. Review the workflow and scanner configuration before authorizing runs.

## Import a static snapshot

In GitHub Actions, select the trusted run for the exact commit from `git rev-parse HEAD`. Check the Cloud project, analysis, revision, time and gate against the run. From the run summary download `sonar-<full SHA>` and extract **only** `sonar.json` into `.runs/` at the repository root. Replace any previous snapshot. The artifact is also attempted for a completed failing gate; there is no new snapshot if analysis never returned a result.

The JSON contains `revision` (full lowercase Git SHA), `project`, `analysis` (Cloud ID), `checkedAt` (UTC observation time) and `status` (Cloud gate result). Run the local report from the repository root. `gate(revision)` reports:

- **PENDING** — no file or a pending status.
- **FAILED** — matching evidence with `ERROR`.
- **PASS** — matching evidence with `OK`.
- **UNKNOWN** — unreadable, malformed, incomplete, unrecognized or wrong-SHA evidence.

This ignored file is editable, not signed or live. The reader checks shape, exact revision and `Sachin-Bansal94_Last-Receipt`, not provenance or freshness. A dirty checkout cannot pass overnight admission. Do not use it to authorize a merge. Recheck the live gate for the latest candidate and again for final `main`; never reuse a green result from another revision. Keep actual issue links and reviewed fixes alongside the run record.
