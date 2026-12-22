// test/desk-notes-margin-tint.test.js
//
// What a margin note lies on (RP-19: "a pale sunshine tint with a sunshine
// bar down the left edge"): --color-own-tint in tokens.css, the reader's own
// color mixed into the page, opaque. Every word a note carries, and every
// state the kit gives its controls, keeps 4.5:1 on it by day and by night;
// computed with the WCAG 2 formula from the tokens themselves, so a change of
// sunshine or of the page that drags a note's words under fails here.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readTokens, resolve, parseColor, over, contrast } from "./helpers/featherboa-css.mjs";

const { day, night, nightMedia, nightAttr } = readTokens();
const color = (theme, name) => parseColor(resolve(`var(${name})`, theme));

/** A `color-mix(in srgb, A p%, B)` of two opaque colors, as the browser mixes it. */
function mixed(theme, name) {
  const value = resolve(theme.get(name), theme);
  const m = value.match(/^color-mix\(in srgb,\s*(\S+)\s+([\d.]+)%,\s*(\S+)\)$/);
  assert.ok(m, `${name} is a color-mix in srgb: ${value}`);
  const [a, b] = [parseColor(m[1]), parseColor(m[3])];
  assert.equal(a[3], 1, "the reader's own is opaque");
  assert.equal(b[3], 1, "the page is opaque");
  return over([...a.slice(0, 3), Number(m[2]) / 100], b);
}

const THEMES = [["day", day], ["night", night]];
const hex = (c) => `#${c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase()}`;

test("the tint is the reader's own over the page, in all three blocks, night's the same twice", () => {
  assert.match(day.get("--color-own-tint"), /^color-mix\(in srgb, var\(--color-own\) \d+%, var\(--color-page\)\)$/);
  assert.match(nightMedia.get("--color-own-tint"), /^color-mix\(in srgb, var\(--color-own\) \d+%, var\(--color-page\)\)$/);
  assert.equal(nightAttr.get("--color-own-tint"), nightMedia.get("--color-own-tint"), "the followed and the forced night agree");
  // Today's values, for the record (the report's figures): #FBF2D3 by day, #2A260F by night.
  assert.equal(hex(mixed(day, "--color-own-tint")), "#FBF2D3");
  assert.equal(hex(mixed(night, "--color-own-tint")), "#2A260F");
});

test("the tint is pale: a note sits on the page without standing apart from it by color alone", () => {
  for (const [name, theme] of THEMES) {
    const r = contrast(mixed(theme, "--color-own-tint"), color(theme, "--color-page"));
    assert.ok(r > 1.02, `${name}: ${r.toFixed(2)}, it can be seen`);
    assert.ok(r < 1.25, `${name}: ${r.toFixed(2)}, it stays a tint`);
  }
});

// What stands on the tint, and the least each keeps: the note's words (ink),
// its heading (the second ink), its marker's glyph and a circle's (the third
// ink), Edit and "N more notes" (the press green), and a flag's words (red).
const WORDS = [
  ["the note's words", "--color-text", 4.5],
  ["its heading, “Your note · verse 5”", "--color-text-2", 4.5],
  ["its marker's glyph", "--color-text-3", 4.5],
  ["Edit and “N more notes”", "--color-press", 4.5],
  ["a flag's words", "--color-danger", 4.5],
];

for (const [what, token, least] of WORDS) {
  test(`on the tint, ${what} keep ${least}:1, at rest, pointed at and pressed, by day and by night`, () => {
    for (const [name, theme] of THEMES) {
      const rest = mixed(theme, "--color-own-tint");
      // The kit's row and buttons lay a tint over what they sit on when
      // pointed at (--color-tint) and when pressed or open (--color-tint-strong).
      for (const [state, ground] of [
        ["at rest", rest],
        ["pointed at", over(color(theme, "--color-tint"), rest)],
        ["pressed", over(color(theme, "--color-tint-strong"), rest)],
      ]) {
        const r = contrast(over(color(theme, token), ground), ground);
        assert.ok(r >= least, `${name}, ${state}: ${r.toFixed(2)}`);
      }
    }
  });
}

test("the bar is the reader's own color itself, and the note is never told by it alone (RP-21)", () => {
  const css = readFileSync(new URL("../src/styles/desk.css", import.meta.url), "utf8");
  const rule = css.match(/\n\.desk-note \{([^}]*)\}/);
  assert.ok(rule, "desk.css has a .desk-note rule");
  assert.match(rule[1], /border-left:\s*3px solid var\(--color-own\)/);
  assert.match(rule[1], /background:\s*var\(--color-own-tint\)/);
  assert.doesNotMatch(rule[1], /box-shadow/, "flat: only what floats casts the shadow");
  // By day the bar is too pale to tell a note by (1.4:1 on the page), so the
  // heading's words do that; at night it reads as a mark.
  const bar = (theme) => contrast(color(theme, "--color-own"), color(theme, "--color-page"));
  assert.ok(bar(day) < 3, `by day the bar is ${bar(day).toFixed(2)}:1, a decoration`);
  assert.ok(bar(night) >= 3, `at night ${bar(night).toFixed(2)}:1`);
});
