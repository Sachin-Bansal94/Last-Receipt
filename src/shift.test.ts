import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { existsSync, readFileSync, rmSync } from "node:fs";
import test from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import type { State } from "./shift.js";
import { load } from "./store.js";

test("kill controller during second job, restore and replay without reissuing case zero", {
	timeout: 240000,
}, async (t) => {
	const id = `test-${randomUUID()}`;
	const root = `.runs/${id}`;
	t.after(() => rmSync(root, { recursive: true, force: true, maxRetries: 3 }));
	const launch = (mode: string, ...params: string[]) =>
		fork(new URL("./cli.js", import.meta.url), [mode, id, ...params], {
			execArgv: [],
			timeout: 150000,
			stdio: ["ignore", "inherit", "inherit", "ipc"],
		});
	const child = launch("drill");
	const closed = once(child, "close");
	const phase = `${root}/cases/1/job/control.json`;
	const deadline = Date.now() + 30000;
	while (!existsSync(phase) && child.exitCode === null && Date.now() < deadline)
		await delay(10);
	assert.ok(child.kill("SIGKILL"));
	await closed;
	assert.ok(existsSync(phase));
	const first = `${root}/cases/0/result.json`;
	const original = readFileSync(first, "utf8");
	const control = readFileSync(phase, "utf8");
	const resume = launch("resume");
	assert.equal((await once(resume, "close"))[0], 0);
	const s = load<State>(`${root}/state.json`);
	assert.equal(s.completed, 20);
	assert.equal(s.passed, 20);
	assert.equal(s.resumes, 1);
	assert.equal(s.expected, s.observed);
	assert.equal(s.missing + s.duplicates, 0);
	assert.equal(readFileSync(first, "utf8"), original);
	assert.equal(readFileSync(phase, "utf8"), control);
	assert.equal((await once(launch("resume"), "close"))[0], 0);
	assert.deepEqual(load(`${root}/state.json`), s);
	assert.equal((await once(launch("replay", "0"), "close"))[0], 0);
	console.log(
		`Controller ${child.pid} → ${resume.pid}; ${s.completed} cases; ${s.expected} receipts; unchanged control and first result`,
	);
});
