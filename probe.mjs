import assert from "node:assert/strict";
import { execFileSync, fork } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
	AgentWorkflowRunner,
	OmegaRuntime,
	ProviderRegistry,
} from "@future-agi/omega-core";
import { tirionPath } from "./dist/host.js";

const [mode, dir] = process.argv.slice(2);
if (!mode || mode === "live") {
	mkdirSync(".runs", { recursive: true });
	const root = mkdtempSync(".runs/probe-");
	const launch = (stage) =>
		fork(fileURLToPath(import.meta.url), [stage, root, mode ?? "fixture"], {
			timeout: 90000,
		});
	const first = launch("start");
	const [msg] = await once(first, "message");
	assert.equal(msg, "saved");
	const closed = once(first, "exit");
	assert.ok(first.kill("SIGKILL"));
	console.log("interrupted", first.pid, await closed);
	const next = launch("resume");
	assert.equal((await once(next, "exit"))[0], 0);
	console.log("restored", next.pid, root);
} else {
	const live = process.argv[4] === "live";
	const providers = new ProviderRegistry().register({
		id: "worker",
		supports: ["text"],
		async generate(req) {
			if (mode === "resume") throw Error("completed model step repeated");
			const task = req.messages.at(-1).content;
			assert.match(task, /cursor/);
			const content = live
				? execFileSync(
						tirionPath,
						[
							"--deny-tool",
							"*",
							"--max-model-requests",
							"1",
							"--timeout",
							"60",
							"--prompt",
							task,
						],
						{
							encoding: "utf8",
							timeout: 70000,
							stdio: ["ignore", "pipe", "inherit"],
						},
					).trim()
				: "offline fixture";
			assert.ok(content);
			console.log("scout", content);
			return { content };
		},
	});
	const graph = {
		id: "probe",
		name: "Recovery",
		nodes: [
			{ id: "scout", kind: "agent", config: { agentId: "scout" } },
			{ id: "finish", kind: "output", config: {} },
		],
		edges: [{ id: "handoff", source: "scout", target: "finish" }],
	};
	const input = {
		input:
			"No tools. For a crash after saving a receipt before advancing the cursor, give one short recovery invariant.",
	};
	const path = dir + "/checkpoint.json";
	const runner = new AgentWorkflowRunner({
		runtime: new OmegaRuntime({ providers }),
		agents: [
			{
				id: "scout",
				name: "Scout",
				model: "worker",
				instructions: "Audit crash recovery.",
				tools: [],
			},
		],
		async onCheckpoint(cp) {
			console.log(cp.phase, cp.superstep);
			if (mode === "start" && cp.phase === "after_superstep") {
				writeFileSync(path, JSON.stringify(cp), { flush: true });
				process.send("saved");
				await new Promise((resolve) => setTimeout(resolve, 15000));
			}
		},
	});
	const result =
		mode === "start"
			? await runner.run(graph, input)
			: await runner.resume(graph, input, {
					checkpoint: JSON.parse(readFileSync(path, "utf8")),
				});
	console.log(result.status, result.output);
	assert.equal(result.status, "succeeded");
	assert.equal(mode, "resume");
}
