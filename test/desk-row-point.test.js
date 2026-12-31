// test/desk-row-point.test.js
//
// E334 (BVJ, 2026-12-28): pointing at an entry in the Notebook beside a
// chapter lights its words in the text, a note's as its icon does and a
// highlight's in its own color, stronger; in Study, in every LIT tab showing
// the chapter. Driven on the real row-point.js, notes-margin.js, and
// highlights.js; what the light looks like is CSS.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";
import { listenerSet } from "../src/lib/desk-store-core.mjs";
import { readFileSync } from "node:fs";
import { readTokens, resolve, parseColor, over, contrast } from "./helpers/featherboa-css.mjs";

globalThis.Highlight = class Highlight {
  constructor(...ranges) {
    this.ranges = ranges;
  }
};
CSS.highlights = new Map();

const { pointFromRows } = await import("../src/scripts/desk/row-point.js");
const { createHighlights } = await import("../src/scripts/desk/highlights.js");
const { createNotesMargin } = await import("../src/scripts/desk/notes-margin.js");

const ctx = () => ({ now: "2026-12-28T12:00:00.000Z", client: "web/test", contentVersion: "v1" });
const on = (kind, fields) => createRecord(kind, { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, ...fields }, ctx());
const quote = (exact) => ({ exact, prefix: "", suffix: "" });
const mouse = (el, type, relatedTarget = null) => el.dispatchEvent(new MouseEvent(type, { bubbles: type !== "mouseleave", relatedTarget }));
const words = (name) => (CSS.highlights.get(name)?.ranges ?? []).map(String);

/** A panel of rows, and what it was told. */
function panelOf(ids) {
  document.body.insertAdjacentHTML(
    "beforeend",
    `<aside id="panel"><h2>Notebook</h2><ul>${ids.map((id) => `<li data-id="${id}"><a href="#x">John 3:16</a><p><span>words</span></p></li>`).join("")}</ul></aside>`,
  );
  return document.getElementById("panel");
}

test("a row is pointed at from anywhere in it, told once, and let go off the rows and off the panel", () => {
  resetDom();
  const panel = panelOf(["a", "b"]);
  const told = [];
  pointFromRows(panel, (id) => told.push(id));
  const [a, b] = panel.querySelectorAll("li");
  mouse(a.querySelector("span"), "mouseover");
  mouse(a.querySelector("a"), "mouseover");
  assert.deepEqual(told, ["a"], "moving about in a row tells it once");
  mouse(b, "mouseover");
  mouse(panel.querySelector("h2"), "mouseover");
  assert.deepEqual(told, ["a", "b", null], "the panel's own heading is no row");
  mouse(b, "mouseover");
  mouse(panel, "mouseleave");
  assert.deepEqual(told, ["a", "b", null, "b", null]);
});

test("the keyboard points by the focus the browser shows, and a click's focus doesn't", () => {
  resetDom();
  const panel = panelOf(["a", "b"]);
  const told = [];
  pointFromRows(panel, (id) => told.push(id));
  const link = panel.querySelector("li a");
  let shown = true;
  link.matches = (sel) => (sel === ":focus-visible" ? shown : Element.prototype.matches.call(link, sel));
  link.focus();
  link.blur();
  assert.deepEqual(told, ["a", null]);
  shown = false;
  link.focus();
  assert.deepEqual(told, ["a", null], "nothing stays lit once the pointer has gone");
});

test("a note pointed at in the Notebook has its words shaded, its notes hidden or shown, until it is let go", async () => {
  resetDom();
  document.body.innerHTML = `<div class="chapter-paragraphs"><p id="line">For God so loved the world.</p></div>`;
  const range = document.createRange();
  range.selectNodeContents(document.getElementById("line"));
  const note = on("note", { body: "loved", marker: "heart" });
  const margin = createNotesMargin({
    store: { subscribe: () => () => {}, all: async () => [], byChapter: async () => [] },
    source: {
      textBox: document.querySelector(".chapter-paragraphs"),
      lineEl: () => document.getElementById("line"),
      owns: () => true,
      placed: (records) => records.map((record) => ({ record, range })),
      load: async () => ({ notes: [note], bookmarks: [], highlights: [] }),
    },
    onEdit: () => {},
  });
  await settle(30);
  // The floating Notebook hides the margin's notes; its entries still point.
  for (const hidden of [false, true]) {
    document.documentElement.toggleAttribute("data-desk-shown", hidden);
    margin.point(note.id);
    assert.deepEqual(words("desk-note-words"), ["For God so loved the world."]);
    margin.point("another record's");
    assert.deepEqual(words("desk-note-words"), []);
    margin.point(note.id);
    margin.point(null);
    assert.ok(!CSS.highlights.has("desk-note-words"));
  }
  document.documentElement.removeAttribute("data-desk-shown");
});

test("a highlight pointed at is drawn once more in its own color over the rest, and goes when it is let go or removed", async () => {
  resetDom();
  CSS.highlights.clear();
  document.body.innerHTML = `<article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
      <div class="chapter-paragraphs"><p><span data-verse="16"><sup class="vn" id="v16">16</sup>For God so loved the world.</span></p></div>
    </article>`;
  const pink = on("highlight", { color: "pink", quote: quote("so loved") });
  const blue = on("highlight", { color: "blue", quote: quote("the world") });
  let kept = [pink, blue];
  const listeners = listenerSet();
  const store = { subscribe: (fn, filter) => listeners.add(fn, filter), byChapter: async () => kept };
  const highlights = createHighlights({ store });
  await settle(30);
  assert.deepEqual([words("desk-hl-pink"), words("desk-hl-blue")], [["so loved"], ["the world"]]);
  highlights.point(pink.id);
  assert.deepEqual(words("desk-hl-pointed-pink"), ["so loved"]);
  assert.ok(CSS.highlights.get("desk-hl-pointed-pink").priority > CSS.highlights.get("desk-hl-pink").priority, "over the tint, not under it");
  assert.deepEqual(words("desk-hl-pink"), ["so loved"], "the tint itself stays");
  highlights.point(blue.id);
  assert.ok(!CSS.highlights.has("desk-hl-pointed-pink"));
  assert.deepEqual(words("desk-hl-pointed-blue"), ["the world"]);
  // Removed under the pointer.
  kept = [pink];
  listeners.notify([blue.id], "local", ["highlight"]);
  await settle(30);
  assert.ok(!CSS.highlights.has("desk-hl-pointed-blue"));
  assert.ok(!CSS.highlights.has("desk-hl-blue"));
  highlights.point(pink.id);
  highlights.point(null);
  assert.ok(!CSS.highlights.has("desk-hl-pointed-pink"));
});

test("a row of the Notebook's own list in Study is a row, and a passage in a list of something else isn't", () => {
  resetDom();
  document.body.innerHTML = `<main id="study"><div role="listbox"><div class="kit-row desk-nb__row" data-id="n" role="option"><span>words</span></div></div>
    <div class="desk-nb__row" id="collection"><button data-id="other">Show</button></div></main>`;
  const told = [];
  pointFromRows(document.getElementById("study"), (id) => told.push(id));
  mouse(document.querySelector("[data-id=n] span"), "mouseover");
  mouse(document.querySelector("#collection button"), "mouseover");
  assert.deepEqual(told, ["n", null]);
});

test("in Study a note's words are shaded and a highlight drawn stronger, in every LIT tab showing the chapter", async () => {
  resetDom();
  CSS.highlights.clear();
  const tab = `<div class="desk-lit"><section class="desk-lit__chapter" data-key="john 3" data-book="john" data-chapter="3">
      <div class="chapter-paragraphs"><p><span data-verse="16"><sup class="vn">16</sup>For God so loved the world.</span> <span data-verse="17"><sup class="vn">17</sup>God sent the Son.</span></p></div>
    </section></div>`;
  document.body.innerHTML = `<main data-desk-page>${tab}${tab}</main>`;
  const { addDeskText } = await import("../src/scripts/desk/page.js");
  const offs = [...document.querySelectorAll(".desk-lit")].map((el) => addDeskText(el));
  const words1 = on("note", { body: "loved", marker: "heart", quote: quote("so loved") });
  const verse = on("note", { body: "sent", marker: "note", verse: 17, endVerse: 17 });
  const pink = on("highlight", { color: "pink", quote: quote("the world") });
  let kept = [words1, verse, pink];
  const listeners = listenerSet();
  const store = { subscribe: (fn, filter) => listeners.add(fn, filter), byChapter: async () => kept };
  const highlights = createHighlights({ store });
  await settle(60);
  assert.ok(!CSS.highlights.has("desk-note-words"), "nothing is shaded until a row is pointed at");
  highlights.point(words1.id);
  assert.deepEqual(words("desk-note-words"), ["so loved", "so loved"]);
  assert.ok(!CSS.highlights.has("desk-hl-pointed-pink"));
  highlights.point(verse.id);
  assert.deepEqual(words("desk-note-words").map((w) => w.trim()), ["God sent the Son.", "God sent the Son."], "a note on a whole verse shades the verse");
  highlights.point(pink.id);
  assert.ok(!CSS.highlights.has("desk-note-words"));
  assert.deepEqual(words("desk-hl-pointed-pink"), ["the world", "the world"]);
  // Deleted under the pointer.
  highlights.point(words1.id);
  kept = [verse, pink];
  listeners.notify([words1.id], "local", ["note"]);
  await settle(60);
  assert.ok(!CSS.highlights.has("desk-note-words"));
  highlights.point(verse.id);
  highlights.point(null);
  assert.ok(!CSS.highlights.has("desk-note-words"));
  for (const off of offs) off();
});

test("the stronger color keeps the words at 4.5:1 and stands apart from the highlight at rest, by day and by night", () => {
  const css = readFileSync(new URL("../src/styles/desk-sheet-view.css", import.meta.url), "utf8");
  const desk = readFileSync(new URL("../src/styles/desk.css", import.meta.url), "utf8");
  const { day, night } = readTokens();
  const [light, dark] = [css.slice(css.indexOf(":root {")), css.slice(css.indexOf(':root[data-theme="dark"] {'))];
  for (const color of ["yellow", "green", "blue", "pink"]) {
    assert.match(desk, new RegExp(`::highlight\\(desk-hl-pointed-${color}\\) \\{\\s*background-color: var\\(--desk-hl-${color}\\);`), "its own tint, over itself");
    for (const [name, theme, block] of [["day", day, light], ["night", night, dark]]) {
      const token = (t) => parseColor(resolve(`var(${t})`, theme));
      const tint = parseColor(block.match(new RegExp(`--desk-hl-${color}:\\s*([^;]+);`))[1]);
      const rest = over(tint, token("--color-page"));
      const pointed = over(tint, rest);
      const words = contrast(over(token("--color-text"), pointed), pointed);
      assert.ok(words >= 4.5, `${color} by ${name}: the words are ${words.toFixed(2)}:1`);
      const apart = Math.hypot(...[0, 1, 2].map((i) => pointed[i] - rest[i]));
      assert.ok(apart > 20, `${color} by ${name}: ${apart.toFixed(0)} from the highlight at rest`);
    }
  }
});
