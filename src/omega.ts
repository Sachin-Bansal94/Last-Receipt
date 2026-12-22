import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import {
	type AgentWorkflow,
	type AgentWorkflowCheckpoint,
	AgentWorkflowRunner,
	OmegaRuntime,
	ProviderRegistry,
	ToolRegistry,
} from "@future-agi/omega-core";
import { digest, load, save } from "./store.js";

export async function tirion(prompt: string) {
	const { stdout } = await promisify(execFile)(
		process.platform === "win32" ? "tirion.exe" : "tirion",
		[
			"--deny-tool",
			"*",
			"--timeout",
			"90",
			"--max-model-requests",
			"1",
			"--prompt",
			`Last Receipt. No tools. Respond only with compact JSON, no fences. ${prompt}`,
		],
		{ timeout: 100000, maxBuffer: 65536, windowsHide: true },
	).catch((error: unknown) => {
		const limited =
			error instanceof Error && /429|rate limit|quota/i.test(error.message);
		throw Error(
			limited
				? "Model quota reached; dispatch held"
				: "Model unavailable; dispatch held",
		);
	});
	if (!stdout.trim() || stdout.length > 4096)
		throw Error("Invalid model response");
	return stdout.trim();
}
export type Observe = (message: string) => void;
export type Model = (prompt: string) => Promise<string>;
export function budgeted(root: string, max: number, model: Model): Model {
	const dir = join(root, "requests");
	mkdirSync(dir, { recursive: true });
	return async (prompt) => {
		const id = digest(prompt);
		const answer = join(dir, id + ".answer");
		if (existsSync(answer)) return load<string>(answer);
		const intent = join(dir, id + ".intent");
		if (existsSync(intent))
			throw Error("Unknown model outcome; manual review required");
		if (readdirSync(dir).filter((f) => f.endsWith(".intent")).length >= max)
			throw Error("Model budget exhausted");
		save(intent, { id, at: new Date().toISOString() });
		let value: string;
		try {
			value = await model(prompt);
		} catch (error) {
			save(join(dir, id + ".held"), {
				at: new Date().toISOString(),
				reason:
					error instanceof Error && error.message.startsWith("Model quota")
						? "rate limited"
						: "unavailable",
			});
			throw error;
		}
		save(answer, value);
		return value;
	};
}
export async function workflow(
	dir: string,
	role: string,
	observe: Observe,
	work: { prompt: string; model: Model } | { task: () => Promise<string> },
) {
	mkdirSync(dir, { recursive: true });
	const file = join(dir, "omega.json");
	const receipt = join(dir, "output.json");
	const cp = existsSync(file) ? load<AgentWorkflowCheckpoint>(file) : undefined;
	if (cp?.phase === "finished") return load<string>(receipt);
	const providers = new ProviderRegistry();
	const tools = new ToolRegistry({ validateInput: true });
	async function once(fn: () => Promise<string>) {
		if (existsSync(receipt)) return load<string>(receipt);
		const result = await fn();
		save(receipt, result);
		return result;
	}
	const agent = "prompt" in work;
	if (agent) {
		providers.register({
			id: "tirion-worker",
			supports: ["text"],
			async generate(request) {
				const input = request.messages.at(-1)?.content;
				if (typeof input !== "string" || input !== work.prompt)
					throw Error("Unrecognized Omega handoff");
				return { content: await once(() => work.model(input)) };
			},
		});
	} else {
		tools.register({
			name: "audit_case",
			description: "Run one isolated interruption experiment",
			inputSchema: { type: "object" },
			annotations: { idempotent: true },
			execute: () => once(work.task),
		});
	}
	const graph: AgentWorkflow = {
		id: role,
		name: role,
		nodes: [
			agent
				? { id: "worker", kind: "agent", config: { agentId: role } }
				: {
						id: "worker",
						kind: "tool",
						config: { tool: "audit_case", input: {} },
					},
			{ id: "close", kind: "output", config: {} },
		],
		edges: [{ id: "handoff", source: "worker", target: "close" }],
	};
	const runner = new AgentWorkflowRunner({
		runtime: new OmegaRuntime({ providers, tools }),
		journal: false,
		agents: agent
			? [
					{
						id: role,
						name: role,
						model: "tirion-worker",
						instructions: "Audit recovery. Only answer the supplied task.",
						tools: [],
					},
				]
			: [],
		onCheckpoint(checkpoint) {
			if (checkpoint.phase === "failed") return;
			save(file, checkpoint);
			observe(
				`Omega checkpoint ${role} ${checkpoint.phase} ${checkpoint.superstep}`,
			);
		},
	});
	const input = { input: agent ? work.prompt : "Run pinned case" };
	if (cp) observe(`Omega resume ${role} after ${cp.superstep}`);
	const result = cp
		? await runner.resume(graph, input, { checkpoint: cp })
		: await runner.run(graph, input);
	if (result.status !== "succeeded")
		throw Error(`Omega ${role} ${result.status}`);
	return load<string>(receipt);
}
