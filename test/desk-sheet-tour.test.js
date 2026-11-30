// test/desk-sheet-tour.test.js
//
// The Sheets tour (STUDY-DESK-FIXES.md E63) writes nothing but its seen list.
// Its steps run in the browser, so these read the code: the tour reaches
// storage only through first-use.js's save functions and never touches the
// notebook's store; the editor's example mode keeps a change in memory and
// never writes the new sheet; and the rules a chapter page loads
// (desk-first-use.mjs) stay free of the sheet modules, so the Sheets tour's
// steps add nothing to that page.
//
// It ran on /desk and on the Sheets page (BVJ, 2026-11-09), with a host for
// each. Since Featherboa's Phase 9b sheets are a place of their own (ST-65),
// so the Sheets page is its one host (in sheet-page.js), and /study forwards
// `?sheet-tour` there, as a Sheets pane's "Take the Sheets tour" goes there. The tour imports nothing that is the desk's alone, and
// the page reaches it only by `import()`, so a page opened to print or present
// loads none of it.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
// Comments name what the code must not do, so they are left out of the checks.
const code = (path) => read(path).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

test("the Sheets tour stores only its seen list, through first-use.js, and writes no record", () => {
  const tour = code("src/scripts/desk/sheets/sheet-tour.js");
  assert.doesNotMatch(tour, /localStorage\./);
  assert.doesNotMatch(tour, /sessionStorage\./);
  assert.doesNotMatch(tour, /\bstore\.(save|change|remove|commit|writeNow)\b/);
  assert.match(tour, /import \{[^}]*\bsaveSheetTourList\b[^}]*\} from "\.\.\/first-use\.js"/);
  // The sheet it shows is the editor's example, made in memory (the Sheets
  // page takes its editor down at the finish).
  assert.match(tour, /\.setExample\(true\)/);
});

test("the tour imports nothing that is the desk's alone, and /desk no longer hosts it", () => {
  const imports = (path) => [...code(path).matchAll(/^\s*import\s[^;]*?\sfrom\s+"([^"]+)"/gm)].map((m) => m[1]);
  const tour = imports("src/scripts/desk/sheets/sheet-tour.js");
  for (const desk of ["lit-panel.js", "sheet-pane.js", "desk-study.mjs", "desk-page.js"]) {
    assert.ok(!tour.some((from) => from.endsWith(`/${desk}`)), desk);
  }
  // Its desk host went with Phase 9b (ST-65): the Sheets page is the one host.
  assert.equal(existsSync(join(ROOT, "src/scripts/desk/sheets/sheet-tour-desk.js")), false);
  assert.doesNotMatch(code("src/scripts/desk/desk-page.js"), /sheet-tour(-desk)?\.js/);
});

const STATIC_IMPORT = /^\s*(?:import|export)\s[^;]*?\sfrom\s+["'](\.[^"']+)["']|^\s*import\s+["'](\.[^"']+)["']/gm;

test("the Sheets page reaches the tour only by import(), so printing or presenting loads none of it", () => {
  const seen = new Set();
  const walk = (file) => {
    const rel = relative(ROOT, file).replaceAll("\\", "/");
    if (seen.has(rel)) return;
    seen.add(rel);
    for (const m of readFileSync(file, "utf8").matchAll(STATIC_IMPORT)) {
      const to = join(dirname(file), m[1] ?? m[2]);
      if (existsSync(to)) walk(to);
    }
  };
  walk(join(ROOT, "src/scripts/desk/sheets/sheet-page.js"));
  for (const file of [
    "src/scripts/desk/sheets/sheet-tour.js",
    "src/scripts/desk/tour-runner.js",
    "src/scripts/desk/first-use.js",
    // The offer's rules bring Study's model (desk-study.mjs) with them, so
    // they come by import() as well, and Continue reading's reader with them.
    "src/lib/desk-first-use.mjs",
    "src/lib/desk-study.mjs",
    "src/scripts/last-read.js",
  ]) {
    assert.ok(!seen.has(file), `${file} is not in the sheet page's chunk`);
  }
  const page = code("src/scripts/desk/sheets/sheet-page.js");
  assert.ok(page.includes('import("./sheet-tour.js")'));
  assert.ok(page.includes('import("../../../lib/desk-first-use.mjs")'));
  assert.ok(page.includes('import("../../last-read.js")'));
});

test("the Sheets page starts the tour from its address, and draws the tour's sheet without its links", () => {
  const page = code("src/scripts/desk/sheets/sheet-page.js");
  assert.match(page, /"sheet-tour"/);
  // `drawSheet` takes `demo`: no shared banner, no links row ("‹ My sheets",
  // "Edit in Study Desk"), and Edit back to the tour's editor.
  assert.match(page, /async function drawSheet\(root, \{[^}]*\bdemo = null \}\)/);
  assert.match(page, /shared && !demo \? \[sharedBanner\(/);
  assert.match(page, /\.\.\.\(demo \? \[\] : \[back\]\)/);
  assert.match(page, /if \(!phone && !demo && !shared\) actions\.append\(edit\);/);
  assert.match(page, /if \(demo\) \{\s*demo\.onEdit\(\);\s*return;\s*\}/);
  // The tour's host never writes the address or history.
  const host = page.slice(page.indexOf("function tourHost("), page.indexOf("export async function showSharedOnPhone"));
  assert.ok(host.length > 0);
  assert.doesNotMatch(host, /history\.(pushState|replaceState)/);
});

test("the sheet editor's example mode changes nothing in the store", () => {
  const editor = code("src/scripts/desk/sheets/sheet-editor.js");
  // A change in example mode is made in memory, before anything is written
  // (and a shared sheet, Phase 11d, takes none at all).
  assert.match(editor, /if \(destroyed \|\| !sheet \|\| shared\) return Promise\.resolve\(false\);\s*if \(example\) return Promise\.resolve\(changeInMemory\(/);
  // And a new sheet is never written while it is on: not by a change, a
  // command of the sheet's row (Print…, Share…, Present, More's), or an add
  // from another pane.
  assert.match(editor, /function persistDraft\(\) \{\s*if \(!draft \|\| example\) return;/);
  const inMemory = editor.slice(editor.indexOf("function changeInMemory"), editor.indexOf("function failed"));
  assert.ok(inMemory.length > 0);
  assert.doesNotMatch(inMemory, /\bstore\./);
});

test("/study forwards `?sheet-tour` to the Sheets page, which starts it, and a Sheets pane's link goes there too (ST-65, Q204)", () => {
  // The forward is driven in desk-study-page-dom.test.js, and the Sheets
  // pane's "Take the Sheets tour" in desk-study-places-dom.test.js.
  const page = code("src/scripts/desk/desk-page.js");
  assert.match(page, /if \(q\.has\("sheet-tour"\)\) return "\/sheets\/\?sheet-tour";/);
  assert.match(code("src/scripts/desk/sheets/sheet-page.js"), /new URLSearchParams\(location\.search\)\.has\("sheet-tour"\)/);
  assert.match(page, /addEventListener\("desk:sheet-tour", \(\) => \{\s*location\.assign\(forwardTo\("\?sheet-tour"\)\);/);
});

test("the tours' rules import no sheet module, so a chapter page loads none", () => {
  const rules = code("src/lib/desk-first-use.mjs");
  for (const m of rules.matchAll(/^import [^;]*? from "([^"]+)"/gm)) {
    assert.doesNotMatch(m[1], /sheet/, m[1]);
  }
});
