import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";

// No executable lookup through the checkout or inherited PATH.
export const tirionPath =
	process.platform === "win32"
		? join(homedir(), "AppData", "Local", "Programs", "tirion", "tirion.exe")
		: join(homedir(), ".local", "bin", "tirion");
const git =
	process.platform === "win32"
		? "C:\\Program Files\\Git\\cmd\\git.exe"
		: "/usr/bin/git";
export function revision() {
	const read = (args: string[]) =>
		execFileSync(git, args, { encoding: "utf8", timeout: 10000 }).trim();
	const sha = read(["rev-parse", "HEAD"]);
	return read(["status", "--porcelain"]) ? `${sha}-dirty` : sha;
}
