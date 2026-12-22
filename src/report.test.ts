import assert from "node:assert/strict";
import test from "node:test";
import { render, type Snapshot } from "./report.js";

const run: Snapshot = {
	id: "night-01",
	revision: "abc123",
	started: "2026-12-22T23:30:00Z",
	updated: "2026-12-23T01:00:02Z",
	status: "running",
	gate: "unverified",
	live: true,
	targetMs: 7 * 3600000,
	completed: 100,
	passed: 97,
	anomalies: 2,
	inconclusive: 1,
	expected: 505,
	observed: 505,
	missing: 1,
	duplicates: 1,
	checkpoints: 12,
	resumes: 3,
	boundaries: { publish: 21 },
	cases: [{ index: 99, boundary: "publish", issues: ["missing receipt"] }],
	agents: ["Regression confirmed"],
	risks: ["Review before release"],
	events: [{ at: "00:00Z", action: "Resumed" }],
};

test("only the live dashboard refreshes", () => {
	const live = render(run);
	assert.match(live.dashboard, /http-equiv="refresh"/);
	assert.doesNotMatch(live.html, /http-equiv="refresh"/);
	assert.doesNotMatch(
		render({ ...run, live: false }).dashboard,
		/http-equiv="refresh"/,
	);
	assert.deepEqual(render(run), live);
});

test("handover uses full counts rather than sample lengths and retains evidence", () => {
	const result = render(run);
	for (const text of Object.values(result)) {
		for (const token of [
			"01:30:02 / 07:00:00",
			"unverified",
			"abc123",
			"Regression confirmed",
			"Review before release",
			"Resumed",
			"missing receipt",
			"events.jsonl",
			"cases/99/result.json",
			"node dist/cli.js replay night-01 99",
		])
			assert.ok(text.includes(token), token);
	}
	assert.match(result.markdown, /Completed: 100/);
	assert.match(
		result.html,
		/505 of 505 receipts observed · 1 missing · 1 duplicates. Hold for investigation/,
	);
	assert.match(result.markdown, /Missing: 1\n- Duplicates: 1/);
	assert.match(result.dashboard, /Passed<\/dt><dd[^>]*>97</);
});

test("hostile text cannot inject markup, links or replay commands", () => {
	const text = "<img src=x> & \"'\n[click](javascript:x)`";
	const result = render({
		...run,
		id: text,
		gate: text,
		agents: [text],
		boundaries: { [text]: 3 },
		events: [{ at: text, action: text }],
		cases: [{ index: 1, boundary: text, issues: [text] }],
	});
	for (const output of Object.values(result)) {
		assert.doesNotMatch(output, /<img|node dist/);
		assert.match(output, /&lt;img/);
	}
	assert.doesNotMatch(result.markdown, /\[click\]|x\)`/);
	assert.throws(
		() => render({ ...run, cases: [{ index: NaN, boundary: "", issues: [] }] }),
		/Invalid case/,
	);
});

test("empty samples and uninitialized timing do not imply success", () => {
	const result = render({
		...run,
		cases: [],
		events: [],
		updated: "",
		targetMs: 0,
	});
	for (const output of Object.values(result)) {
		assert.match(output, /None recorded/);
		assert.match(output, /Unavailable/);
		assert.doesNotMatch(output, /NaN|Infinity/);
	}
});
