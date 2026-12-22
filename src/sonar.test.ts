import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { gate } from "./sonar.js";

test("Sonar snapshots require an exact full revision and a known gate result", () => {
	const cwd = process.cwd();
	const dir = mkdtempSync(join(tmpdir(), "sonar-test-"));
	const revision = "a".repeat(40);
	const evidence = {
		revision,
		project: "Sachin-Bansal94_Last-Receipt",
		analysis: "id",
		checkedAt: "2026-01-01T00:00:00Z",
	};
	const save = (value: unknown) =>
		writeFileSync(".runs/sonar.json", JSON.stringify(value));
	try {
		process.chdir(dir);
		mkdirSync(".runs");
		assert.match(gate(revision), /^PENDING/u);
		writeFileSync(".runs/sonar.json", "{");
		assert.match(gate(revision), /^UNKNOWN/u);
		for (const value of [
			null,
			{},
			{ revision, status: "OK" },
			{ ...evidence, status: "NONE" },
			{ ...evidence, project: "other", status: "OK" },
		]) {
			save(value);
			assert.match(gate(revision), /^UNKNOWN/u);
		}
		save({ ...evidence, status: "ERROR" });
		assert.match(gate(revision), /^FAILED/u);
		save({ ...evidence, status: "PENDING" });
		assert.match(gate(revision), /^PENDING/u);
		save({ ...evidence, status: "OK" });
		assert.match(gate("b".repeat(40)), /^UNKNOWN .*SHA mismatch/u);
		assert.match(gate(revision), /^PASS/u);
		save({ ...evidence, revision: "abcdef", status: "OK" });
		assert.match(gate("abcdef"), /^UNKNOWN/u);
	} finally {
		process.chdir(cwd);
		rmSync(dir, { recursive: true, force: true });
	}
});
