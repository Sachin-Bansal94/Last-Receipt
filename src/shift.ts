import { existsSync, mkdirSync, readFileSync, statfsSync } from "node:fs";
import { join } from "node:path";
import { crew, select } from "./agents.js";
import { boundaries, experiment, type Plan, type Result } from "./engine.js";
import { revision as currentRevision } from "./host.js";
import { budgeted, tirion, workflow } from "./omega.js";
import { render, type Snapshot } from "./report.js";
import { gate } from "./sonar.js";
import {
	bounded,
	digest,
	load,
	lock,
	now,
	publish,
	record,
	save,
} from "./store.js";

export const overnight = 7 * 3600_000;
export type State = Snapshot & {
	order: string[];
	limit: number;
	budget: number;
	build: string;
	reviewIndex: number;
	reviewed: boolean;
	mode: string;
	activeMs: number;
	controller?: number;
	peakRssBytes?: number;
};
export function buildId() {
	return digest(
		[
			"engine",
			"target",
			"agents",
			"omega",
			"shift",
			"store",
			"cli",
			"supervisor",
			"readiness",
			"host",
			"sonar",
			"report",
		]
			.map((name) =>
				readFileSync(new URL(`./${name}.js`, import.meta.url), "utf8"),
			)
			.concat(
				["docs/ARCHITECTURE.md", "package-lock.json"].map((path) =>
					readFileSync(path, "utf8"),
				),
			)
			.join("\0"),
	);
}
function create(id: string, mode: string): State {
	const revision = currentRevision();
	const budget = Number(process.env.LAST_RECEIPT_CALLS ?? 3);
	if (!Number.isInteger(budget) || budget < 0 || budget > 16)
		throw Error("Invalid call budget");
	const started = now();
	return {
		id,
		revision,
		started,
		updated: started,
		status: "Running",
		gate: gate(revision),
		live: true,
		targetMs: mode === "overnight" ? overnight : 60000,
		completed: 0,
		passed: 0,
		inconclusive: 0,
		expected: 0,
		observed: 0,
		missing: 0,
		duplicates: 0,
		anomalies: 0,
		checkpoints: 0,
		resumes: 0,
		events: [],
		agents: [],
		risks: [
			"Controlled interruptions only. Review evidence and approve changes manually.",
		],
		cases: [],
		boundaries: {},
		order: [],
		limit: mode === "overnight" ? 100000 : mode === "drill" ? 20 : 4,
		budget,
		build: buildId(),
		reviewIndex: 0,
		reviewed: false,
		mode,
		activeMs: 0,
	};
}
function report(root: string, s: State) {
	const view = render(s);
	publish(join(root, "report.md"), view.markdown);
	publish(join(root, "report.html"), view.html);
	publish(join(root, "index.html"), view.dashboard);
}
export function caseDir(root: string, index: number) {
	return join(root, "cases", String(index));
}
function add(s: State, index: number, plan: Plan, r: Result) {
	s.completed++;
	for (const key of ["expected", "observed", "missing", "duplicates"] as const)
		s[key] += r[key];
	if (r.issues.length) {
		if (!s.anomalies) s.reviewIndex = index;
		s.anomalies++;
		if (s.risks.length < 12)
			s.risks.push(`Case ${index}: ${r.issues.join("; ")}`);
	} else s.passed++;
	s.boundaries[plan.boundary] = (s.boundaries[plan.boundary] ?? 0) + 1;
	s.cases = [
		{ index, boundary: plan.boundary, issues: r.issues },
		...s.cases.slice(0, 7),
	];
}
async function runCase(
	root: string,
	s: State,
	observe: (text: string) => void,
) {
	const index = s.completed;
	const dir = caseDir(root, index);
	mkdirSync(dir, { recursive: true });
	const plan = select(s.order, index);
	const resultFile = join(dir, "result.json");
	observe(
		`Case ${index} • ${plan.boundary} • seed ${plan.seed} • ${plan.size} records`,
	);
	const value = await workflow(join(dir, "workflow"), "audit", observe, {
		task: async () => {
			if (existsSync(resultFile))
				return digest(JSON.stringify(load(resultFile)));
			const result = await bounded(join(dir, "attempts.json"), () =>
				experiment(plan, join(dir, "job")),
			);
			save(resultFile, { plan, result });
			return digest(JSON.stringify({ plan, result }));
		},
	});
	const receipt = load<{ plan: Plan; result: Result }>(resultFile);
	if (
		digest(JSON.stringify(receipt)) !== value ||
		JSON.stringify(plan) !== JSON.stringify(receipt.plan)
	)
		throw Error("Case identity mismatch");
	for (const event of receipt.result.events)
		observe(`Target ${index} ${event.at} ${event.action}`);
	add(s, index, plan, receipt.result);
	observe(
		`Committed case ${index}: ${receipt.result.issues.length} discrepancies`,
	);
}
export async function shift(
	root: string,
	id: string,
	mode: string,
	stopping: () => boolean,
) {
	const release = lock(root);
	try {
		await executeShift(root, id, mode, stopping);
	} finally {
		release();
	}
}
async function executeShift(
	root: string,
	id: string,
	mode: string,
	stopping: () => boolean,
) {
	const statePath = join(root, "state.json");
	if ((mode === "resume") !== existsSync(statePath))
		throw Error("Use resume for an existing run; a new run needs a fresh ID");
	const s = mode === "resume" ? load<State>(statePath) : create(id, mode);
	if (s.build !== buildId() || s.id !== id)
		throw Error("Build or run mismatch; restore original inputs");
	if (s.reviewed) {
		report(root, s);
		return;
	}
	if (mode === "resume" && s.completed) {
		const last = caseDir(root, s.completed - 1);
		const receipt = load(join(last, "result.json"));
		if (
			digest(JSON.stringify(receipt)) !==
			load(join(last, "workflow", "output.json"))
		)
			throw Error("Previous case changed");
	}
	let tick = performance.now();
	const observe = (action: string) => {
		const item = record(root, action);
		s.events = [item, ...s.events.slice(0, 15)];
		if (action.startsWith("Omega checkpoint")) s.checkpoints++;
	};
	const commit = () => {
		s.updated = now();
		s.peakRssBytes = Math.max(s.peakRssBytes ?? 0, process.memoryUsage.rss());
		const current = performance.now();
		s.activeMs += current - tick;
		tick = current;
		save(statePath, s);
		report(root, s);
	};
	if (mode === "resume") {
		s.resumes++;
		s.risks.push(
			"Controller restarted. Wall time includes downtime; check log continuity.",
		);
	}
	s.controller = process.pid;
	s.status = "Running";
	s.live = true;
	observe(`Controller ${mode} PID ${process.pid} • ${s.mode} • ${s.revision}`);
	commit();
	const team = crew(root, s, budgeted(root, s.budget, tirion), observe);
	try {
		if (!s.order.length) {
			if (s.mode === "drill") {
				s.order = [...boundaries];
				s.agents.push("Offline drill: deterministic plan, no model requests.");
			} else s.order = await team.scout();
			commit();
		}
		while (
			s.completed < s.limit &&
			(s.mode !== "overnight" || s.activeMs < overnight)
		) {
			if (stopping()) {
				s.status = "Paused";
				s.live = false;
				observe("Graceful stop");
				commit();
				return;
			}
			const disk = statfsSync(root);
			if (disk.bavail * disk.bsize < 512 * 1024 * 1024)
				throw Error("Disk reserve reached");
			await runCase(root, s, observe);
			commit();
		}
		if (s.mode === "overnight" && s.activeMs < overnight)
			throw Error("Case cap reached early");
		if (s.mode !== "drill") {
			const { plan, result } = load<{ plan: Plan; result: Result }>(
				join(caseDir(root, s.reviewIndex), "result.json"),
			);
			await team.review(s.reviewIndex, plan, result.issues);
		}
		s.reviewed = true;
		s.live = false;
		s.status = s.anomalies
			? "HOLD — discrepancies"
			: `Reconciled in tested scope · ${s.mode}`;
		s.risks.push(
			`Controller active seconds: ${Math.floor(s.activeMs / 1000)} before review. Gate is separate from data correctness.`,
		);
		observe(s.status);
		commit();
	} catch (err) {
		s.status = "HOLD — incomplete";
		s.live = false;
		const reason =
			err instanceof Error &&
			/^(Omega |Disk reserve|Case cap|Case identity|Invalid plan|Rejected regression)/.test(
				err.message,
			)
				? err.message.split("\n")[0].slice(0, 120)
				: "Review incomplete work and private receipts";
		s.risks.push(
			`Incomplete: ${reason}. No retry of uncertain model dispatches.`,
		);
		observe(`Stopped: ${reason}`);
		commit();
		throw err;
	}
}
