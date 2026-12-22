export type Snapshot = {
	id: string;
	revision: string;
	started: string;
	updated: string;
	status: string;
	gate: string;
	live: boolean;
	targetMs: number;
	completed: number;
	passed: number;
	inconclusive: number;
	expected: number;
	observed: number;
	missing: number;
	duplicates: number;
	anomalies: number;
	checkpoints: number;
	resumes: number;
	events: { at: string; action: string }[];
	agents: string[];
	risks: string[];
	cases: { index: number; boundary: string; issues: string[] }[];
	boundaries: Record<string, number>;
};

const entities: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
	"'": "&apos;",
};
const escapeHtml = (value: string | number) =>
	String(value).replace(/[&<>"']/g, (c) => entities[c] ?? c);
// Keep untrusted text on one line, including inside Markdown lists and tables.
const escapeMd = (value: string | number) =>
	escapeHtml(value)
		.replace(/[\r\n\t]+/g, " ")
		.replace(/[\\`*_{}[\]()#+!|~=]/g, (c) => `&#${c.charCodeAt(0)};`);

function duration(ms: number) {
	const seconds = Math.floor(ms / 1000);
	return [
		Math.floor(seconds / 3600),
		Math.floor(seconds / 60) % 60,
		seconds % 60,
	]
		.map((n) => String(n).padStart(2, "0"))
		.join(":");
}

const css = `
*{box-sizing:border-box}body{margin:0;background:#f5f4ee;color:#172b37;font:16px/1.55 system-ui,sans-serif;overflow-wrap:anywhere}
main{max-width:1160px;margin:auto;padding:0 4% 4rem}nav,footer,.row{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}
nav,footer{padding:1.4rem 0}nav strong{font-size:1.2rem;letter-spacing:-.05em}nav strong:before{content:'◩';color:#be441b;margin-right:.55rem}
a{color:#175e77;text-underline-offset:.25em}nav a{margin-right:1rem;font-size:.9rem}
header{background:#142d3c;color:white;padding:clamp(1.25rem,4vw,3rem);border-radius:18px}
h1,h2,p{margin:0}h1{font-size:clamp(2rem,5vw,3.8rem);letter-spacing:-.055em;line-height:1.15;margin:.45rem 0 1rem}
h2{font-size:1.15rem;letter-spacing:-.025em;margin-bottom:.7rem}small,.label{font-size:.75rem;letter-spacing:.09em;text-transform:uppercase;font-weight:700}
header small{color:#ffd08a}header p{color:#d5e3ea;font-size:.9rem}header b{border:1px solid #8fa6ad;border-radius:2rem;padding:.35rem 1rem}
progress{width:100%;height:.6rem;border:none;display:block;margin:.7rem 0 1rem;background:#405766;accent-color:#ffc168}
progress::-webkit-progress-bar{background:#405766}progress::-webkit-progress-value{background:#ffc168}progress::-moz-progress-bar{background:#ffc168}
.grid{display:grid;gap:1rem;grid-template-columns:repeat(2,minmax(0,1fr));margin:1rem 0}
section{background:white;border:1px solid #d9dcd8;border-radius:14px;padding:1.3rem;min-width:0}section+section:not(.grid section){margin-top:1rem}
dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(94px,1fr));gap:1rem;margin:0}dt{font-size:.85rem;color:#50616a}dd{margin:0;font-size:1.8rem;font-weight:650;letter-spacing:-.04em}
.warn{color:#a33212}code,time,dd{font-variant-numeric:tabular-nums}code{font-size:.86rem}time{font-size:.85rem;color:#50616a;display:block}
ul{padding:0;margin:0;list-style:none}li{padding:.65rem 0;border-top:1px solid #e3e6e4;white-space:pre-wrap}
footer{font-size:.86rem;color:#50616a}@media(max-width:760px){.grid{grid-template-columns:1fr}nav{gap:.4rem}section{padding:1rem}}
@media print{nav,progress{display:none}header,header p,header small{color:black;background:white}li,dl{break-inside:avoid}.grid{display:block}section{margin:.6rem 0}}
`;

export function render(data: Snapshot): {
	markdown: string;
	html: string;
	dashboard: string;
} {
	const elapsed = Date.parse(data.updated) - Date.parse(data.started);
	const valid = Number.isFinite(elapsed) && elapsed >= 0 && data.targetMs > 0;
	const timing = valid
		? `${duration(elapsed)} / ${duration(data.targetMs)}`
		: "Unavailable";
	const progress = valid ? Math.min(100, (elapsed / data.targetMs) * 100) : 0;
	const groups = [
		{
			title: "Cases",
			metrics: {
				Completed: data.completed,
				Passed: data.passed,
				Anomalies: data.anomalies,
				Inconclusive: data.inconclusive,
			},
		},
		{
			title: "Receipts",
			metrics: {
				Expected: data.expected,
				Observed: data.observed,
				Missing: data.missing,
				Duplicates: data.duplicates,
			},
		},
		{
			title: "Recovery",
			metrics: { Checkpoints: data.checkpoints, Resumes: data.resumes },
		},
		{ title: "Interruption boundaries", metrics: data.boundaries },
	];
	const h = escapeHtml;
	const m = escapeMd;
	const cards = groups
		.map(({ title, metrics }) => {
			const entries = Object.entries(metrics);
			const cells = entries
				.map(([name, count]) => {
					const warn =
						count > 0 &&
						["Anomalies", "Inconclusive", "Missing", "Duplicates"].includes(
							name,
						);
					return `<div><dt>${h(name)}</dt><dd class="${warn ? "warn" : ""}">${h(count)}</dd></div>`;
				})
				.join("");
			return `<section><h2>${title}</h2>${cells ? `<dl>${cells}</dl>` : "None recorded"}</section>`;
		})
		.join("");
	const sections = [
		{
			title: "The Receipt We Couldn't Issue",
			items: [
				{
					html: h(
						data.inconclusive
							? `${data.inconclusive} cases lack a trustworthy comparison. Investigate before accepting.`
							: "No claim about power loss, external services or untested boundaries.",
					),
					md: m(
						data.inconclusive
							? `${data.inconclusive} cases lack a trustworthy comparison. Investigate before accepting.`
							: "No claim about power loss, external services or untested boundaries.",
					),
				},
			],
		},
		{
			title: "Risks",
			items: data.risks.map((text) => ({ html: h(text), md: m(text) })),
		},
		{
			title: "Agent decisions & regression review",
			items: data.agents.map((text) => ({ html: h(text), md: m(text) })),
		},
		{
			title: "Recent cases",
			items: data.cases.map(({ index, boundary, issues }) => {
				if (!Number.isSafeInteger(index) || index < 0)
					throw new Error("Invalid case index");
				const path = `cases/${index}/result.json`;
				const note = `${boundary} · ${issues.join("; ") || "No issues listed"}`;
				const command = /^[a-zA-Z0-9_][a-zA-Z0-9_.-]*$/.test(data.id)
					? `node dist/cli.js replay ${data.id} ${index}`
					: "Replay unavailable: invalid run ID";
				return {
					html: `<a href="${path}">Case ${index}</a> · ${h(note)}<br><code>${h(command)}</code>`,
					md: `[Case ${index}](${path}) · ${m(note)}  \n  \`${command}\``,
				};
			}),
		},
		{
			title: "Recent events",
			items: data.events.map(({ at, action }) => ({
				html: `<time>${h(at)}</time>${h(action)}`,
				md: `${m(at)} · ${m(action)}`,
			})),
		},
	];
	const lists = sections
		.map(
			({ title, items }) =>
				`<section><h2>${h(title)}</h2><ul>${
					items.map((item) => `<li>${item.html}</li>`).join("") ||
					"<li>None recorded</li>"
				}</ul></section>`,
		)
		.join("");

	function page(dashboard: boolean) {
		const refresh = dashboard && data.live;
		const title = dashboard ? "Shift dashboard" : "Morning report";
		return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${refresh ? '<meta http-equiv="refresh" content="10">' : ""}
<title>${title} · ${h(data.id)} · Last Receipt</title><style>${css}${dashboard ? `body{background:#090f17;color:#e4edf7}header{background:linear-gradient(130deg,#112734,#122038);border:1px solid #31505e}section{background:#101b28;border-color:#233547}dt,time,footer,header p{color:#a5b8cb}a,nav strong:before,dd{color:#61e5c3}.warn,header small{color:#ffc176}li{border-color:#263549}code,time,dd{font-family:Consolas,monospace}` : ""}</style></head>
<body><main><nav><strong>Last Receipt</strong><div><a href="${dashboard ? "report.html" : "index.html"}">${dashboard ? "Morning report" : "Dashboard"}</a><a href="report.md">Markdown</a><a href="events.jsonl">Event log</a></div></nav>
<header><div class="row"><small>${refresh ? "● Live · refreshes every 10s" : "Snapshot"} · ${h(data.id)}</small><b>${h(data.status)}</b></div>
<h1>${title}</h1><p>${h(data.observed)} of ${h(data.expected)} receipts observed · ${h(data.missing)} missing · ${h(data.duplicates)} duplicates. ${data.anomalies || data.inconclusive ? "Hold for investigation." : "See the separate quality gate below."}</p><div class="row"><span>Elapsed / target</span><code>${timing}</code></div>
<progress aria-label="Elapsed time against target" max="100" value="${progress}"></progress>
<div class="row"><p>Started ${h(data.started)}</p><p>Updated ${h(data.updated)}</p></div></header>
<div class="grid">${cards}</div>
<section><h2>Quality gate · ${h(data.gate)}</h2><a href="https://sonarcloud.io/project/overview?id=Sachin-Bansal94_Last-Receipt">Cloud dashboard ↗</a><br>Revision <code>${h(data.revision)}</code></section>
${lists}<footer>Case and event lists are samples. Totals cover the full run.<a href="events.jsonl">Full event log ↗</a></footer></main></body></html>`;
	}
	const markdown =
		[
			"# Last Receipt · Morning report",
			`[Dashboard](index.html) · [HTML report](report.html) · [Full event log](events.jsonl)`,
			`- Run: ${m(data.id)}\n- Status: ${m(data.status)}\n- Quality gate: ${m(data.gate)}\n- Revision: ${m(data.revision)}\n- Started: ${m(data.started)}\n- Updated: ${m(data.updated)}\n- Elapsed / target: ${timing}`,
			"Case and event lists are samples. Totals cover the full run.",
			...groups.map(
				({ title, metrics }) =>
					`## ${title}\n\n${
						Object.entries(metrics)
							.map(([key, value]) => `- ${m(key)}: ${m(value)}`)
							.join("\n") || "None recorded"
					}`,
			),
			...sections.map(
				({ title, items }) =>
					`## ${title}\n\n${items.map((item) => `- ${item.md}`).join("\n") || "None recorded"}`,
			),
		].join("\n\n") + "\n";
	return { markdown, html: page(false), dashboard: page(true) };
}
