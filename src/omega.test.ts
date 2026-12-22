import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { budgeted, workflow } from "./omega.js";
import { bounded, digest, load, lock } from "./store.js";

function temp(t: test.TestContext) {
	const dir = mkdtempSync(join(tmpdir(), "receipt-"));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	return dir;
}
test("Omega tool case and repeated resume do not repeat effects", async (t) => {
	const dir = temp(t);
	let calls = 0;
	const run = () =>
		workflow(dir, "audit", () => {}, { task: async () => String(++calls) });
	assert.equal(await run(), "1");
	assert.equal(await run(), "1");
	assert.equal(calls, 1);
	writeFileSync(join(dir, "omega.json"), '{"value":true}');
	await assert.rejects(run, /Corrupt/);
});
test("Omega agent accepts a text fixture and restores after saver interruption", async (t) => {
	const dir = temp(t);
	let calls = 0;
	const work = { prompt: "audit cursor", model: async () => String(++calls) };
	await assert.rejects(
		workflow(
			dir,
			"Scout",
			() => {
				throw Error("stop");
			},
			work,
		),
	);
	const trail: string[] = [];
	assert.equal(
		await workflow(dir, "Scout", (msg) => trail.push(msg), work),
		"1",
	);
	assert.ok(trail.some((msg) => msg.includes("resume")));
	assert.equal(calls, 1);
});
test("failed model dispatch cannot be repeated or exceed cap", async (t) => {
	const dir = temp(t);
	let calls = 0;
	const ask = budgeted(dir, 1, async () => {
		calls++;
		throw Error("unavailable");
	});
	await assert.rejects(ask("one"), /unavailable/);
	await assert.rejects(ask("one"), /Unknown/);
	await assert.rejects(ask("two"), /budget/);
	assert.equal(calls, 1);
});
test("quota refusal is persisted and not redispatched on restart", async (t) => {
	const dir = temp(t);
	let calls = 0;
	const limited = async () => {
		calls++;
		throw Error("Model quota reached; dispatch held");
	};
	await assert.rejects(budgeted(dir, 3, limited)("quota"), /quota/);
	const hold = load<{ reason: string }>(
		join(dir, "requests", `${digest("quota")}.held`),
	);
	assert.equal(hold.reason, "rate limited");
	await assert.rejects(budgeted(dir, 3, limited)("quota"), /Unknown/);
	assert.equal(calls, 1);
});
test("exclusive lease and durable exhaustion", async (t) => {
	const dir = temp(t);
	const release = lock(dir);
	try {
		assert.throws(() => lock(dir), /owns/);
	} finally {
		release();
	}
	let calls = 0;
	const run = () =>
		bounded(join(dir, "attempts"), async () => {
			calls++;
			throw Error("offline");
		});
	await assert.rejects(run, /offline/);
	await assert.rejects(run, /exhausted/);
	assert.equal(calls, 2);
});
