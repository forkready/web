import assert from "node:assert/strict";
import { test } from "node:test";
import { render } from "../src/build.ts";

const context = { checkedAt: new Date("2026-12-24T08:00:00Z"), sample: false };
const rules = { protocol: 30, mainnet_date: "2026-11-23", source: "https://example.org", sdks: [{ name: "sdk", version: "17.3.0" }] };
const finding = (project: string, result: string, file = "package-lock.json") => ({ project, file, result, reason: "sdk 1.0.0" });
const board = (...findings: object[]) => render(JSON.stringify({ rules, findings }), context).get("index.html")!;

test("the three results are counted separately", () => {
  const page = board(finding("a/a", "appears ready"), finding("b/b", "unknown"), finding("c/c", "unknown"));
  assert.match(page, /Appears ready<\/span>: 1/);
  assert.match(page, /Appears not ready<\/span>: 0/);
  assert.match(page, /Unknown<\/span>: 2/);
});

test("the result filter starts hidden with three checked boxes and a live count", () => {
  const page = board(
    finding("a/a", "appears ready"),
    finding("b/b", "appears not ready"),
    finding("c/c", "unknown"),
  );
  // Hidden in the static page, so without JavaScript no boxes are shown
  // and every project below stays visible.
  assert.match(page, /<fieldset class="filter" data-result-filter hidden>/);
  assert.match(page, /<legend>Show projects that<\/legend>/);
  for (const [value, label] of [
    ["appears ready", "Appears ready"],
    ["appears not ready", "Appears not ready"],
    ["unknown", "Unknown"],
  ]) {
    assert.match(page, new RegExp(`<input type="checkbox" value="${value}" checked> ${label}`));
  }
  assert.equal(page.match(/type="checkbox"/g)?.length, 3);
  assert.match(page, /<p class="filter-status" role="status" aria-live="polite"><\/p>/);
  for (const result of ["appears ready", "appears not ready", "unknown"]) {
    assert.match(page, new RegExp(`<li data-result="${result}">`));
  }
  assert.doesNotMatch(page, /<li data-result="[^"]*" hidden>/);
});

test("projects are sorted by name, not by result", () => {
  const page = board(finding("z/ready", "appears ready"), finding("a/late", "appears not ready"));
  assert.ok(page.indexOf("a/late") < page.indexOf("z/ready"));
});

test("each entry links to its file and to a correction", () => {
  const page = board(finding("owner/name", "appears not ready", "apps/my app/pnpm-lock.yaml"));
  assert.match(page, /https:\/\/github\.com\/owner\/name\/blob\/HEAD\/apps\/my%20app\/pnpm-lock\.yaml/);
  assert.match(page, /issues\/new\?title=Correction%3A\+owner%2Fname/);
  assert.doesNotMatch(board(finding("example-wallet", "unknown")), /blob\/HEAD/);
});

test("the board says that not ready does not mean broken", () => {
  assert.match(board(finding("a/a", "appears not ready")), /does not mean that an app is broken/);
});

test("no label is stronger than “appears”", () => {
  const page = board(finding("a/a", "appears ready"), finding("b/b", "appears not ready"));
  assert.doesNotMatch(page, /<\/span> (Ready|Not ready)/);
});
