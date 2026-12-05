// test/desk-notes-margin-markup.test.js
//
// A margin note as Featherboa's Phase 5 draws it (RP-19 to RP-21), driven on
// the real notes-margin.js: headed "Your note · verse 5" (or "verses 5–7"),
// led by its marker's glyph unless it is the plain note, and every control
// the kit's by class (a row over the note, Edit and "N more notes" plain
// buttons, a circle the icon button), so no desk rule draws one. What they
// look like is CSS (desk-notes-margin-tint, desk-note-glyph-row); what is
// held here is what the page shows and says.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";

const { createNotesMargin } = await import("../src/scripts/desk/notes-margin.js");
const { closePanel } = await import("../src/scripts/lit-panel.js");

const ctx = () => ({ now: "2026-11-28T12:00:00.000Z", client: "web/test", contentVersion: "v1" });
const note = (fields) =>
  createRecord("note", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, body: "loved", marker: "note", ...fields }, ctx());

/** The margin over one line of John 3, the text ending `right` px into happy-dom's 1024px window. */
async function margin(notes, { right = 600, showVerse = null } = {}) {
  resetDom();
  closePanel({ force: true });
  document.body.innerHTML = `<div class="chapter-paragraphs"><p id="line">For God so loved the world.</p></div>`;
  const textBox = document.querySelector(".chapter-paragraphs");
  textBox.getBoundingClientRect = () => ({ left: right - 600, right, top: 0, bottom: 5000, width: 600, height: 5000 });
  const range = document.createRange();
  range.selectNodeContents(document.getElementById("line"));
  const source = {
    textBox,
    lineEl: () => document.getElementById("line"),
    owns: () => true,
    placed: (records) => records.map((record) => ({ record, range })),
    load: async () => ({ notes, bookmarks: [], highlights: [] }),
  };
  const store = { subscribe: () => () => {}, all: async () => [], byChapter: async () => [] };
  createNotesMargin({ store, source, onEdit: () => {}, showVerse });
  await settle(30);
}

const one = () => document.querySelector(".desk-notes .desk-note");
const classes = (el) => [...el.classList];

test("a note on one verse is headed “Your note · verse 16,” for the eye alone", async () => {
  await margin([note({})]);
  const head = one().querySelector(".desk-note__toggle > .desk-note__head");
  assert.ok(head, "the heading is in the note's toggle");
  assert.equal(head.textContent, "Your note · verse 16");
  assert.equal(head.getAttribute("aria-hidden"), "true", "the row's name says it, with the words it hangs on");
  assert.equal(head.querySelector("svg"), null, "the plain note has no glyph: “Your note” names it");
});

test("a note on a range is headed with both ends and an en dash", async () => {
  await margin([note({ verse: 16, endVerse: 18 })]);
  assert.equal(one().querySelector(".desk-note__head").textContent, "Your note · verses 16–18");
});

test("a note with another marker leads its heading with that marker's glyph", async () => {
  await margin([note({ marker: "question" })]);
  const head = one().querySelector(".desk-note__head");
  const svg = head.firstElementChild;
  assert.ok(svg && svg.tagName.toLowerCase() === "svg", "the glyph comes first");
  assert.ok(svg.classList.contains("desk-note__glyph"));
  assert.equal(svg.getAttribute("aria-hidden"), "true");
  assert.equal(head.textContent, "Your note · verse 16", "the words are the same");
});

test("the note's control is the kit's row, named for the words it hangs on and described by the note", async () => {
  await margin([note({ body: "the whole world" })]);
  const el = one();
  const hit = el.querySelector(".desk-note__toggle > .desk-note__hit");
  assert.ok(hit, "the row is in the toggle");
  assert.equal(hit.tagName, "BUTTON");
  assert.ok(classes(hit).includes("kit-row"), classes(hit).join(" "));
  assert.equal(hit.getAttribute("aria-expanded"), "false");
  assert.equal(hit.textContent, "Your note on John 3:16", "its name, the reader's own (no colon after it)");
  const text = el.querySelector(".desk-note__text");
  assert.equal(hit.getAttribute("aria-describedby"), text.id);
  assert.equal(text.textContent, "the whole world");
  assert.equal(hit.contains(text), false, "the words lie beside the row, so a link in them can be pressed");
});

test("Edit is the kit's plain button, the note's own, named for the note", async () => {
  await margin([note({})]);
  const edit = one().querySelector(":scope > .desk-note__edit");
  assert.ok(edit);
  assert.deepEqual(classes(edit), ["kit-btn", "kit-btn--plain", "desk-note__edit"]);
  assert.equal(edit.textContent, "Edit your note on John 3:16");
});

test("a note's quote leads its row's name, curly and with the comma inside", async () => {
  const quoted = note({ quote: { exact: "loved the world" } });
  await margin([quoted]);
  assert.equal(one().querySelector(".desk-note__hit").textContent, "Your note on ‘loved the world,’ John 3:16");
});

test("“N more notes” is the kit's plain button", async () => {
  await margin(Array.from({ length: 7 }, (_, i) => note({ body: `n${i}` })), { showVerse: () => {} });
  const more = document.querySelector(".desk-notes > .desk-note__more");
  assert.ok(more);
  assert.deepEqual(classes(more), ["kit-btn", "kit-btn--plain", "desk-note__more"]);
  assert.equal(more.textContent, "2 more notes");
});

test("with no room for a note in full, a note is its glyph alone, the kit's icon button", async () => {
  await margin([note({ marker: "question" })], { right: 900 });
  assert.equal(document.querySelector(".desk-notes .desk-note"), null);
  const circle = document.querySelector(".desk-notes > .desk-circle");
  assert.ok(circle);
  assert.deepEqual(classes(circle), ["kit-icon", "desk-circle"]);
  assert.equal(circle.getAttribute("aria-label"), "Your note on John 3:16");
  assert.ok(circle.querySelector("svg.desk-glyph"), "its marker's glyph");
});

test("a circle opens its note with the same heading and Edit, the kit's plain button", async () => {
  await margin([note({ verse: 16, endVerse: 17, marker: "question", body: "so loved" })], { right: 900 });
  document.querySelector(".desk-circle").click();
  await settle(10);
  const pop = document.querySelector(".desk-note-pop");
  assert.ok(pop, "the popover is open");
  assert.equal(pop.getAttribute("role"), "dialog");
  assert.equal(pop.getAttribute("aria-label"), "Your note on John 3:16–17");
  const head = pop.querySelector(".desk-note-pop__head > .desk-note__head");
  assert.equal(head.textContent, "Your note · verses 16–17");
  assert.ok(head.querySelector("svg.desk-note__glyph"), "led by the Question marker's glyph");
  const edit = pop.querySelector(".desk-note-pop__head > .desk-note-pop__edit");
  assert.deepEqual(classes(edit), ["kit-btn", "kit-btn--plain", "desk-note-pop__edit"]);
  assert.equal(edit.textContent, "Edit your note on John 3:16–17");
  assert.equal(pop.querySelector(".desk-note-pop__text").textContent, "so loved");
  closePanel({ force: true });
});
