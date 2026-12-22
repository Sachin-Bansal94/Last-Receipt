import { readFileSync } from "node:fs";

/** A static CI snapshot, never live authorization to merge. */
export function gate(revision: string): string {
	let snapshot: unknown;
	try {
		snapshot = JSON.parse(readFileSync(".runs/sonar.json", "utf8"));
	} catch (error) {
		return error instanceof Error && "code" in error && error.code === "ENOENT"
			? "PENDING (no Sonar snapshot)"
			: "UNKNOWN (unreadable Sonar snapshot)";
	}
	if (
		!snapshot ||
		typeof snapshot !== "object" ||
		!("revision" in snapshot) ||
		typeof snapshot.revision !== "string" ||
		!/^[0-9a-f]{40}$/u.test(snapshot.revision)
	) {
		return "UNKNOWN (invalid Sonar revision)";
	}
	if (snapshot.revision !== revision) return "UNKNOWN (Sonar SHA mismatch)";
	if (
		!("project" in snapshot) ||
		typeof snapshot.project !== "string" ||
		snapshot.project !== "Sachin-Bansal94_Last-Receipt" ||
		!("analysis" in snapshot) ||
		typeof snapshot.analysis !== "string" ||
		!snapshot.analysis.trim() ||
		!("checkedAt" in snapshot) ||
		typeof snapshot.checkedAt !== "string" ||
		!Number.isFinite(Date.parse(snapshot.checkedAt)) ||
		!("status" in snapshot)
	) {
		return "UNKNOWN (incomplete Sonar snapshot)";
	}
	switch (snapshot.status) {
		case "OK":
			return "PASS (Sonar snapshot)";
		case "ERROR":
			return "FAILED (Sonar snapshot)";
		case "PENDING":
			return "PENDING (Sonar analysis)";
		default:
			return "UNKNOWN (unrecognized Sonar gate)";
	}
}
