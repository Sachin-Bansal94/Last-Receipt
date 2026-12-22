import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { experiment, type Plan } from "./engine.js";
import { buildId, caseDir, type State, shift } from "./shift.js";
import { gate } from "./sonar.js";
import { load, save } from "./store.js";

async function main() {
	const [command, id, index] = process.argv.slice(2);
	if (
		!id ||
		!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,47}$/.test(id) ||
		/^(con|prn|aux|nul|com\d|lpt\d|sonar)$/i.test(id)
	)
		throw Error("Expected command and safe run ID");
	const root = join(".runs", id);
	const state = () => load<State>(join(root, "state.json"));
	if (command === "status") {
		const s = state();
		console.log({
			status: s.status,
			completed: s.completed,
			updated: s.updated,
			gate: s.gate,
			latest: s.events[0],
		});
		return;
	}
	if (command === "replay") {
		if (
			!/^\d+$/.test(index) ||
			!Number.isSafeInteger(Number(index)) ||
			Number(index) >= state().completed ||
			state().build !== buildId()
		)
			throw Error("Not a committed case in this build");
		const { plan } = load<{ plan: Plan }>(
			join(caseDir(root, Number(index)), "result.json"),
		);
		const dir = mkdtempSync(join(root, "replay-"));
		const result = await experiment(plan, dir);
		save(join(dir, "result.json"), result);
		console.log(dir, result);
		return;
	}
	if (command === "overnight") {
		if (index !== "--confirmed")
			throw Error("Requires explicit operator confirmation");
		const preId = process.env.LAST_RECEIPT_PREFLIGHT ?? "preflight";
		if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,47}$/.test(preId))
			throw Error("Invalid preflight ID");
		const pre = load<State>(join(".runs", preId, "state.json"));
		const clean =
			execFileSync("git", ["status", "--porcelain"], {
				encoding: "utf8",
			}).trim() === "";
		const revision = execFileSync("git", ["rev-parse", "HEAD"], {
			encoding: "utf8",
		}).trim();
		if (
			!clean ||
			pre.revision !== revision ||
			pre.build !== buildId() ||
			pre.mode !== "preflight" ||
			!pre.reviewed ||
			pre.passed !== 4 ||
			!gate(revision).startsWith("PASS") ||
			Number(process.env.LAST_RECEIPT_CALLS ?? 3) < 3
		)
			throw Error("Preflight, clean revision, budget or gate missing");
	}
	if (!["preflight", "overnight", "drill", "resume"].includes(command))
		throw Error("Use preflight, drill, overnight, resume, replay or status");
	if (command !== "resume" && existsSync(root))
		throw Error("Run ID already exists");
	if (
		command === "resume" &&
		state().mode === "overnight" &&
		index !== "--confirmed"
	)
		throw Error("Confirm overnight resume");
	let stop = false;
	process.on("SIGINT", () => {
		stop = true;
	});
	process.on("SIGTERM", () => {
		stop = true;
	});
	await shift(root, id, command, () => stop);
	console.log(
		JSON.parse(readFileSync(join(root, "state.json"), "utf8")).value.status,
		join(root, "report.html"),
	);
}
main().catch((error) => {
	console.error(
		error instanceof Error ? error.message.split("\n")[0] : "Run failed",
	);
	process.exitCode = 1;
});
