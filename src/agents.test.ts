import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { crew, select } from "./agents.js";
import { boundaries, concordance, experiment } from "./engine.js";

test("offline agent fixture: plan validation, actual replay and inert test proposal", async (t) => {
	const root = mkdtempSync(join(tmpdir(), "crew-"));
	t.after(() => rmSync(root, { recursive: true, force: true }));
	const s = {
		agents: [] as string[],
		gate: "PENDING",
		passed: 0,
		anomalies: 0,
	};
	const plan = select(boundaries, 0);
	const outputs = [
		{ order: boundaries, invariant: "test only" },
		{ finding: "test only" },
		{ title: "Replay", plan, assertion: "exactly-once" },
	];
	const team = crew(
		root,
		s,
		async () => JSON.stringify(outputs.shift()),
		() => {},
	);
	assert.deepEqual(await team.scout(), boundaries);
	await team.review(0, plan, []);
	assert.match(s.agents[2], /PASS on fresh replay/);
	assert.match(
		readFileSync(join(root, "regression.diff"), "utf8"),
		/exactly-once/,
	);
	const invalid = crew(
		join(root, "bad"),
		s,
		async () => '{"order":[]}',
		() => {},
	);
	await assert.rejects(invalid.scout(), /Invalid plan/);
});
test("adapter takes another real source and an independent verifier", async (t) => {
	const root = mkdtempSync(join(tmpdir(), "adapter-"));
	t.after(() => rmSync(root, { recursive: true, force: true }));
	let calls = 0;
	const result = await experiment(select(boundaries, 5), root, {
		...concordance,
		source: new URL("../docs/RESEARCH.md", import.meta.url),
		verify(...args) {
			calls++;
			return concordance.verify(...args);
		},
	});
	assert.equal(calls, 3);
	assert.deepEqual(result.issues, []);
});
