// Featherboa's one icon set (SITE-FEATHERBOA.md, "Controls," "Icons";
// SITE-FEATHERBOA-BUILD.md, Phase 2): Lucide's drawings on a 24-pixel grid
// at a 1.5-pixel stroke with round ends, in src/lib/icons.mjs, which both
// .astro files and client scripts read. An icon stands alone only if it is one
// of seven (the five everyone knows, Study's sidebar's in its two drawings,
// E257, and a pane's + for a New tab, BVJ 2026-12-07), and typed glyphs (× ‹ › ▾, and ▸; ↑ ↓ ⠿ alone) no longer stand in
// for icons on a control.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { repo } from "./helpers/featherboa-css.mjs";
import { labelSources } from "./helpers/featherboa-labels.mjs";
import { ICONS, STANDALONE, mayStandAlone, icon } from "../src/lib/icons.mjs";

const RECORD = ["read", "notebook", "sheet", "collection", "highlight", "note", "bookmark", "copy", "share", "print", "new", "search", "close", "back", "more"];

test("the record's icons are in the module, by name", () => {
  for (const name of RECORD) assert.ok(ICONS[name], `no icon named ${name}`);
  // "layout" (Lucide's columns-2) was Study's fold button's alone, which
  // read as a book; E257 took its place with a drawing for each state.
  assert.equal(ICONS.layout, undefined);
  assert.ok(ICONS["sidebar-fold"] && ICONS["sidebar-open"]);
  // Study's pane counts (BVJ, 2026-12-03: “1 rectangle-horizontal, 2 columns-2, 3 columns-3”).
  assert.ok(ICONS["panes-1"] && ICONS["panes-2"] && ICONS["panes-3"]);
});

test("every icon is drawn on a 24-pixel grid at a 1.5-pixel stroke with round ends, and hidden from screen readers", () => {
  for (const name of Object.keys(ICONS)) {
    const svg = icon(name);
    assert.match(svg, /viewBox="0 0 24 24"/, name);
    assert.match(svg, /stroke-width="1\.5"/, name);
    assert.match(svg, /stroke-linecap="round"/, name);
    assert.match(svg, /stroke-linejoin="round"/, name);
    assert.match(svg, /stroke="currentColor"/, `${name} takes its control's color`);
    assert.match(svg, /fill="none"/, name);
    assert.match(svg, /aria-hidden="true"/, name);
    assert.match(svg, /focusable="false"/, name);
    assert.match(svg, new RegExp(`data-icon="${name}"`), name);
    assert.doesNotMatch(ICONS[name], /stroke-width|<script|on\w+=/i, `${name}'s drawing sets nothing of its own`);
  }
  assert.throws(() => icon("nope"), /no icon named/);
  assert.match(icon("search", { size: 16, className: "icon tiny" }), /class="icon tiny"[^>]*width="16" height="16"/);
});

test("only the five everyone knows, Study's sidebar's in its two drawings, and a pane's + may stand alone", () => {
  assert.deepEqual([...STANDALONE], ["search", "close", "back", "forward", "more", "sidebar-fold", "sidebar-open", "new"]);
  assert.ok(mayStandAlone("close"));
  assert.ok(mayStandAlone("sidebar-open"));
  assert.ok(mayStandAlone("new"), "the + after a pane's tabs, named “New tab” (BVJ, 2026-12-07)");
  assert.ok(!mayStandAlone("print"));
  assert.ok(!mayStandAlone("full-screen"), "Full screen keeps its words");
});

test("each drawing is Lucide's, as lucide-static ships it (npm run build:icons)", () => {
  const require = createRequire(import.meta.url);
  const dir = dirname(require.resolve("lucide-static/package.json"));
  const module = readFileSync(join(repo, "src/lib/icons.mjs"), "utf8");
  const sources = /Lucide's drawing behind each name: ([^\n]+(?:\n\/\/ [^\n]+)*)\./.exec(module);
  assert.ok(sources, "the module names Lucide's drawing behind each icon");
  const pairs = sources[1].replace(/\n\/\/ /g, " ").split(", ").map((p) => p.split(" "));
  assert.equal(pairs.length, Object.keys(ICONS).length);
  for (const [name, file] of pairs) {
    const svg = readFileSync(join(dir, "icons", `${file}.svg`), "utf8");
    const inner = svg
      .replace(/^[\s\S]*?<svg[^>]*>/, "")
      .replace(/<\/svg>\s*$/, "")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .join("")
      .replace(/\s*\/>/g, "/>");
    assert.equal(ICONS[name], inner, `${name} (${file}) differs from lucide-static: run npm run build:icons`);
  }
});

// ---------- No typed glyph stands in for an icon ----------

/** Typed glyphs that may stay, each with its reason: never on a control.
 *  An entry with no text covers its whole file. */
const ALLOWED = [
  { file: "src/pages/study/help.astro", why: "help's prose names the icons a reader sees (Phase 13 rewrites help)" },
  { file: "src/lib/desk-first-use.mjs", text: "× closes it", why: "a tour's prose names the close icon (Phase 13 rewrites the tours)" },
  { file: "src/lib/desk-first-use.mjs", text: "× removes it", why: "a tour's prose names the close icon (Phase 13 rewrites the tours)" },
  { file: "src/scripts/desk/tab-greek.js", text: '.join(" › ")', why: "a separator between a domain and its subdomain in a line of text" },
];

const GLYPHS = /[×‹›▾▸]/;

test("typed glyphs (× ‹ › ▾ ▸) no longer stand in for icons", () => {
  const found = [];
  for (const { rel, lines } of labelSources()) {
    lines.forEach((line, i) => {
      if (!GLYPHS.test(line)) return;
      const allowed = ALLOWED.some((a) => a.file === rel && (a.text === undefined || line.includes(a.text)));
      if (!allowed) found.push(`${rel}:${i + 1}: ${line.trim().slice(0, 140)}`);
    });
  }
  assert.deepEqual(found, [], `${found.length} lines type a glyph:\n${found.join("\n")}`);
});

// An arrow or a grip typed alone in a string was a control's whole drawing (a
// sheet part's and a collection row's ↑, ↓, and ⠿ until Checkpoint B); one
// among words names a key ("Alt+↑") or points the way ("See in footnotes →").
const LONE = /(["'`])[↑↓⠿]\1/u;

test("no control is drawn as a typed arrow or grip (↑ ↓ ⠿)", () => {
  const found = [];
  for (const { rel, lines } of labelSources()) {
    lines.forEach((line, i) => {
      if (LONE.test(line)) found.push(`${rel}:${i + 1}: ${line.trim().slice(0, 140)}`);
    });
  }
  assert.deepEqual(found, [], `${found.length} lines type an arrow or grip:\n${found.join("\n")}`);
  assert.ok(ICONS["arrow-up"] && ICONS["arrow-down"] && ICONS.grip, "Lucide's arrows and grip are in the set");
});
