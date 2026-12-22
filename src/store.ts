import { createHash, randomUUID } from "node:crypto";
import {
	appendFileSync,
	existsSync,
	mkdirSync,
	readFileSync,
	renameSync,
	writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
export const now = () => new Date().toISOString();
export const digest = (data: string) =>
	createHash("sha256").update(data).digest("hex");
export function publish(path: string, text: string) {
	const tmp = `${path}.${randomUUID()}.tmp`;
	writeFileSync(tmp, text, { flag: "wx", flush: true });
	renameSync(tmp, path);
}
export function save(path: string, value: unknown) {
	const data = JSON.stringify(value);
	publish(
		path,
		JSON.stringify({ hash: digest(data), value: JSON.parse(data) }),
	);
}
export function load<T>(path: string): T {
	const item = JSON.parse(readFileSync(path, "utf8"));
	if (item.hash !== digest(JSON.stringify(item.value)))
		throw Error("Corrupt receipt or checkpoint");
	return item.value;
}
export function lock(root: string) {
	mkdirSync(root, { recursive: true });
	const db = new DatabaseSync(join(root, "owner.sqlite"));
	try {
		db.exec("BEGIN EXCLUSIVE");
	} catch {
		db.close();
		throw Error("Another controller owns this run");
	}
	return () => db.close();
}
export function record(root: string, action: string) {
	const event = { at: now(), action };
	appendFileSync(join(root, "events.jsonl"), JSON.stringify(event) + "\n", {
		flush: true,
	});
	return event;
}
export async function bounded<T>(
	path: string,
	fn: () => Promise<T>,
	limit = 2,
): Promise<T> {
	let used = existsSync(path) ? load<number>(path) : 0;
	while (used < limit) {
		save(path, ++used);
		try {
			return await fn();
		} catch (error) {
			if (used === limit) throw error;
			await new Promise((resolve) => setTimeout(resolve, 250 * used));
		}
	}
	throw Error("Retry budget exhausted");
}
