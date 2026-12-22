import assert from "node:assert/strict";
import { type ChildProcess, execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, rmSync } from "node:fs";
import test from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { select } from "./agents.js";
import { boundaries } from "./engine.js";
import { overnight, type State } from "./shift.js";
import { load } from "./store.js";
import { supervise } from "./supervisor.js";

test("supervisor automatically restores an interrupted controller once", {
	timeout: 180000,
}, async (t) => {
	const id = `super-${randomUUID()}`;
	const root = `.runs/${id}`;
	const children: ChildProcess[] = [];
	t.after(() => {
		for (const child of children)
			if (child.exitCode === null && !child.killed) child.kill();
		rmSync(root, { recursive: true, force: true, maxRetries: 3 });
	});
	const task = supervise("drill", id, undefined, (child) =>
		children.push(child),
	);
	const phase = `${root}/cases/1/job/control.json`;
	const first = `${root}/cases/0/result.json`;
	const until = Date.now() + 60000;
	while (!existsSync(phase) && Date.now() < until) await delay(15);
	const original = readFileSync(first, "utf8");
	const control = readFileSync(phase, "utf8");
	assert.ok(children[0].kill("SIGKILL"));
	await task;
	const s = load<State>(`${root}/state.json`);
	assert.equal(children.length, 2);
	assert.equal(s.resumes, 1);
	assert.equal(s.passed, 20);
	assert.equal(s.expected, s.observed);
	assert.equal(readFileSync(first, "utf8"), original);
	assert.equal(readFileSync(phase, "utf8"), control);
	const log = readFileSync(`${root}/events.jsonl`, "utf8");
	assert.equal(log.match(/Committed case 0:/g)?.length, 1);
	assert.match(log, /Supervisor lost controller/);
	console.log(
		"Auto recovery",
		children.map((c) => c.pid),
		s.completed,
		s.observed,
	);
});

test("supervisor rejects invalid operations and stops an active drill without restarting it", async (t) => {
	const id = `pause-${randomUUID()}`;
	const root = `.runs/${id}`;
	t.after(() => rmSync(root, { recursive: true, force: true, maxRetries: 3 }));
	await assert.rejects(supervise("invalid", id, undefined), /Invalid/);
	await assert.rejects(supervise("drill", "../bad", undefined), /Invalid/);
	let starts = 0;
	const run = supervise("drill", id, undefined, () => {
		starts++;
	});
	const until = Date.now() + 60000;
	while (!existsSync(`${root}/cases/0/job/control.json`) && Date.now() < until)
		await delay(15);
	process.emit("SIGINT", "SIGINT");
	await run;
	assert.equal(starts, 1);
	const state = load<State>(`${root}/state.json`);
	assert.equal(state.status, "Paused");
	assert.equal(state.live, false);
	assert.ok((state.peakRssBytes ?? 0) > 0);
	const status = execFileSync(
		process.execPath,
		[fileURLToPath(new URL("./cli.js", import.meta.url)), "status", id],
		{ encoding: "utf8", timeout: 60000 },
	);
	assert.match(status, /Paused/);
	assert.match(status, /peakRssBytes/);
	await assert.rejects(supervise("drill", id, undefined), /No resumable/);
});

test("seven hours of configured work has distinct seeds and reachable checkpoints", () => {
	assert.equal(overnight, 25200000);
	const sizes = new Set<number>();
	const pairs = new Set<string>();
	for (let i = 0; i < 100000; i++) {
		const p = select(boundaries, i);
		assert.equal(p.seed, 1009 + i);
		assert.ok(p.position >= 0 && p.position < p.size);
		sizes.add(p.size);
		pairs.add(`${p.size}:${p.boundary}`);
	}
	assert.equal(sizes.size, 29);
	assert.equal(pairs.size, 116);
});
