// E128: the tinted notice bands on /sheets fill their row, and the words inside
// keep a 60-character line. Reads the stylesheet as text, as the other CSS tests do.
// Since Featherboa's Phase 13 the page draws one band, a phone's "Shared with
// you."; the check, the "what prints" notice, the key's band, and the line
// after an import went with the page's own views (Study draws theirs).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/styles/pages/sheets-page.css", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "");

// The declarations of every rule whose selector list contains `selector`, merged.
function bodyOf(selector) {
  const out = [];
  for (const [, sel, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = sel.split(",").map((s) => s.trim());
    if (selectors.includes(selector)) out.push(body);
  }
  return out.join("\n");
}

test("the shared sheet's band fills its row: no max-width on the band itself", () => {
  assert.match(bodyOf(".sheets-page__shared"), /background\s*:/, "it is a tinted band");
  assert.doesNotMatch(bodyOf(".sheets-page__shared"), /max-width\s*:/, "it must not cap its own width");
});

test("the band's words keep a 60-character line", () => {
  const cap = /max-width:\s*calc\(60 \* var\(--ch\)\)/;
  assert.match(css, new RegExp(String.raw`\.sheets-page__shared > p\s*\{[^}]*` + cap.source));
});

test("the bands the page's own views drew went with them (Phase 13)", () => {
  for (const gone of [".sheets-page__check", ".sheets-page__leaks", ".sheets-page__shared--line", ".sheets-page__list"]) {
    assert.equal(css.includes(gone), false, gone);
  }
});

test("the untinted text and lists keep their 60-character measure", () => {
  for (const sel of [".sheets-page__off", ".sheets-page__intro", ".sheets-page__empty"]) {
    // Any rule for these selectors that sets a width keeps the 60-character cap.
    const body = bodyOf(sel);
    if (/max-width\s*:/.test(body)) assert.match(body, /max-width:\s*calc\(60 \* var\(--ch\)\)/, sel);
  }
});
