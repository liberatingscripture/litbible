// test/desk-note-glyph-row.test.js
//
// E155: a margin note's glyph stays in the note's first row. The glyph's button
// once stretched to the whole note, and a button centers what it holds, so on
// a tall note the glyph sat beside its middle (and past the fade on a cut-off
// one). Since Featherboa's Phase 5 the glyph is in the note's heading ("Your
// note · verse 5," RP-20), a block at the top of the note, and the note's one
// control, the kit's row, lies over the heading and the words holding nothing
// that shows. It is CSS alone, and happy-dom lays nothing out, so what is held
// here is the rule, and the facts it depends on.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/styles/desk.css", import.meta.url), "utf8");

// The declaration block of the first rule whose selector is exactly `selector`:
// one that follows a closing brace or a comment's closing slash, so a grouped
// rule that merely ends with the selector does not count.
function ruleBody(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\>]/g, "\\$&");
  const m = css.match(new RegExp(`(?:^|[}/])\\s*${escaped}\\s*\\{([^{}]*)\\}`));
  assert.ok(m, `desk.css has a rule for ${selector}`);
  return m[1];
}

test("the glyph sits on the heading's line, at the note's top, never centered on the note", () => {
  assert.match(ruleBody(".desk-note__head"), /display:\s*block/);
  const glyph = ruleBody(".desk-note__head > .desk-note__glyph");
  assert.match(glyph, /display:\s*inline-block/, "on the heading's line, with its words");
  assert.match(glyph, /vertical-align:\s*-?[\d.]+em/, "level with the heading's letters");
  assert.doesNotMatch(glyph, /position\s*:/);
});

test("the note is still pressed anywhere: its row lies over the whole toggle", () => {
  // The toggle is a .desk-stretch (position: relative), so the row, placed
  // against it, covers the heading, the words and the toggle's padding.
  assert.match(ruleBody(".desk-stretch"), /position:\s*relative/);
  const hit = ruleBody(".desk-note__toggle > .desk-note__hit");
  assert.match(hit, /position:\s*absolute/);
  assert.match(hit, /inset:\s*0/);
  // The shared stretch (a ::after over the row) is for the lists' rows, not this one.
  assert.doesNotMatch(css, /\.desk-stretch > :is\([^)]*\.desk-note__hit/);
});

test("the row's ring is drawn inside it, since the note clips what lies outside", () => {
  assert.match(ruleBody(".desk-note__hit:focus-visible"), /outline-offset:\s*calc\(-1 \* var\(--focus-offset\)\)/);
});
