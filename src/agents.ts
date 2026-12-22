import { join } from "node:path";
import { boundaries, description, experiment, type Plan } from "./engine.js";
import { type Model, type Observe, workflow } from "./omega.js";
import type { Snapshot } from "./report.js";
import { publish, save } from "./store.js";

type ReviewContext = Pick<Snapshot, "gate" | "agents" | "passed" | "anomalies">;

export function select(order: readonly string[], index: number): Plan {
	const seed = 1009 + index;
	const size = 4 + ((Math.floor(index / order.length) * 13) % 29);
	const boundary = order[index % order.length];
	const position =
		boundary === "before-summary-rename" ? size - 1 : (seed * 17) % size;
	return { seed, size, boundary, position };
}
function sentence(value: unknown) {
	if (typeof value !== "string" || value.length > 500 || !value.trim())
		throw Error("Invalid agent explanation");
	return value;
}
export function crew(
	root: string,
	s: ReviewContext,
	model: Model,
	observe: Observe,
) {
	async function ask(role: string, prompt: string) {
		observe(`Omega ${role} → Tirion; gate ${s.gate}`);
		const text = await workflow(join(root, role), role, observe, {
			prompt,
			model,
		});
		observe(`Tirion → Omega ${role}; response saved`);
		return JSON.parse(text);
	}
	async function scout() {
		const answer = await ask(
			"Scout",
			`Rank crash boundaries for ${description} The job publishes receipts, effects and cursor then atomically replaces a summary. Sonar: ${s.gate}. Return {"order":array of every exact boundary once,"invariant":"short explanation of state and side effect at risk"}. Boundaries: ${JSON.stringify(boundaries)}`,
		);
		if (
			!Array.isArray(answer.order) ||
			answer.order.length !== boundaries.length ||
			!boundaries.every((x) => answer.order.includes(x))
		)
			throw Error("Invalid plan");
		s.agents.push(
			`Scout: ${sentence(answer.invariant)} Priority: ${answer.order.join(", ")}`,
		);
		return answer.order as string[];
	}
	async function review(index: number, plan: Plan, issues: string[]) {
		const evidence = JSON.stringify({
			index,
			plan,
			issues,
			gate: s.gate,
			passed: s.passed,
			anomalies: s.anomalies,
		});
		const exam = await ask(
			"Examiner",
			`Review ${description}. Evidence: ${evidence}. Explain the actual observation and name one regression check without inventing failures. Return {"finding":"short text"}.`,
		);
		const finding = sentence(exam.finding);
		s.agents.push(`Examiner #${index}: ${finding}`);
		const repair = await ask(
			"Repair",
			`Write a declarative recovery regression test for ${description}. Evidence: ${evidence}. Review: ${finding}. Return {"title":"short test name","plan":copy the exact plan object,"assertion":"exactly-once"}. No executable code.`,
		);
		const title = sentence(repair.title);
		if (
			repair.assertion !== "exactly-once" ||
			!repair.plan ||
			Object.entries(plan).some(([k, v]) => repair.plan[k] !== v)
		)
			throw Error("Rejected regression");
		const proposal = { title, plan, assertion: repair.assertion };
		const lines = JSON.stringify(proposal, null, 2).split("\n");
		publish(
			join(root, "regression.diff"),
			[
				"diff --git a/regression.json b/regression.json",
				"new file mode 100644",
				"--- /dev/null",
				"+++ b/regression.json",
				`@@ -0,0 +1,${lines.length} @@`,
				...lines.map((l) => `+${l}`),
				"",
			].join("\n"),
		);
		const result = await experiment(proposal.plan, join(root, "regression"));
		save(join(root, "regression-result.json"), result);
		const verdict = result.issues.length
			? "REJECTED"
			: "PASS on fresh replay; pending human approval";
		s.agents.push(
			`Repair: ${title}. regression.diff — ${verdict}. No source change merged.`,
		);
		observe(`Regression #${index}: ${verdict}`);
	}
	return { scout, review };
}
