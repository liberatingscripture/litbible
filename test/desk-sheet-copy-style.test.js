// The copy's and present mode's stylesheets (Featherboa's Phase 11c):
// sheet-copy.css (the paper on screen and on paper, the Share dialog, the
// commercial check's window, and the container Study prints a copy from) and
// sheet-present.css (present mode and the presenter view), split from /sheets'
// page stylesheet so Study can add them for a sheet's row (sheet-row.js,
// sheet-copy-style.js). Three things hold:
//
// 1. /sheets bundles sheet-copy.css, then sheet-present.css, then its own
//    sheets-page.css; Study adds the first two once, ahead of every
//    stylesheet it adds as it runs, so a rule that ties loses on both pages
//    alike.
// 2. Study's editor page draws some of the paper's parts with the paper's
//    classes (sheet-lit.js's notes, key terms, foot, and blanks; sheet-copy.js's
//    codes and answer key; sheet-pages.js's page numbers and gaps) and styles
//    them in desk-sheet-page.css. So a rule of sheet-copy.css that could reach one of
//    them on that page carries `:where(:not(.desk-sheet__page *))`, which
//    keeps it off and adds no specificity.
// 3. The editor's own chunk carries none of the row's heavy parts (the copy,
//    the files, present mode, the Share dialog, the stylesheets, the menu):
//    the row loads each when first used.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import "./helpers/browser-env.mjs";
import { declarations, repo, splitTop } from "./helpers/featherboa-css.mjs";

const read = (rel) => readFileSync(join(repo, rel), "utf8");

test("/sheets bundles the copy's and present mode's stylesheets, in that order, before its own page's", () => {
  const page = read("src/pages/sheets.astro");
  const at = (name) => page.indexOf(`import "../styles/${name}";`);
  assert.ok(at("sheet-copy.css") > 0, "sheet-copy.css");
  assert.ok(at("sheet-present.css") > at("sheet-copy.css"), "then sheet-present.css");
  assert.ok(at("pages/sheets-page.css") > at("sheet-present.css"), "then the page's own");
});

test("Study adds each once, in order, ahead of the first stylesheet it added as it ran", async () => {
  const { addCopyStyle } = await import("../src/scripts/desk/sheets/sheet-copy-style.js");
  const order = () => [...document.head.querySelectorAll("style")].map((s) => s.id || s.getAttributeNames()[0]);
  document.head.innerHTML = `<style id="site"></style><style data-desk-frame></style><style data-desk></style>`;
  addCopyStyle();
  addCopyStyle();
  assert.deepEqual(order(), ["site", "data-sheet-copy", "data-sheet-present", "data-desk-frame", "data-desk"]);
  // The Read page's own, added as it runs, counts the same.
  document.head.innerHTML = `<style id="site"></style><style data-reading-page-panes></style>`;
  addCopyStyle();
  assert.deepEqual(order(), ["site", "data-sheet-copy", "data-sheet-present", "data-reading-page-panes"]);
  // With none added yet, they go last.
  document.head.innerHTML = `<style id="site"></style>`;
  addCopyStyle();
  assert.deepEqual(order(), ["site", "data-sheet-copy", "data-sheet-present"]);
  document.head.innerHTML = "";
});

// ---- 2: the guard ----

const GUARD = ":where(:not(.desk-sheet__page *))";
// The Sheets' modules that draw nothing on Study's editor page: the paper's
// own (the copy, /sheets' page, present mode, the slides) and those that
// draw on <body> (the print container, the Share dialog, the stylesheets).
const OFF_THE_PAGE = new Set(["sheet-copy.js", "sheet-page.js", "sheet-present.js", "sheet-slides.js", "sheet-row.js", "sheet-share-dialog.js", "sheet-copy-style.js"]);
// The paper's own functions Study's page draws with (sheet-page-paper.js), by
// module: their classes are on the page though their module is the paper's.
const BORROWED = { "sheet-copy.js": ["codeFigure", "answerKeySection"] };
// What ties a selector to the paper, the print, the room's screen, or /sheets' page, none of which is on Study's page.
const ANCHOR = /\.sheet-copy(?![\w-])|\.sheet-copy-print(?![\w-])|\.present-|\.sheets-page|html\[data-desk-print/;

/** One function's source, from its `function` line to the brace that closes it at a line's start. */
function functionSource(src, name) {
  const at = src.search(new RegExp(`^(?:export )?(?:async )?function ${name}\\(`, "m"));
  assert.ok(at >= 0, `${name} is in its module`);
  const end = src.indexOf("\n}\n", at);
  return src.slice(at, end < 0 ? undefined : end + 2);
}

/**
 * The paper's classes (sheet-copy…, sheet-blank…, sheet-page…, sheet-code…)
 * Study's page draws, read from every string in its modules and in the
 * paper's functions it borrows, and the prefixes of those a template string
 * finishes (`sheet-blank--${copy}`).
 */
function drawnOnStudysPage() {
  const dir = join(repo, "src/scripts/desk/sheets");
  const PAPER = /^sheet-(?:copy|blank|page|code)[\w-]*$/;
  const classes = new Set();
  const prefixes = new Set();
  for (const f of readdirSync(dir)) {
    if (!f.endsWith(".js") || (OFF_THE_PAGE.has(f) && !BORROWED[f])) continue;
    let src = readFileSync(join(dir, f), "utf8");
    if (OFF_THE_PAGE.has(f)) src = BORROWED[f].map((name) => functionSource(src, name)).join("\n");
    for (const m of src.matchAll(/(["'`])((?:(?!\1)[^\\\n])*)\1/g)) {
      for (const word of m[2].split(/\s+/)) {
        const at = word.indexOf("${");
        if (at < 0 && PAPER.test(word)) classes.add(word);
        else if (at > 0 && PAPER.test(word.slice(0, at))) prefixes.add(word.slice(0, at));
      }
    }
  }
  return { classes, prefixes };
}

/** A complex selector's compounds, split at its combinators outside parentheses and brackets. */
function compounds(selector) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of selector) {
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth--;
    if (depth === 0 && /[\s>+~]/.test(ch)) {
      if (cur) out.push(cur);
      cur = "";
    } else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}

/** The classes a compound itself carries: its own, and those of an :is() or :where() it is (never a :has()'s or a :not()'s). */
function classesOf(compound) {
  const own = compound.replace(/:(?:has|not)\((?:[^()]|\([^()]*\))*\)/g, "");
  return [...own.matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
}

/** Each selector of sheet-copy.css that could match on Study's page, with whether it is guarded. */
function exposed() {
  const { classes, prefixes } = drawnOnStudysPage();
  const drawn = (c) => classes.has(c) || [...prefixes].some((p) => c.startsWith(p) && c.length > p.length);
  const selectors = new Set();
  for (const d of declarations(read("src/styles/sheet-copy.css"))) {
    const rule = d.context.at(-1);
    if (!rule.startsWith("@")) selectors.add(rule);
  }
  const out = [];
  for (const rule of selectors) {
    for (const piece of splitTop(rule)) {
      const parts = compounds(piece);
      const subject = parts.at(-1);
      const above = parts.slice(0, -1);
      // Guarded, or tied to a surface Study's page never holds: never on its page.
      if (piece.includes(GUARD)) {
        out.push({ piece, guarded: true });
        continue;
      }
      if (above.some((p) => ANCHOR.test(p.replace(/:(?:has|not)\((?:[^()]|\([^()]*\))*\)/g, "")))) continue;
      const own = classesOf(subject);
      if (own.length ? own.some(drawn) : above.some((p) => classesOf(p).some(drawn))) out.push({ piece, guarded: false });
    }
  }
  return { out, classes };
}

test("Study's page draws the paper's parts with the paper's classes (the scan finds them)", () => {
  const { classes } = drawnOnStudysPage();
  for (const c of ["sheet-blank", "sheet-copy__notes", "sheet-copy__foot", "sheet-page-number", "sheet-page-gap", "sheet-copy__code", "sheet-copy__key", "sheet-copy__key-title"]) {
    assert.ok(classes.has(c), `Study's page draws .${c}`);
  }
  // The borrowed functions are the ones the page draws with.
  const paper = read("src/scripts/desk/sheets/sheet-page-paper.js");
  for (const [file, names] of Object.entries(BORROWED)) {
    for (const name of names) assert.match(paper, new RegExp(`\\.${name}\\(`), `the page draws with ${file}'s ${name}`);
  }
});

test("every rule of sheet-copy.css that could reach Study's page is kept off it", () => {
  const { out } = exposed();
  assert.ok(out.some((s) => s.guarded), "some are guarded, so the scan sees them");
  const open = out.filter((s) => !s.guarded).map((s) => s.piece);
  assert.deepEqual(open, [], `add ${GUARD} after the first class Study's page draws`);
});

test("the guard adds no specificity and names only Study's page", () => {
  const css = read("src/styles/sheet-copy.css");
  const guards = css.match(/:where\(:not\([^)]*\)\)/g) ?? [];
  assert.ok(guards.length > 0);
  for (const g of guards) assert.equal(g, GUARD);
});

// ---- 3: the editor's chunk ----

// A module's static imports, as Vite follows them into one chunk
// (desk-slides.test.js walks /sheets' page the same way).
const STATIC_IMPORT = /^\s*(?:import|export)\s[^;]*?\sfrom\s+["'](\.[^"']+)["']|^\s*import\s+["'](\.[^"']+)["']/gm;
function staticGraph(start) {
  const seen = new Set();
  const walk = (file) => {
    const rel = relative(repo, file).replaceAll("\\", "/");
    if (seen.has(rel)) return;
    seen.add(rel);
    for (const m of readFileSync(file, "utf8").matchAll(STATIC_IMPORT)) {
      const to = join(dirname(file), (m[1] ?? m[2]).replace(/\?.*$/, ""));
      if (existsSync(to) && /\.m?js$/.test(to)) walk(to);
    }
  };
  walk(join(repo, start));
  return seen;
}

test("the sheet editor's chunk carries the row, and none of what the row loads when first used", () => {
  const graph = staticGraph("src/scripts/desk/sheets/sheet-editor.js");
  assert.ok(graph.has("src/scripts/desk/sheets/sheet-row.js"), "the row is the editor's");
  for (const heavy of [
    "src/scripts/desk/sheets/sheet-copy.js",
    "src/scripts/desk/sheets/sheet-word.js",
    "src/scripts/desk/sheets/sheet-save.js",
    "src/scripts/desk/sheets/sheet-slides.js",
    "src/scripts/desk/sheets/sheet-present.js",
    "src/scripts/desk/sheets/sheet-share-dialog.js",
    "src/scripts/desk/sheets/sheet-copy-style.js",
    "src/scripts/desk/study-tabs.js",
    "src/lib/desk-sheet-doc.mjs",
    "src/lib/qr-svg.mjs",
  ]) {
    assert.ok(!graph.has(heavy), `${heavy} comes by import() alone`);
  }
  // Each is still loaded by the row, when it is first used.
  const row = read("src/scripts/desk/sheets/sheet-row.js");
  for (const name of ["sheet-copy-style.js", "sheet-copy.js", "sheet-word.js", "sheet-save.js", "desk-sheet-doc.mjs", "sheet-slides.js", "sheet-present.js", "sheet-share-dialog.js", "study-tabs.js"]) {
    assert.match(row, new RegExp(`import\\("[./]*(?:[\\w-]+/)*${name.replace(".", "\\.")}"\\)`), `the row imports ${name} when used`);
  }
});
