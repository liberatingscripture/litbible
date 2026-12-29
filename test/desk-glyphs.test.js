// test/desk-glyphs.test.js
//
// The note markers' drawings, and the bookmark's mark beside them. The
// `ribbon` marker (E42's awareness ribbon; named `bookmark` until E10) left
// the format on 2026-11-23 (step 4d), so it has no drawing of its own.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { glyph } from "../src/scripts/desk/glyphs.js";
import { MARKERS } from "../src/lib/desk-records.mjs";
import { ICONS } from "../src/lib/icons.mjs";

test("every note marker has its own drawing, in the 24-unit box", () => {
  const drawn = MARKERS.map((m) => glyph(m));
  assert.equal(new Set(drawn).size, MARKERS.length);
  for (const svg of drawn) assert.match(svg, /viewBox="0 0 24 24"/);
});

// E333: the Android app's icons (Google's Material Symbols) in its shades
// (NoteType.kt), light and dark.
const APP_SHADES = {
  emphasis: ["#C5281C", "#F2655A"],
  question: ["#1A4FA0", "#6F9BE8"],
  heart: ["#C2185B", "#F06292"],
  lightbulb: ["#6A3DB5", "#A98AE6"],
  flame: ["#C2410C", "#F0814A"],
};

test("E333: a colored marker is one drawing in the app's light shade, which desk.css darkens on a screen alone", () => {
  assert.deepEqual(Object.keys(APP_SHADES).sort(), MARKERS.filter((m) => m !== "note").sort());
  const css = readFileSync(new URL("../src/styles/desk.css", import.meta.url), "utf8");
  const system = css.match(/@media screen \{\s*@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme="light"\]\) \{([^}]*--marker-[^}]*)\}/)?.[1] ?? "";
  const chosen = css.match(/\}\s*\}\s*:root\[data-theme="dark"\] \{([^}]*--marker-[^}]*)\}/)?.[1] ?? "";
  for (const [marker, [light, dark]] of Object.entries(APP_SHADES)) {
    assert.match(glyph(marker), new RegExp(`<path class="desk-marker--${marker}" fill="${light}"`));
    assert.match(css, new RegExp(`\\.desk-marker--${marker} \\{\\s*fill: var\\(--marker-${marker}, ${light}\\);`, "i"));
    for (const rule of [system, chosen]) assert.match(rule, new RegExp(`--marker-${marker}: ${dark};`, "i"));
  }
});

test("E333: the plain note is the Note button's icon, in the text's color", () => {
  assert.ok(glyph("note").includes(ICONS.note), "Lucide's drawing, as the menu's Note button has it");
  assert.match(glyph("note"), /stroke="currentColor" stroke-width="1\.5"/);
});

test("4d: the retired ribbon marker draws as the plain note, like any marker this code doesn't know", () => {
  assert.equal(glyph("ribbon"), glyph("note"));
  assert.equal(glyph("spark"), glyph("note"));
  assert.equal(glyph("constructor"), glyph("note"));
  assert.equal(glyph(undefined), glyph("note"));
});

// BVJ, 2026-12-12: "make sure the glyph used for what is being used as
// bookmarks (the red ribbon) is the one from Lucide."
test("the bookmark's mark is Lucide's bookmark, and is no note marker", () => {
  const bookmark = glyph("bookmark", "desk-bookmark-mark__glyph");
  assert.match(bookmark, /viewBox="0 0 24 24"/);
  assert.match(bookmark, /data-icon="bookmark"/);
  assert.ok(bookmark.includes(ICONS.bookmark), "Lucide's drawing, as the menu's Bookmark button has it");
  assert.match(bookmark, /class="desk-bookmark-mark__glyph"/);
  assert.match(bookmark, /aria-hidden="true"/);
  assert.notEqual(bookmark, glyph("note"));
  assert.ok(!MARKERS.includes("bookmark"));
});
