// "Ten sizes" (SITE-FEATHERBOA.md, "Type"): every text size in the site's
// stylesheets is one of the ten tokens (tokens.css), times a scale the
// Display tray sets where a page follows it. A page's root may pass the
// reader's scale down (calc(1em * var(--reading-scale, 1))), a narrow window
// may cap a token (min() or clamp() with the token as the size), and the
// few sizes below are not text's: an icon's, a field's, a lockup's. Study's
// own stylesheets and its Greek came onto the ten in the phases that redrew
// them (SITE-FEATHERBOA-BUILD.md, Phases 9 to 12) and the pass at the end of
// Phase 13 (Q374), but for the sync's, which waits (LATER). Print keeps its
// points (Phase 8; src/scripts/CLAUDE.md, "Printing and handouts"), as a
// sheet's paper and the screens present mode shows a room keep their own
// (onPaper, onSlide; Phase 11).

import { test } from "node:test";
import assert from "node:assert/strict";
import { styleSources, declarations, onPaper, onSlide } from "./helpers/featherboa-css.mjs";

/** Stylesheets that wait for a step after the run, by what they wait for:
 *  the sync's, for the session on the sync (Q135, BVJ's yes at Checkpoint
 *  A). Study's own came onto the ten in the pass at the end of Phase 13
 *  (SITE-FEATHERBOA-BUILD.md, Q374), which emptied the rest of this list. */
const LATER = new Map([
  ["src/styles/desk-sync.css", "the sync's session"],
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

/** Home's claim (four fifths of the Headline) and question, the three parts
 *  of its name (Q162), the line under it (Q460; a third larger, E317), and
 *  the letter's last four lines (E247) are the sizes BVJ chose from the
 *  mockups, each held in --home-size (home.css; its numbers are
 *  test/home-front.test.js's). The line's grows from it as far as the
 *  column holds, never below it. */
const HOME_RULE = /^(?:(?:html\[data-font="dyslexic"\] )?\.home-(?:claim|question|name|name__lit|for)|\.home-letter__line, \.home-letter__body)$/;
const HOME_SIZE = /^(?:calc\(var\(--home-size\) \* var\(--heading-scale, 1\)\)|min\(calc\(var\(--home-size\) \* var\(--heading-scale, 1\)\), [0-9.]+cqi\)|max\(calc\(var\(--home-size\) \* var\(--heading-scale, 1\)\), min\(calc\(var\(--home-size\) \* 4 \/ 3 \* var\(--heading-scale, 1\)\), [0-9.]+cqi\)\))$/;

const TOKEN = String.raw`var\(--size-(?:headline|title|heading|subhead|scripture|text|margin|label|small-label|verse-number)\)`;
// A scale is a factor that falls back to 1, or to another scale that does: the
// Sheets tour's link follows the Sheets pane's where it has one, Study's elsewhere.
const SCALE = String.raw`var\(--[a-z-]+, (?:1|var\(--[a-z-]+, 1\))\)`;
const SCALED = String.raw`(?:${TOKEN}|calc\(${TOKEN} \* ${SCALE}\))`;
const OK = new RegExp(
  String.raw`^(?:inherit|100%|1em|calc\(1em \* var\(--[a-z-]+, ?1\)\)|${SCALED}|min\(${SCALED}, [0-9.]+(?:vw|cqi)\)|clamp\([^,]+, [^,]+, ${SCALED}\))$`,
);

/** The size inside a font shorthand, or null. */
function shorthandSize(value) {
  if (/^(?:inherit|initial|unset)$/.test(value.trim())) return "inherit";
  const m = value.match(/(var\(--size-[a-z-]+\)|calc\([^)]*\)\)|[0-9.]+(?:rem|em|px|%))\s*(?:\/|\s)/);
  return m ? m[1] : null;
}

/** Sizes off the ten: every stylesheet's but those waiting, or one's alone. */
function offList({ only } = {}) {
  const bad = [];
  for (const { rel, css } of styleSources()) {
    if (only ? rel !== only : LATER.has(rel) || rel === "src/styles/tokens.css") continue;
    for (const d of declarations(css)) {
      if (d.prop !== "font-size" && d.prop !== "font") continue;
      if (d.context.some((c) => /^@media print|^@page/.test(c) || /@media[^{]*\bprint\b/.test(c))) continue;
      const rule = d.context[d.context.length - 1] || "";
      if (onPaper(rule) || onSlide(rule)) continue;
      const value = (d.prop === "font" ? shorthandSize(d.value) : d.value.trim())?.replace(/\s*!important$/, "");
      if (value === null || value === undefined) continue;
      if (NOT_TEXT.get(rule) === value) continue;
      if (rel === "src/styles/pages/home.css" && HOME_RULE.test(rule) && HOME_SIZE.test(value)) continue;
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

test("each stylesheet waiting is read and still has sizes off the ten (what brings it on deletes its entry)", () => {
  const read = new Set(styleSources().map((s) => s.rel));
  for (const rel of LATER.keys()) {
    assert.ok(read.has(rel), `${rel} is not among the stylesheets read`);
    assert.ok(offList({ only: rel }).length > 0, `${rel} has nothing off the ten: delete its entry in LATER`);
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
