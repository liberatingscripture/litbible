// "Ten sizes" (SITE-FEATHERBOA.md, "Type"): every text size in the site's
// stylesheets is one of the ten tokens (tokens.css), times a scale the
// Display tray sets where a page follows it. A page's root may pass the
// reader's scale down (calc(1em * var(--reading-scale, 1))), a narrow window
// may cap a token (min() or clamp() with the token as the size), and the
// few sizes below are not text's: an icon's, a field's, a lockup's. Study's
// own stylesheets and its Greek take the ten in the phases that redraw them
// (SITE-FEATHERBOA-BUILD.md, Phases 9 to 13), and print keeps its points
// (Phase 8; src/scripts/CLAUDE.md, "Printing and handouts"), as a sheet's
// paper and the screens present mode shows a room keep their own (onPaper,
// onSlide; Phase 11). Each phase deletes its lines here.

import { test } from "node:test";
import assert from "node:assert/strict";
import { styleSources, declarations, onPaper, onSlide, unguarded } from "./helpers/featherboa-css.mjs";

/** Stylesheets a later phase redraws: its number. Study's own come onto the
 *  ten in the pass at the end of Phase 13 (SITE-FEATHERBOA-BUILD.md, Q374). */
const LATER = new Map([
  ["src/styles/desk.css", 13],
  ["src/styles/pages/desk-help.css", 13],
  // /sheets' own list and editor, which only the Sheets tour still shows,
  // until Phase 13 brings the tour into Study (SH-40) and they go.
  ["src/styles/pages/sheets-page.css", 13],
]);

/** A rule a later phase redraws, wherever it is: Study's own and its
 *  floating windows (the tour's offer and the Greek's commands), in the
 *  pass at the end of Phase 13 (Q374). The Greek's, in search as in Study,
 *  came onto the sizes in Phase 12. */
const LATER_RULE = /\.desk-|\.lit-window/;

/** Study's stylesheets a phase has redrawn, held whole: no rule in them
 *  waits for a later phase, whatever its class says. */
const WHOLE = new Set([
  // Scripture's panes of tabs (Phase 9b).
  "src/styles/desk-panes.css",
  "src/styles/desk-frame.css",
  // A sheet's page (Phase 11a).
  "src/styles/desk-sheet-page.css",
  // The Greek tab (Phase 12).
  "src/styles/desk-greek.css",
]);


/** Sizes that aren't text's, with why. */
const NOT_TEXT = new Map([
  // The kit's field: 16px keeps a phone from zooming in on it (kit.css), and
  // the search's ghost lies over its field's words, so it matches them.
  [".kit-field", "1rem"],
  [".searchbar__ghost", "1rem"],
  // A monospace face looks larger than the words around it at their size.
  [".fineprint code", "0.95em"],
  // An icon's glyph, sized in em by the button that holds it.
  [".lit-panel__close:not(.kit-icon)", "1.15rem"],
  [".applaunch-feature-icon--platforms", "17px"],
  // The Collective's lockup: the name in proportion to the dove beside it.
  [".lsc-lockup__name", "calc(var(--lockup-size) * 0.27)"],
  [".support-band__brand-text span:last-child", "calc(var(--brand-size) * 0.29)"],
]);

const TOKEN = String.raw`var\(--size-(?:headline|title|heading|subhead|scripture|text|margin|label|small-label|verse-number)\)`;
const SCALED = String.raw`(?:${TOKEN}|calc\(${TOKEN} \* var\(--[a-z-]+, 1\)\))`;
const OK = new RegExp(
  String.raw`^(?:inherit|100%|1em|calc\(1em \* var\(--[a-z-]+, ?1\)\)|${SCALED}|min\(${SCALED}, [0-9.]+(?:vw|cqi)\)|clamp\([^,]+, [^,]+, ${SCALED}\))$`,
);

/** The size inside a font shorthand, or null. */
function shorthandSize(value) {
  if (/^(?:inherit|initial|unset)$/.test(value.trim())) return "inherit";
  const m = value.match(/(var\(--size-[a-z-]+\)|calc\([^)]*\)\)|[0-9.]+(?:rem|em|px|%))\s*(?:\/|\s)/);
  return m ? m[1] : null;
}

function offList() {
  const bad = [];
  for (const { rel, css } of styleSources()) {
    if (LATER.has(rel) || rel === "src/styles/tokens.css") continue;
    for (const d of declarations(css)) {
      if (d.prop !== "font-size" && d.prop !== "font") continue;
      if (d.context.some((c) => /^@media print|^@page/.test(c) || /@media[^{]*\bprint\b/.test(c))) continue;
      const rule = d.context[d.context.length - 1] || "";
      if (!WHOLE.has(rel) && LATER_RULE.test(unguarded(rule))) continue;
      if (onPaper(rule) || onSlide(rule)) continue;
      const value = (d.prop === "font" ? shorthandSize(d.value) : d.value.trim())?.replace(/\s*!important$/, "");
      if (value === null || value === undefined) continue;
      if (NOT_TEXT.get(rule) === value) continue;
      if (OK.test(value)) continue;
      bad.push(`${rel}:${d.line} ${rule} { ${d.prop}: ${d.value} }`);
    }
  }
  return bad;
}

test("every text size is one of the ten (Checkpoint A)", () => {
  const bad = offList();
  assert.deepEqual(bad, [], `${bad.length} sizes off the ten:\n${bad.join("\n")}`);
});

test("a stylesheet held whole is read, rule by rule, and isn't waiting for a later phase", () => {
  const read = new Set(styleSources().map((s) => s.rel));
  for (const rel of WHOLE) {
    assert.ok(read.has(rel), `${rel} is not among the stylesheets read`);
    assert.ok(!LATER.has(rel), `${rel} is held whole and later too`);
  }
});

test("the size reader takes the tokens and refuses the rest", () => {
  for (const ok of [
    "var(--size-label)",
    "calc(var(--size-small-label) * var(--panel-scale, 1))",
    "calc(1em * var(--reading-scale, 1))",
    "min(calc(var(--size-title) * var(--heading-scale, 1)), 10vw)",
    "clamp(0.95rem, 4.6vw, var(--size-heading))",
    "inherit",
  ]) assert.match(ok, OK);
  for (const no of ["0.85rem", "14px", "calc(0.78rem * var(--panel-scale, 1))", "clamp(2rem, 4vw, 3rem)", "0.92em"]) assert.doesNotMatch(no, OK);
  assert.equal(shorthandSize("600 var(--size-small-label) / var(--leading-small-label) var(--font-control)"), "var(--size-small-label)");
  assert.equal(shorthandSize("500 0.75rem/1.35 var(--font-control)"), "0.75rem");
  assert.equal(shorthandSize("inherit"), "inherit");
});
