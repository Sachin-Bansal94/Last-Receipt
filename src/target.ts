import { createHash } from "node:crypto";
import {
	existsSync,
	readFileSync,
	renameSync,
	rmSync,
	writeFileSync,
} from "node:fs";

export type Entry = { id: number; token: string };
export type Job = {
	entries: Entry[];
	stop?: { boundary: string; position: number };
};

// This module is the fixed, disposable worker. Its cwd is an isolated attempt.
function stage(name: string, data: unknown) {
	writeFileSync(`${name}.next`, JSON.stringify(data), {
		flag: "wx",
		flush: true,
	});
}

function publish(name: string, data: unknown) {
	stage(name, data);
	renameSync(`${name}.next`, name);
}

function pause(job: Job, boundary: string, position: number) {
	if (job.stop?.position !== position || job.stop.boundary !== boundary)
		return false;
	process.send?.({ boundary, position });
	// Return all the way out of the worker without doing any further I/O.
	return true;
}

function run(job: Job) {
	const cursor: number = JSON.parse(readFileSync("cursor", "utf8"));
	rmSync("summary.next", { force: true });
	const counts = new Map<string, number>();
	for (const [position, entry] of job.entries.entries()) {
		const word = entry.token.toLowerCase();
		counts.set(word, (counts.get(word) ?? 0) + 1);
		if (position < cursor) continue;
		if (pause(job, "before-receipt", position)) return;
		const name = `receipt-${entry.id}`;
		if (!existsSync(name)) {
			publish(name, {
				id: entry.id,
				word,
				hash: createHash("sha256").update(entry.token).digest("hex"),
			});
			writeFileSync("effects", `${entry.id}\n`, { flag: "a", flush: true });
		}
		if (pause(job, "after-receipt", position)) return;
		publish("cursor", position + 1);
		if (pause(job, "after-cursor", position)) return;
		stage("summary", Object.fromEntries(counts));
		if (pause(job, "before-summary-rename", position)) return;
		renameSync("summary.next", "summary");
	}
	// Repair a lagging summary even when the cursor already points past the end.
	publish("summary", Object.fromEntries(counts));
	publish("complete", true);
	process.disconnect?.();
}

process.on("disconnect", () => process.exit(0));
process.on("message", run);
