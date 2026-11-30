// A blank on present mode's screen stays covered until it is revealed
// (Featherboa, SH-33: the drawing showed the answer in gray, which would let
// the room read it). A present blank holds its words and their cover in one
// cell (`presentBlank`, sheet-copy.js), and `data-revealed` says which shows
// (sheet-present.js flips it, with `aria-hidden` on the other). The one not
// showing is hidden outright, never faded or grayed, and keeps its room, so
// a reveal moves nothing around it. happy-dom draws nothing, so the rules
// are read from the stylesheet.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { repo, declarations, splitTop } from "./helpers/featherboa-css.mjs";

const css = readFileSync(join(repo, "src/styles/pages/sheets-page.css"), "utf8");
const all = [...declarations(css)];

const COVERED = '.sheet-blank--present[data-revealed="false"] > .sheet-blank__answer';
const COVER_GONE = '.sheet-blank--present[data-revealed="true"] > .sheet-blank__cover';

/** Each declaration with the one selector of its rule's list that names `part`. */
function on(part) {
  const out = [];
  for (const d of all) {
    const prelude = d.context.at(-1);
    if (prelude.startsWith("@")) continue;
    for (const sel of splitTop(prelude)) {
      if (sel.includes(".sheet-blank--present") && sel.includes(part)) out.push({ ...d, sel });
    }
  }
  return out;
}

const value = (decls, sel, prop) => decls.filter((d) => d.sel === sel && d.prop === prop).map((d) => d.value);

test("SH-33: the covered words are hidden outright until the reveal", () => {
  const answer = on(".sheet-blank__answer");
  assert.deepEqual(value(answer, COVERED, "visibility"), ["hidden"]);
  assert.deepEqual(value(answer, COVERED, "opacity"), ["0"]);
});

test("SH-33: no other rule shows or fades the words before the reveal", () => {
  const before = on(".sheet-blank__answer").filter((d) => !d.sel.includes('[data-revealed="true"]'));
  for (const d of before) {
    const where = `${d.sel} { ${d.prop}: ${d.value} } (line ${d.line})`;
    if (d.prop === "visibility") assert.equal(d.value, "hidden", where);
    if (d.prop === "opacity") assert.equal(d.value, "0", where);
  }
});

test("SH-33: the hidden words keep their room, so the reveal moves nothing", () => {
  for (const d of [...on(".sheet-blank__answer"), ...on(".sheet-blank__cover")]) {
    assert.ok(!(d.prop === "display" && d.value === "none"), `${d.sel} keeps its box (line ${d.line})`);
  }
  const cell = all.filter((d) => d.context.at(-1) === ".sheet-blank--present > *" && d.prop === "grid-area");
  assert.deepEqual(cell.map((d) => d.value), ["1 / 1"], "the words and their cover share one cell");
});

test("SH-33: after the reveal the cover goes the same way", () => {
  const cover = on(".sheet-blank__cover");
  assert.deepEqual(value(cover, COVER_GONE, "visibility"), ["hidden"]);
  assert.deepEqual(value(cover, COVER_GONE, "opacity"), ["0"]);
});
