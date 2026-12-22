import assert from "node:assert/strict";
import test from "node:test";
import { type Evidence, requireReady } from "./readiness.js";

const good: Evidence = {
	revision: "a".repeat(40),
	build: "fixture",
	mode: "preflight",
	reviewed: true,
	passed: 4,
	completed: 4,
	anomalies: 0,
	inconclusive: 0,
	expected: 16,
	observed: 16,
	missing: 0,
	duplicates: 0,
	gate: "PASS (Sonar snapshot)",
};
test("readiness validates the exact evidence without starting a shift", () => {
	const verify = (override: Partial<Evidence>, budget = 3) =>
		requireReady(
			{ ...good, ...override },
			good.revision,
			good.build,
			good.gate,
			budget,
		);
	verify({});
	verify({}, 16);
	for (const override of [
		{ revision: "stale" },
		{ build: "other" },
		{ mode: "drill" },
		{ reviewed: false },
		{ passed: 3 },
		{ completed: 5 },
		{ anomalies: 1 },
		{ inconclusive: 1 },
		{ expected: 0 },
		{ observed: 15 },
		{ missing: 1 },
		{ duplicates: 1 },
		{ gate: "PENDING" },
	])
		assert.throws(() => verify(override));
	for (const budget of [0, 2, 3.5, 17, NaN])
		assert.throws(() => verify({}, budget));
	assert.throws(() => requireReady(good, "dirty", good.build, good.gate, 3));
	assert.throws(() =>
		requireReady(good, good.revision, good.build, "FAILED", 3),
	);
});
