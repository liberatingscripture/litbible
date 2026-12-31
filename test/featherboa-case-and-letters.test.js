// Two rules of the stylesheets that the Checkpoint B audit found broken
// (SITE-FEATHERBOA.md, "Controls," "Labels," and "Beside scripture"; CT-02,
// RP-06), held over every stylesheet, the /apps mirror's included:
// - sentence case: a label's own words are written as they should read, so
//   no rule sets one in capitals ("Beta," "Leader only," "Text color");
// - footnote letters stand upright, in a list of footnotes as in the text
//   (Study's Footnotes and This verse, the phone's Go deeper sheet), since
//   italics read worse for dyslexic readers.

import { test } from "node:test";
import assert from "node:assert/strict";
import { styleSources, declarations } from "./helpers/featherboa-css.mjs";

const sources = styleSources();

test("no stylesheet sets words in capitals (CT-02)", () => {
  const bad = [];
  for (const { rel, css } of sources) {
    for (const d of declarations(css)) {
      const caps =
        (d.prop === "text-transform" && /uppercase/.test(d.value)) ||
        (/^font-variant(-caps)?$/.test(d.prop) && /small-caps|titling-caps|unicase/.test(d.value));
      if (caps) bad.push(`${rel}:${d.line} ${d.context.at(-1)} { ${d.prop}: ${d.value} }`);
    }
  }
  assert.deepEqual(bad, []);
});

/** The letters of the lists of footnotes, and where each is styled. */
const LETTERS = [
  ["src/styles/desk.css", ".desk-fns__label"],
  ["src/styles/desk.css", ".desk-verse__fn-label"],
  ["src/styles/reading-page.css", ".deeper-notes__label"],
];

test("a list's footnote letters stand upright (RP-06)", () => {
  for (const [file, selector] of LETTERS) {
    const { css } = sources.find((s) => s.rel === file);
    const mine = [...declarations(css)].filter((d) => d.context.some((c) => c.split(",").some((part) => part.trim().endsWith(selector))));
    assert.ok(mine.length, `${selector} is styled in ${file}`);
    for (const d of mine) {
      if (d.prop === "font-style" || d.prop === "font") {
        assert.doesNotMatch(d.value, /italic|oblique/, `${file}:${d.line} ${selector}`);
      }
    }
  }
});
