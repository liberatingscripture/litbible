// Featherboa's labels (SITE-FEATHERBOA.md, "Controls," "Labels"; CT-04,
// CT-05, CT-06, CT-09, CT-16): no "My" a reader sees, no article after a
// label's verb ("Add note," not "Add a note"), "Study," never "Study Desk,"
// and no Chapter View, Read View, or "Scripture page" (E130's name) once the
// Read page takes their place (ST-10).
// Held over the words the code draws, comments left out
// (test/helpers/featherboa-labels.mjs). The files that kept today's words
// until their surface's phase renamed them were in LATER, by that phase
// (SITE-FEATHERBOA-BUILD.md, Phase 2: "done here for the shared pieces and
// with each surface's own phase for the rest"); since Phase 13 it holds only
// files waiting for a step after the run, and a file left with nothing to
// rename fails until its entry goes.

import { test } from "node:test";
import assert from "node:assert/strict";
import { findLabels, withoutComments, RULES } from "./helpers/featherboa-labels.mjs";

/** The owner's own words, which no label rule reaches (root CLAUDE.md, "Key
 *  Conventions": the owner's text is reported, never changed). */
const ALLOWED = [{ file: "src/pages/about.astro", why: "BVJ's own story, in the first person" }];

/** Labels with an article, against CT-05, allowed by their exact text: the
 *  ways to begin the record words so for Study's empty state (AC-01, BVJ's
 *  yes of 2026-11-27), and one of the account's, which is a heading and so
 *  no label. Three of the account's buttons were allowed here until BVJ
 *  dropped their articles (2026-12-15, queue Q379): "Create account," "Show
 *  code for new device instead," and "Make new recovery code." */
const ALLOWED_TEXTS = [
  { text: "Open a chapter and mark a verse", why: "AC-01's words for the empty state" },
  { text: "Start a sheet from a template", why: "AC-01's words for the empty state" },
  { text: "Start a new Notebook", why: "a heading on the account page, not a label (Q379)" },
];

/** Files whose words wait, by what they wait for: since Phase 13 no phase of
 *  the run, but a step after it: the sync's, for the session on the sync
 *  after the run (Q135, BVJ's yes at Checkpoint A). /privacy's and the
 *  Terms' waited for step SK5 (AC-24) and took Featherboa's names on
 *  2026-12-15 (BVJ; queue Q382), so the rules hold them now. */
export const LATER = new Map([
  ["src/scripts/desk/sync/account-notice.js", "the sync's session"],
  ["src/scripts/desk/sync/connector.js", "the sync's session"],
  ["src/scripts/desk/sync/status-line.js", "the sync's session"],
  ["src/scripts/desk/sync/stopped-notice.js", "the sync's session"],
]);

const allowed = (rel) => ALLOWED.some((a) => a.file === rel);
const allowedText = (f) => ALLOWED_TEXTS.some((a) => a.text === f.text);

test("no label breaks the rules outside the files a later phase renames", () => {
  const why = Object.fromEntries(RULES.map((r) => [r.id, r.why]));
  const bad = findLabels()
    .filter((f) => !LATER.has(f.rel) && !allowed(f.rel) && !allowedText(f))
    .map((f) => `${f.rel}:${f.line} “${f.text}”: ${why[f.rule]}`);
  assert.deepEqual(bad, [], `${bad.length} labels:\n${bad.join("\n")}`);
});

test("each label allowed by its text is still drawn (delete its entry from ALLOWED_TEXTS when it goes)", () => {
  const texts = new Set(findLabels().map((f) => f.text));
  assert.deepEqual(ALLOWED_TEXTS.filter((a) => !texts.has(a.text)).map((a) => a.text), []);
});

test("each file waiting still has words to rename (what renames them deletes its entry)", () => {
  const files = new Set(findLabels().map((f) => f.rel));
  const done = [...LATER.keys()].filter((rel) => !files.has(rel));
  assert.deepEqual(done, [], `nothing left to rename in: ${done.join(", ")}; delete their entries from LATER`);
});

test("the rules' reader leaves comments out and keeps what a reader sees", () => {
  assert.equal(withoutComments('const a = "My notes"; // in My order').trimEnd(), 'const a = "My notes";');
  assert.match(withoutComments('fetch("https://example.org/a//b")'), /a\/\/b/);
  assert.equal(withoutComments("/* My order */ x").trim(), "x");
  assert.equal(withoutComments("<!-- Study Desk --> y").trim(), "y");
  // A script's "<!--" is in a string, so the words after it still count.
  const script = 'const mark = "<!-- sheet";\nconst said = "Open the Study Desk.";\nconst end = "-->";';
  assert.match(withoutComments(script, { html: false }), /Open the Study Desk/);
  const find = (line, id) => findLabels([{ rel: "x.js", lines: [line] }]).filter((f) => f.rule === id).map((f) => f.text);
  assert.deepEqual(find('label: "My sheets"', "my"), ["My sheets"]);
  assert.deepEqual(find('label: "my sheets"', "my"), []);
  assert.deepEqual(find('button("Add a note")', "article"), ["Add a note"]);
  assert.deepEqual(find('aria-label="Remove the rule"', "article"), ["Remove the rule"]);
  assert.deepEqual(find("<a href='/'>Go to the home page</a>", "article"), ["Go to the home page"]);
  assert.deepEqual(find('hint("Choose the sheet for this.")', "article"), []);
  assert.deepEqual(find('button("Add note")', "article"), []);
  assert.deepEqual(find('"Open in Study Desk"', "study-desk"), ["Study Desk"]);
  assert.deepEqual(find('"Switch to Read View"', "views"), ["Read View"]);
  assert.deepEqual(find('"Open the Scripture page"', "scripture-page"), ["Scripture page"]);
  assert.deepEqual(find('"on Scripture pages"', "scripture-page"), ["Scripture pages"]);
  assert.deepEqual(find('"Click another verse number."', "click"), ["Click another"]);
  assert.deepEqual(find('"with nothing to click or solve"', "click"), []);
  const inLib = (line) => findLabels([{ rel: "src/lib/x.mjs", lines: [line] }]).filter((f) => f.rule === "choose-button").map((f) => f.text);
  assert.deepEqual(inLib('"Choose “Review” to read it."'), ["Choose “Review”"]);
  assert.deepEqual(inLib('"Opens Print. Choose “Save as PDF” there."'), []);
});
