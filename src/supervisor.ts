import { type ChildProcess, fork } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import type { State } from "./shift.js";
import { load, record } from "./store.js";

// Only re-drive an interrupted child of this supervisor, never an application HOLD.
export async function supervise(
	mode: string,
	id: string,
	confirmation: string | undefined,
	onStart?: (child: ChildProcess) => void,
) {
	if (
		!["drill", "overnight", "resume"].includes(mode) ||
		!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,47}$/.test(id)
	)
		throw Error("Invalid supervised operation");
	const root = join(".runs", id);
	let stopping = false;
	let active: ChildProcess | undefined;
	const stop = () => {
		stopping = true;
		if (active?.connected) active.send("stop", () => {});
	};
	process.on("SIGINT", stop);
	process.on("SIGTERM", stop);
	try {
		for (let attempt = 0; attempt <= 2 && !stopping; attempt++) {
			const args = [attempt ? "resume" : mode, id];
			if (confirmation === "--confirmed") args.push(confirmation);
			const child = fork(new URL("./cli.js", import.meta.url), args, {
				execArgv: [],
				stdio: ["ignore", "inherit", "inherit", "ipc"],
			});
			active = child;
			const closed = once(child, "close");
			onStart?.(child);
			const [code, signal] = await closed;
			active = undefined;
			if (code === 0) return;
			if (stopping || signal === "SIGINT" || signal === "SIGTERM")
				throw Error("Supervisor interrupted");
			const state = load<State>(join(root, "state.json"));
			if (!state.live || state.controller !== child.pid || state.id !== id)
				throw Error("No resumable controller; inspect the run");
			record(
				root,
				`Supervisor lost controller ${child.pid} exit=${code} signal=${signal} restart=${attempt < 2 ? attempt + 1 : "exhausted"}`,
			);
			if (attempt === 2) throw Error("Controller restart limit reached");
			await delay(500 * (attempt + 1));
		}
	} finally {
		process.off("SIGINT", stop);
		process.off("SIGTERM", stop);
	}
}
