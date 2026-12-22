import type { State } from "./shift.js";
export type Evidence = Pick<
	State,
	| "revision"
	| "build"
	| "mode"
	| "reviewed"
	| "passed"
	| "completed"
	| "anomalies"
	| "inconclusive"
	| "expected"
	| "observed"
	| "missing"
	| "duplicates"
	| "gate"
>;
export function requireReady(
	pre: Evidence,
	revision: string,
	build: string,
	gate: string,
	calls: number,
) {
	if (
		!/^[a-f0-9]{40}$/.test(revision) ||
		pre.revision !== revision ||
		pre.build !== build
	)
		throw Error("Preflight revision or build mismatch");
	if (
		pre.mode !== "preflight" ||
		!pre.reviewed ||
		pre.passed !== 4 ||
		pre.completed !== 4 ||
		pre.anomalies !== 0 ||
		pre.inconclusive !== 0
	)
		throw Error("Incomplete preflight");
	if (
		!pre.expected ||
		pre.expected !== pre.observed ||
		pre.missing !== 0 ||
		pre.duplicates !== 0
	)
		throw Error("Unbalanced preflight");
	if (gate !== "PASS (Sonar snapshot)" || pre.gate !== gate)
		throw Error("Missing matching gate");
	if (!Number.isInteger(calls) || calls < 3 || calls > 16)
		throw Error("Invalid model budget");
}
