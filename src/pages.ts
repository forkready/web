import { list, object, oneOf, optional, text } from "./check.ts";
import { type Html, html, link } from "./html.ts";
import { type Page, badge } from "./layout.ts";
import { site } from "./site.ts";

const RESULTS = ["appears ready", "appears not ready", "unknown"] as const;
type Result = (typeof RESULTS)[number];

interface Finding {
  project: string;
  file: string;
  result: Result;
  reason: string;
}

interface Board {
  protocol: number;
  date: string;
  source: string;
  packages: { name: string; version: string; note: string }[];
  findings: Finding[];
}

/** Reads the output of "forkready check --json". */
export function read(json: unknown): Board {
  const from = object(json, "the results");
  const rules = object(from.rules, "rules");
  if (typeof rules.protocol !== "number") throw new Error("protocol must be a number");
  return {
    protocol: rules.protocol,
    date: text(rules, "mainnet_date"),
    source: text(rules, "source"),
    packages: list(rules.sdks, "sdks").map((s) => {
      const sdk = object(s, "a package");
      return { name: text(sdk, "name"), version: text(sdk, "version"), note: optional(sdk, "note") };
    }),
    findings: list(from.findings, "findings").map((f) => {
      const finding = object(f, "a finding");
      return {
        project: text(finding, "project"),
        file: optional(finding, "file"),
        result: oneOf(finding, "result", RESULTS),
        reason: text(finding, "reason"),
      };
    }),
  };
}

const TONE = { "appears ready": "good", "appears not ready": "look", unknown: "unsure" } as const;
const TITLE = { "appears ready": "Appears ready", "appears not ready": "Appears not ready", unknown: "Unknown" };

export function pages(board: Board): Page[] {
  return [
    { path: "index.html", title: `Who appears ready for protocol ${board.protocol}?`, body: index(board) },
    { path: "upgrade.html", title: `Protocol ${board.protocol}`, body: upgrade(board) },
  ];
}

function index(board: Board): Html {
  const count = (r: Result) => board.findings.filter((f) => f.result === r).length;
  // Sorted by name and not by result: this is not a league table.
  const sorted = board.findings.toSorted((a, b) => a.project.localeCompare(b.project, "en"));
  return html`<p>When the Stellar network upgrades, apps with an old library can stop working. This board shows which version each project has in its public code. <a href="upgrade.html">About this upgrade</a></p>
<ul>
${RESULTS.map((r) => html`<li>${badge(TONE[r], TITLE[r])}: ${count(r)}</li>
`)}</ul>
<p>“Unknown” is not “not ready”. It means that the public code did not give a clear answer.</p>
<p>“Appears not ready” does not mean that an app is broken. It means that the library in the public code is older than the first one listed for this upgrade. An app that never meets the new kinds of data can go on working.</p>
<h2>Projects</h2>
<fieldset class="filter" data-result-filter hidden>
<legend>Show projects that</legend>
${RESULTS.map((r) => html`<label><input type="checkbox" value="${r}" checked> ${TITLE[r]}</label>
`)}<p class="filter-status" role="status" aria-live="polite"></p>
</fieldset>
<ul class="cards">
${sorted.map((f) => html`<li data-result="${f.result}">
<h3>${f.project}</h3>
<p>${badge(TONE[f.result], TITLE[f.result])}</p>
<p>${f.reason}</p>
<p class="soft">${origin(f)} · ${correction(f)}</p>
</li>
`)}</ul>`;
}

/** Links to the file we read, so that a team can check our work. */
function origin(f: Finding): Html {
  if (f.file === "") return html`No file was found`;
  if (!/^[\w.-]+\/[\w.-]+$/.test(f.project)) return html`From ${f.file}`;
  return html`From ${link(`https://github.com/${f.project}/blob/HEAD/${f.file.split("/").map(encodeURIComponent).join("/")}`, f.file)}`;
}

function correction(f: Finding): Html {
  const query = new URLSearchParams({ title: `Correction: ${f.project}`, body: `This site says: ${f.result} (${f.reason})\n\nWhat is wrong:\n` });
  return html`<a href="${site.tool}/issues/new?${query.toString()}">Correct this<span class="hidden"> entry for ${f.project}</span></a>`;
}

function upgrade(board: Board): Html {
  return html`<dl>
<dt>On mainnet since</dt><dd><time data-upgrade-date="${board.date}" datetime="${board.date}">${board.date}</time></dd>
<dt>Source</dt><dd>${link(board.source, "Stellar's list of versions")}</dd>
</dl>
<h2>Versions that are needed</h2>
<p>A project appears ready if its lock file has one of these versions or a newer one.</p>
<ul>
${board.packages.map((p) => html`<li><code>${p.name}</code> ${p.version}${p.note !== "" && html` – ${p.note}`}</li>
`)}</ul>
<h2>What we cannot see</h2>
<p>A team may run code that is not public, or may have updated without changing the public file. That is why every result says “appears”.</p>`;
}
