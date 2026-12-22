import { fork } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import {
	existsSync,
	lstatSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	renameSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { join } from "node:path";
import type { Entry, Job } from "./target.js";

export type Plan = {
	seed: number;
	size: number;
	boundary: string;
	position: number;
};
export const boundaries: readonly string[] = [
	"before-receipt",
	"after-receipt",
	"after-cursor",
	"before-summary-rename",
];
export const description =
	"Incremental word concordance of docs/ARCHITECTURE.md; stable token offsets, publication ledger, cursor and frequency index.";
type Event = { at: string; action: string };
export type Result = {
	expected: number;
	observed: number;
	missing: number;
	duplicates: number;
	issues: string[];
	events: Event[];
};
type Snapshot = Record<string, string>;
type Phase = { files: Snapshot; events: Event[] };
export interface PublisherAdapter {
	worker: URL;
	source: URL;
	verify: typeof audit;
	initial: Snapshot;
}
export const concordance: PublisherAdapter = {
	worker: new URL("./target.js", import.meta.url),
	source: new URL("../docs/ARCHITECTURE.md", import.meta.url),
	verify: audit,
	initial: { cursor: "0", summary: "{}" },
};

function canonical(value: unknown): string {
	return JSON.stringify(value, (_, item) => {
		if (!item || typeof item !== "object" || Array.isArray(item)) return item;
		return Object.fromEntries(
			Object.entries(item).sort(([a], [b]) => (a < b ? -1 : Number(a > b))),
		);
	});
}

function digest(value: string) {
	return createHash("sha256").update(value).digest("hex");
}

function manifest(
	plan: Plan,
	{ source, worker, initial, verify }: PublisherAdapter,
) {
	const { seed, size, boundary, position } = plan;
	if (
		!Number.isSafeInteger(seed) ||
		!Number.isInteger(size) ||
		size < 1 ||
		size > 32 ||
		!Number.isInteger(position) ||
		position < 0 ||
		position >= size ||
		!boundaries.includes(boundary)
	) {
		throw new Error("Invalid experiment plan");
	}
	const text = readFileSync(source, "utf8").replaceAll("\r\n", "\n");
	const tokens = Array.from(text.matchAll(/[\p{L}\p{N}]+/gu), (match) => ({
		id: match.index,
		token: match[0],
	}));
	if (tokens.length < size) throw new Error("Insufficient source tokens");
	const start =
		Number.parseInt(digest(String(seed)).slice(0, 12), 16) %
		(tokens.length - size + 1);
	return {
		plan: { seed, size, boundary, position },
		entries: tokens.slice(start, start + size),
		initial,
		oracle: digest(verify.toString()),
		source: digest(text),
		build: digest(readFileSync(worker, "utf8")),
		engine: digest(readFileSync(new URL(import.meta.url), "utf8")),
		node: process.version,
	};
}

function read(path: string) {
	const stat = lstatSync(path);
	if (!stat.isFile() || stat.size > 1024 * 1024)
		throw new Error("Unsafe audit artifact");
	return readFileSync(path, "utf8");
}

function save(path: string, value: unknown) {
	const tmp = `${path}.${randomUUID()}.tmp`;
	writeFileSync(tmp, canonical(value), { flag: "wx", flush: true });
	renameSync(tmp, path);
}

function execute(
	worker: URL,
	cwd: string,
	job: Job,
	phase: string,
): Promise<Event[]> {
	return new Promise((resolve, reject) => {
		const child = fork(worker, [], {
			cwd,
			execArgv: [],
			env: {},
			silent: true,
		});
		const events: Event[] = [];
		const record = (action: string) =>
			events.push({
				at: new Date().toISOString(),
				action: `${phase} pid=${child.pid} ${action}`,
			});
		let interrupted = false;
		let failure: Error | undefined;
		const fail = (error: Error) => {
			if (failure) return;
			failure = error;
			if (child.pid && !child.killed) child.kill("SIGKILL");
		};
		const timeout = setTimeout(
			() => fail(new Error(`${phase} timeout`)),
			60000,
		);
		child.on("error", fail);
		child.once("spawn", () => {
			record("started");
			child.send(job);
		});
		child.on("message", (message) => {
			if (
				!job.stop ||
				interrupted ||
				canonical(message) !== canonical(job.stop)
			) {
				fail(new Error("Unexpected checkpoint"));
				return;
			}
			record(
				`checkpoint ${job.stop.boundary} position=${job.stop.position}; requesting SIGKILL`,
			);
			interrupted = child.kill("SIGKILL");
		});
		child.once("close", (code, signal) => {
			clearTimeout(timeout);
			record(`exit code=${code} signal=${signal}`);
			const killed =
				interrupted &&
				(signal === "SIGKILL" || (process.platform === "win32" && code === 1));
			if (failure || !(job.stop ? killed : code === 0)) {
				reject(
					failure ??
						new Error(`${phase} unexpected exit code=${code} signal=${signal}`),
				);
			} else resolve(events);
		});
	});
}

function safeName(name: string) {
	if (
		!/^(?:receipt-\d+|summary(?:\.next)?|effects|cursor|complete)$/.test(name)
	)
		throw new Error("Unexpected publisher file");
	return name;
}

async function phase(
	worker: URL,
	dir: string,
	name: string,
	key: string,
	job: Job,
	initial: Snapshot,
): Promise<Phase> {
	const path = join(dir, `${name}.json`);
	if (existsSync(path)) {
		const saved = JSON.parse(read(path));
		if (saved.digest !== digest(canonical([key, saved.data])))
			throw new Error(`Corrupt ${name} receipt`);
		return saved.data;
	}
	const cwd = mkdtempSync(join(dir, `${name}-`));
	try {
		for (const [file, data] of Object.entries(initial))
			writeFileSync(join(cwd, safeName(file)), data, { flag: "wx" });
		const events = await execute(worker, cwd, job, name);
		const files = Object.fromEntries(
			readdirSync(cwd).map((file) => [safeName(file), read(join(cwd, file))]),
		);
		const data = { events, files };
		save(path, { data, digest: digest(canonical([key, data])) });
		return data;
	} finally {
		rmSync(cwd, { recursive: true, force: true, maxRetries: 3 });
	}
}

function frequencies(entries: Entry[]) {
	const totals: Record<string, number> = Object.create(null);
	for (const entry of entries) {
		const key = entry.token.toLowerCase();
		totals[key] = 1 + (totals[key] ?? 0);
	}
	return totals;
}

export function audit(
	entries: Entry[],
	files: Snapshot,
	stop?: Job["stop"],
): Result {
	const issues: string[] = [];
	const position = stop?.position ?? entries.length;
	const advanced =
		stop?.boundary === "after-cursor" ||
		stop?.boundary === "before-summary-rename";
	const published = entries.slice(
		0,
		position + Number(!!stop && stop.boundary !== "before-receipt"),
	);
	const expected = new Map(published.map((entry) => [entry.id, entry.token]));
	if (expected.size !== published.length)
		throw new Error("Duplicate source IDs");
	const seen = new Set<number>();
	let duplicates = 0;
	const receipts = Object.keys(files).filter((name) =>
		name.startsWith("receipt-"),
	);
	for (const name of receipts) {
		const value = JSON.parse(files[name]);
		const token = expected.get(value.id);
		if (seen.has(value.id)) duplicates++;
		seen.add(value.id);
		if (token === undefined) issues.push(`unexpected receipt ${name}`);
		else if (
			name !== `receipt-${value.id}` ||
			canonical(value) !==
				canonical({
					id: value.id,
					word: token.toLowerCase(),
					hash: digest(token),
				})
		) {
			issues.push(`incorrect receipt ${name}`);
		}
	}
	const missing = published.filter((entry) => !seen.has(entry.id)).length;
	if (missing) issues.push(`${missing} missing receipts`);
	if (duplicates) issues.push(`${duplicates} duplicate receipts`);
	if (
		(files.effects ?? "") !== published.map((entry) => `${entry.id}\n`).join("")
	)
		issues.push("missing, reordered or repeated publication effects");
	if (files.cursor !== String(position + Number(advanced)))
		issues.push("cursor mismatch");
	if (
		canonical(JSON.parse(files.summary ?? "null")) !==
		canonical(frequencies(entries.slice(0, position)))
	)
		issues.push("inconsistent summary");
	const pending =
		stop?.boundary === "before-summary-rename" ? frequencies(published) : null;
	if (
		canonical(JSON.parse(files["summary.next"] ?? "null")) !==
			canonical(pending) ||
		(!pending && "summary.next" in files)
	)
		issues.push("partial summary transaction");
	if (stop ? "complete" in files : files.complete !== "true")
		issues.push("completion mismatch");
	return {
		expected: published.length,
		observed: receipts.length,
		missing,
		duplicates,
		issues,
		events: [],
	};
}

export async function experiment(
	plan: Plan,
	dir: string,
	adapter: PublisherAdapter = concordance,
): Promise<Result> {
	const input = manifest(plan, adapter);
	const { worker, verify, initial: empty } = adapter;
	const { entries } = input;
	const stop = { boundary: plan.boundary, position: plan.position };
	mkdirSync(dir, { recursive: true });
	if (!lstatSync(dir).isDirectory()) throw new Error("Unsafe case directory");
	const path = join(dir, "manifest.json");
	if (existsSync(path)) {
		if (read(path) !== canonical(input))
			throw new Error("Case manifest mismatch");
	} else {
		if (readdirSync(dir).some((file) => !file.endsWith(".tmp")))
			throw new Error("Missing case manifest");
		save(path, input);
	}
	const key = digest(canonical(input));
	const hasControl = existsSync(join(dir, "control.json"));
	const hasKill = existsSync(join(dir, "interrupt.json"));
	if (
		(!hasControl && hasKill) ||
		(!hasKill && existsSync(join(dir, "restart.json")))
	)
		throw new Error("Missing phase receipt");
	const control = await phase(
		worker,
		dir,
		"control",
		`${key}:control`,
		{ entries },
		empty,
	);
	const baseline = verify(entries, control.files);
	if (baseline.issues.length)
		throw new Error(`Invalid control: ${baseline.issues.join(", ")}`);
	const interrupted = await phase(
		worker,
		dir,
		"interrupt",
		`${key}:interrupt`,
		{ entries, stop },
		empty,
	);
	const cut = verify(entries, interrupted.files, stop);
	const restart = await phase(
		worker,
		dir,
		"restart",
		`${key}:restart:${digest(canonical(interrupted.files))}`,
		{ entries },
		interrupted.files,
	);
	const result = verify(entries, restart.files);
	result.issues.push(...cut.issues.map((issue) => `checkpoint: ${issue}`));
	if (canonical(control.files) !== canonical(restart.files))
		result.issues.push("control and restart differ");
	result.events = [...control.events, ...interrupted.events, ...restart.events];
	return result;
}
