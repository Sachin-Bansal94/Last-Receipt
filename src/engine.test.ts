import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { audit, boundaries, experiment } from "./engine.js";

function work(t: { after: (fn: () => void) => void }) {
	const dir = mkdtempSync(join(tmpdir(), "concordance-"));
	t.after(() => rmSync(dir, { recursive: true, force: true, maxRetries: 3 }));
	return dir;
}

const base = { seed: 92, size: 4, boundary: "after-receipt", position: 1 };
for (const [i, boundary] of boundaries.entries()) {
	test(`kill and resume ${boundary}`, async (t) => {
		const dir = work(t);
		const plan = { ...base, boundary, position: i };
		const result = await experiment(plan, dir);
		assert.deepEqual(result.issues, []);
		assert.equal(result.observed, plan.size);
		assert.ok(
			result.events.some((event) =>
				event.action.includes(`checkpoint ${boundary}`),
			),
		);
		assert.equal(
			result.events.filter((event) => event.action.includes("exit code="))
				.length,
			3,
		);
		assert.deepEqual(await experiment(plan, dir), result);
		const clean = readFileSync(join(dir, "control.json"), "utf8");
		rmSync(join(dir, "restart.json"));
		const resumed = await experiment(plan, dir);
		assert.deepEqual(resumed.issues, []);
		assert.equal(readFileSync(join(dir, "control.json"), "utf8"), clean);
		await assert.rejects(
			experiment({ ...plan, seed: 12 }, dir),
			/manifest mismatch/,
		);
		writeFileSync(join(dir, "control.json"), "{}");
		await assert.rejects(experiment(plan, dir), /Corrupt control/);
	});
}

test("oracle checks individual receipts, effects and transaction state", async (t) => {
	const dir = work(t);
	await experiment(base, dir);
	const { entries } = JSON.parse(
		readFileSync(join(dir, "manifest.json"), "utf8"),
	);
	const { files } = JSON.parse(
		readFileSync(join(dir, "control.json"), "utf8"),
	).data;
	const first = files[`receipt-${entries[0].id}`];
	files[`receipt-${entries[1].id}`] = first;
	files[`receipt-${entries[2].id}`] = JSON.stringify({
		...JSON.parse(files[`receipt-${entries[2].id}`]),
		word: "!",
	});
	files["receipt-999999"] = '{"id":999999}';
	files.effects += files.effects;
	files["summary.next"] = files.summary;
	files.summary = "{}";
	files.cursor = "0";
	delete files.complete;
	const result = audit(entries, files);
	assert.equal(result.missing, 1);
	assert.equal(result.duplicates, 1);
	for (const reason of [
		"incorrect",
		"unexpected",
		"repeated",
		"partial",
		"inconsistent",
		"cursor",
		"completion",
	]) {
		assert.ok(
			result.issues.some((issue) => issue.includes(reason)),
			reason,
		);
	}
	assert.throws(
		() => audit([entries[0], entries[0]], files),
		/Duplicate source/,
	);
});

test("restarting a completed publisher does not repeat effects", async (t) => {
	const cwd = work(t);
	writeFileSync(join(cwd, "cursor"), "0");
	const entries = [
		{ id: 1, token: "Café" },
		{ id: 6, token: "café" },
	];
	for (let iteration = 0; iteration < 3; iteration++) {
		const child = fork(new URL("./target.js", import.meta.url), [], {
			cwd,
			env: {},
			silent: true,
			execArgv: [],
			timeout: 5000,
		});
		const closed = once(child, "close");
		child.send({ entries });
		assert.equal((await closed)[0], 0);
		assert.equal(readFileSync(join(cwd, "effects"), "utf8"), "1\n6\n");
		assert.equal(readFileSync(join(cwd, "summary"), "utf8"), '{"café":2}');
	}
});

test("publisher fails nonzero on malformed persisted state", async (t) => {
	const cwd = work(t);
	writeFileSync(join(cwd, "cursor"), "not-json");
	const child = fork(new URL("./target.js", import.meta.url), [], {
		cwd,
		env: {},
		silent: true,
		execArgv: [],
		timeout: 5000,
	});
	const closed = once(child, "close");
	child.send({ entries: [] });
	const [code] = await closed;
	assert.equal(code, 1);
});

test("invalid boundaries and out of range positions fail before execution", async (t) => {
	const dir = work(t);
	await assert.rejects(
		experiment({ ...base, boundary: "../" }, dir),
		/Invalid/,
	);
	await assert.rejects(
		experiment({ ...base, position: base.size }, dir),
		/Invalid/,
	);
});
