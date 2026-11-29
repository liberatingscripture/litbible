// The Display tray's text size and line spacing in the Study Desk
// (STUDY-DESK-FIXES.md, E109; BVJ, 2026-11-12: the size "affects some panes
// but not all"). Every /desk pane's own words follow both now, and so does the
// Notebook panel beside a chapter: --desk-ui is the tray's scale and
// --desk-leading what "Roomy" adds, set on the desk page and on the panel and
// nowhere else. These hold the stylesheets to that, the way
// desk-sheet-text-size.test.js holds /sheets to --sheet-ui: a size added later
// in plain rem would stay fixed while everything around it grew, which is the
// bug this closed.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { allNames } from "../scripts/lib/kit-lists.mjs";

const read = (name) =>
  readFileSync(new URL(`../src/styles/${name}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

const desk = read("desk.css");
const search = read("desk-search.css");

/** The rules of a stylesheet outside any @media print block, as [selector, body]. */
function screenRules(css) {
  // Print sizes are in points and follow the tray by --reading-scale, or not
  // at all; none is a pane's.
  let out = "";
  let i = 0;
  while (i < css.length) {
    const at = css.indexOf("@media print", i);
    if (at < 0) {
      out += css.slice(i);
      break;
    }
    out += css.slice(i, at);
    let depth = 0;
    let j = css.indexOf("{", at);
    for (; j < css.length; j++) {
      if (css[j] === "{") depth++;
      else if (css[j] === "}" && --depth === 0) break;
    }
    i = j + 1;
  }
  return [...out.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, sel, body]) => [sel.trim().replace(/\s+/g, " "), body]);
}

const deskRules = screenRules(desk);

function body(sel) {
  const rule = deskRules.find(([s]) => s === sel);
  assert.ok(rule, `${sel} has a rule`);
  return rule[1];
}

/** Every size a rule body sets in a fixed unit and leaves unscaled. */
function fixedSizes(ruleBody) {
  const found = [];
  for (const [, prop, value] of ruleBody.matchAll(/(?:^|;)\s*(font(?:-size)?)\s*:\s*([^;]+)/g)) {
    if (!/[0-9.]+(?:rem|px|pt)\b/.test(value)) continue; // inherit, or an em of the size around it
    if (/var\(--(?:desk-ui|sheet-ui|sheet-text-scale|reading-scale)\b/.test(value)) continue;
    found.push(`${prop}: ${value.trim()}`);
  }
  return found;
}

test("on the desk page the tray's settings are the panes', and the Sheets pane's", () => {
  const rule = desk.match(/html\[data-desk-workspace\]\s*\{([^}]*)\}/);
  assert.ok(rule, "desk.css has the workspace's own rule");
  assert.match(rule[1], /--desk-ui:\s*var\(--reading-scale, 1\);/);
  assert.match(rule[1], /--sheet-ui:\s*var\(--reading-scale, 1\);/);
  assert.match(rule[1], /--desk-leading:\s*var\(--reading-leading-extra, 0\);/);
});

test("the Notebook panel beside a chapter sets both for itself", () => {
  const panel = body(".desk-panel");
  assert.match(panel, /--desk-ui:\s*var\(--reading-scale, 1\);/);
  assert.match(panel, /--desk-leading:\s*var\(--reading-leading-extra, 0\);/);
  assert.match(panel, /font-size:\s*calc\(0\.9375rem \* var\(--desk-ui, 1\)\);/);
  assert.match(panel, /line-height:\s*calc\(1\.5 \+ var\(--desk-leading, 0\)\);/);
});

test("the collections page sets its words as /sheets does, following the tray (E188)", () => {
  const page = screenRules(read("pages/collections.css"));
  const own = page.find(([s]) => s === ".collections-page")?.[1] ?? "";
  assert.match(own, /--sheet-ui:\s*var\(--reading-scale, 1\);/);
  assert.match(own, /--desk-ui:\s*var\(--reading-scale, 1\);/);
  assert.match(own, /font-size:\s*calc\(1em \* var\(--sheet-ui, 1\)\);/);
  assert.match(read("pages/sheets-page.css"), /\.sheets-page \{[^}]*font-size:\s*calc\(1em \* var\(--sheet-ui, 1\)\);/, "the same rule as /sheets'");
  // Its root is also .desk-np, whose 1rem and 1.55 would undo both.
  const np = page.find(([s]) => s === ".collections-page .desk-np")?.[1] ?? "";
  assert.match(np, /font-size:\s*inherit;/);
  assert.match(np, /line-height:\s*inherit;/);
});

test("every size the desk's stylesheets set multiplies by a scale", () => {
  for (const [name, css] of [["desk.css", desk], ["desk-search.css", search]]) {
    const fixed = [];
    for (const [sel, ruleBody] of screenRules(css)) {
      for (const size of fixedSizes(ruleBody)) fixed.push(`${sel} { ${size} }`);
    }
    assert.deepEqual(fixed, [], `${name}: multiply a rem size by var(--desk-ui, 1)`);
  }
});

// The kit's controls (kit.css's other names), by class.
const kitClasses = new Set(
  Object.values(allNames(readFileSync(new URL("../src/styles/kit.css", import.meta.url), "utf8")))
    .flat()
    .flatMap((n) => [...n.replace(/:(?:not|has)\([^)]*\)/g, "").matchAll(/\.([\w-]+)/g)].map((m) => m[1])),
);

/** Whether every selector in a list is one of the kit's controls. */
const isControl = (sel) =>
  sel.split(/,(?![^(]*\))/).every((s) => {
    const subject = s.trim().split(/[\s>+~]+/).filter(Boolean).pop() || "";
    return [...subject.replace(/:(?:not|has)\([^)]*\)/g, "").matchAll(/\.([\w-]+)/g)].some((m) => kitClasses.has(m[1]));
  });

test("running text adds the tray's line spacing; bars, controls and a sheet's passage keep theirs", () => {
  // A line height of 1.4 or more is running text (a title or a one-line
  // label is tighter), so it adds --desk-leading. Three kinds keep a plain
  // one on purpose: a bar, whose height must not move with the setting; a
  // control (one of the kit's names), for the same reason; and a sheet's
  // passage, which is the sheet's and not the pane's.
  // (A pane's row of tabs is the kit's, at the kit's own line, in
  // desk-panes.css since Phase 9b.)
  const kept = /^\.desk-passage, \.desk-panel__head, \.desk-panel__tabs$|desk-sheet__words/;
  for (const [name, css] of [["desk.css", desk], ["desk-search.css", search]]) {
    const plain = [];
    for (const [sel, ruleBody] of screenRules(css)) {
      const m = ruleBody.match(/(?:^|;)\s*line-height:\s*([0-9.]+)\s*(?:;|$)/);
      if (m && Number(m[1]) >= 1.4 && !kept.test(sel) && !isControl(sel)) plain.push(`${sel} { line-height: ${m[1]} }`);
    }
    assert.deepEqual(plain, [], `${name}: add var(--desk-leading, 0) to a block of text's line height`);
  }
  assert.match(body(".desk-passage, .desk-panel__head, .desk-panel__tabs"), /line-height:\s*1\.5;/);
});

test("a pane sets its size once, and the LIT's text is the Read page's, scaled once", () => {
  assert.match(body(".desk-pane"), /font-size:\s*calc\(0\.9375rem \* var\(--desk-ui, 1\)\);/);
  // The Read page's Scripture size times the tray's scale, set from the root
  // (ScriptureLayout.astro's rule; SD-39). An em size here would take the
  // pane's scaled size and square the scale.
  assert.match(body(".desk-lit__text"), /font-size:\s*calc\(var\(--size-scripture\) \* var\(--reading-scale, 1\)\);/);
  const layout = readFileSync(new URL("../src/layouts/ScriptureLayout.astro", import.meta.url), "utf8");
  assert.match(layout, /\.scripture-layout--scripture \.scripture-main \{\s*font-size: calc\(var\(--size-scripture\) \* var\(--reading-scale, 1\)\);/, "the Read page's own");
});

test("a sheet's passage keeps the sheet's own size in a pane", () => {
  // Its words would inherit the pane's scaled size; they are the sheet's, as
  // its title and text are, so they are set from the root.
  assert.match(body(".desk-pane .desk-sheet__words"), /font-size:\s*calc\(0\.9375rem \* var\(--sheet-text-scale, 1\)\);/);
});

test("the rows the desk adds to a shared panel take that panel's own scale", () => {
  // The verse menu, the selection panel and a footnote's popover are every
  // page's panels, at the size global.css gives each (--panel-scale). The
  // rows the desk adds (Add a note, Highlight, the note editor) take the same
  // on every page, the desk's included, so they match the rows around them.
  const pin = body(".lit-panel");
  assert.match(pin, /--desk-ui:\s*var\(--panel-scale, 1\);/);
  assert.match(pin, /--desk-leading:\s*0;/);
});

test("the panel's header gives up its badge before its buttons", () => {
  // Larger words can ask for more than a 280px panel has. The name and badge
  // share one clipped row, a target tall, so the badge wraps out of sight
  // whole and the title's menu button and the minimize button stay in the
  // panel (the Study Desk link left the head in Featherboa's Phase 5). The
  // clip keeps room around the row for a focused button's ring, which it cut
  // to a sliver beside the badge, and the margin gives the room back; the
  // row gap is wider than that room, so the badge's second line still starts
  // past the clip.
  const name = body(".desk-panel__name");
  assert.match(name, /flex-wrap:\s*wrap;/);
  assert.match(name, /overflow:\s*hidden;/);
  assert.match(name, /--ring-room:\s*calc\(var\(--focus-width, 2px\) \+ var\(--focus-offset, 2px\)\);/);
  assert.match(name, /height:\s*calc\(var\(--target\) \+ 2 \* var\(--ring-room\)\);/);
  assert.match(name, /padding:\s*var\(--ring-room\);/);
  assert.match(name, /margin:\s*calc\(-1 \* var\(--ring-room\)\);/);
  assert.match(name, /gap:\s*var\(--space-2\);/);
  const panelJs = readFileSync(new URL("../src/scripts/desk/panel.js", import.meta.url), "utf8");
  assert.match(
    panelJs,
    /<div class="desk-panel__name">\s*<h2 class="desk-panel__title"[^>]*><button[^>]*>[\s\S]*?>Notebook<\/span>[\s\S]*?<\/button><\/h2>\s*<span class="desk-panel__badge">[^<]*<\/span>\s*<\/div>\s*<button type="button" class="kit-icon desk-panel__collapse"/,
  );
});

test("a pill of choices stacks where a line can't hold it", () => {
  const seg = body(".desk-seg");
  assert.match(seg, /flex-wrap:\s*wrap;/);
  assert.match(seg, /max-width:\s*100%;/);
});
