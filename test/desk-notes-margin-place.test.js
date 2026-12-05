// test/desk-notes-margin-place.test.js
//
// Where the reader's notes go on the reading page since Featherboa's Phase 5
// (SITE-FEATHERBOA.md, "The margin"): right of the text, 24px off it, 296px
// wide where the window holds that, narrower where it doesn't, then circles,
// then nothing; clear of the minimized Notebook's tab; none while the panel
// shows (BS-15), when bookmarks keep their place on the text's left (Q120).
// And "N more notes" opens This verse in the notes' own chapter, which on a
// page that reads on may be one loaded below the page's (Q121). On the Read
// page's three panes (BVJ, 2026-11-29) the notes are circles in the left
// pane, nearest the text, the marks' lanes outward from them, and a circle's
// note opens over that pane or, where it holds too little, over the
// Notebook's. Driven on the real notes-margin.js; happy-dom's window is
// 1024px wide and lays nothing out, so the text's box and its lines are given.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";
import { TAB_EDGE, TAB_GAP, TAB_WIDTH } from "../src/lib/desk-margin.mjs";
import {
  BOOKMARK_MARK,
  CIRCLE,
  CIRCLE_GAP,
  EDGE,
  MARK_GAP,
  NOTE_GAP,
  NOTE_WIDTH,
  PANE_LANE_GAP,
  PANE_NOTE_GAP,
  PANE_POP_GAP,
  paneIcons,
} from "../src/lib/desk-notes.mjs";

const { createNotesMargin } = await import("../src/scripts/desk/notes-margin.js");

const VIEW = 1024;
const root = document.documentElement;
const ctx = () => ({ now: "2026-11-28T12:00:00.000Z", client: "web/test", contentVersion: "v1" });
const note = (fields) =>
  createRecord("note", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, body: "loved", marker: "note", ...fields }, ctx());
const bookmark = (fields) => createRecord("bookmark", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, ...fields }, ctx());

/**
 * The margin beside a text from `left` to `right`. Each record's words are on
 * a line `tops[chapter]` px down (one line per chapter, as a page reading on
 * holds chapters one under another).
 */
async function margin({ notes = [], bookmarks = [], left = 100, right = 700, tops = { 3: 100 }, showVerse = null, showInNotebook = null } = {}) {
  resetDom();
  document.body.innerHTML = `<div class="chapter-paragraphs"><p id="line">For God so loved the world.</p></div>`;
  const textBox = document.querySelector(".chapter-paragraphs");
  textBox.getBoundingClientRect = () => ({ left, right, top: 0, bottom: 5000, width: right - left, height: 5000 });
  const line = document.getElementById("line");
  const rangeAt = (top) => {
    const range = document.createRange();
    range.selectNodeContents(line);
    const rect = { top, bottom: top + 30, left, right: left + 80, width: 80, height: 30 };
    range.getClientRects = () => [rect];
    range.getBoundingClientRect = () => rect;
    return range;
  };
  const ranges = Object.fromEntries(Object.entries(tops).map(([ch, top]) => [ch, rangeAt(top)]));
  const source = {
    textBox,
    lineEl: () => line,
    owns: () => true,
    placed: (records) => records.map((record) => ({ record, range: ranges[record.chapter] })),
    load: async () => ({ notes, bookmarks, highlights: [] }),
  };
  const store = { subscribe: () => () => {}, all: async () => [], byChapter: async () => [] };
  createNotesMargin({ store, source, onEdit: () => {}, showVerse, showInNotebook });
  await settle(30);
}

/**
 * The Notebook's state on <html>: closed, minimized (floating, its tab at the
 * edge), shown (floating, expanded), or "panes", the right pane beside the text.
 */
function notebook(state) {
  root.removeAttribute("data-desk-panel");
  root.removeAttribute("data-desk-shown");
  root.removeAttribute("data-desk-panes");
  if (state !== "closed") root.setAttribute("data-desk-panel", "open");
  if (state === "shown" || state === "panes") root.setAttribute("data-desk-shown", "");
  if (state === "panes") root.setAttribute("data-desk-panes", "");
}

const px = (el, prop) => parseFloat(el.style[prop]);
const notesDrawn = () => [...document.querySelectorAll(".desk-notes .desk-note")];
const circles = () => [...document.querySelectorAll(".desk-notes .desk-circle")];

test("a note sits 24px right of the text and is 296px wide where the window holds that", async () => {
  notebook("closed");
  await margin({ notes: [note({})], right: 600 });
  const [el] = notesDrawn();
  assert.ok(el, "drawn in full");
  assert.equal(px(el, "left"), 600 + NOTE_GAP);
  assert.equal(px(el, "width"), NOTE_WIDTH);
  assert.equal(NOTE_GAP, 24);
  assert.equal(NOTE_WIDTH, 296);
});

test("where the window holds less, a note narrows, keeping its gap from the text and the window's edge", async () => {
  notebook("closed");
  await margin({ notes: [note({})], right: 780 });
  const [el] = notesDrawn();
  assert.ok(el, "still in full: 244px beside the text");
  assert.equal(px(el, "left"), 780 + NOTE_GAP);
  assert.equal(px(el, "width"), VIEW - 780 - NOTE_GAP - EDGE);
  assert.ok(px(el, "width") < NOTE_WIDTH);
});

test("with less room still, each note is a circle, the first nearest the text", async () => {
  notebook("closed");
  await margin({ notes: [note({ body: "a" }), note({ body: "b" })], right: 850 });
  assert.equal(notesDrawn().length, 0);
  const [a, b] = circles();
  assert.ok(a && b);
  assert.equal(px(a, "left"), 850 + NOTE_GAP);
  assert.equal(px(b, "left"), 850 + NOTE_GAP + CIRCLE + CIRCLE_GAP, "the second beside it, 4px apart");
  assert.equal(px(a, "top"), px(b, "top"));
  assert.ok(px(b, "left") + CIRCLE <= VIEW - EDGE);
});

test("with no room even for a circle, the margin draws no note", async () => {
  notebook("closed");
  await margin({ notes: [note({})], right: 960 });
  assert.equal(notesDrawn().length, 0);
  assert.equal(circles().length, 0);
  assert.equal(document.querySelector(".desk-notes").hidden, true);
});

test("with the Notebook minimized, a note keeps 8px from its tab", async () => {
  notebook("minimized");
  try {
    await margin({ notes: [note({})], right: 650 });
    const [el] = notesDrawn();
    assert.ok(el);
    const tabLeft = VIEW - TAB_EDGE - TAB_WIDTH;
    assert.equal(px(el, "left") + px(el, "width"), tabLeft - TAB_GAP, "it ends TAB_GAP before the tab");
    // The same text with the Notebook closed: nothing at the edge, so the full width.
    notebook("closed");
    await settle(30);
    assert.equal(px(notesDrawn()[0], "width"), NOTE_WIDTH);
  } finally {
    notebook("closed");
  }
});

test("while the Notebook panel shows, the margin draws no notes, and a bookmark keeps its place left of the text", async () => {
  notebook("shown");
  try {
    await margin({ notes: [note({})], bookmarks: [bookmark({})], left: 200, right: 700 });
    assert.equal(notesDrawn().length, 0, "the panel's Notes list holds them (BS-15)");
    assert.equal(circles().length, 0);
    const mark = document.querySelector(".desk-notes .desk-bookmark-mark");
    assert.ok(mark, "the bookmark is drawn");
    assert.equal(px(mark, "left"), 200 - MARK_GAP - BOOKMARK_MARK);
    // Minimized, the notes come back, on the right; the bookmark stays put.
    notebook("minimized");
    await settle(30);
    assert.equal(notesDrawn().length, 1);
    assert.equal(px(notesDrawn()[0], "left"), 700 + NOTE_GAP);
    assert.equal(px(document.querySelector(".desk-notes .desk-bookmark-mark"), "left"), 200 - MARK_GAP - BOOKMARK_MARK);
  } finally {
    notebook("closed");
  }
});

test("a bookmark's mark is a button that shows its row in the Notebook, its glyph where the picture's was", async () => {
  notebook("minimized");
  try {
    const shown = [];
    const kept = bookmark({});
    await margin({ bookmarks: [kept], left: 200, right: 700, showInNotebook: (r) => shown.push(r.id) });
    const mark = document.querySelector(".desk-notes .desk-bookmark-mark");
    assert.equal(mark.tagName, "BUTTON");
    assert.equal(mark.type, "button");
    assert.equal(mark.dataset.id, kept.id);
    assert.equal(mark.getAttribute("aria-label"), "Bookmark that stays put, John 3:16. Show in Notebook");
    assert.equal(mark.dataset.tip, "Bookmark that stays put, John 3:16. Show in Notebook", "the shared tooltip, not the browser's");
    // The kit's 1px edge is round the glyph, so the button sits 1px up and left.
    assert.equal(px(mark, "left"), 200 - MARK_GAP - BOOKMARK_MARK - 1);
    assert.equal(px(mark, "top"), 100 + (30 - BOOKMARK_MARK) / 2 - 1);
    mark.click();
    assert.deepEqual(shown, [kept.id]);

    // Where there is no Notebook to show it in, the mark stays a picture.
    await margin({ bookmarks: [kept], left: 200, right: 700 });
    const picture = document.querySelector(".desk-notes .desk-bookmark-mark");
    assert.equal(picture.tagName, "SPAN");
    assert.equal(picture.getAttribute("role"), "img");
    assert.equal(picture.getAttribute("aria-label"), "Bookmark that stays put, John 3:16");
    assert.equal(px(picture, "left"), 200 - MARK_GAP - BOOKMARK_MARK);
  } finally {
    notebook("closed");
  }
});

test("“N more notes” on a chapter the page read on into opens This verse in that chapter", async () => {
  notebook("closed");
  const opened = [];
  const notes = [
    note({ body: "the page's own" }),
    ...Array.from({ length: 8 }, (_, i) => note({ chapter: 4, verse: 14, endVerse: 14, body: `well ${i}` })),
  ];
  // John 3 is the page's chapter; John 4, read on into, lies below it.
  await margin({ notes, right: 600, tops: { 3: 100, 4: 2600 }, showVerse: (verse, how) => opened.push({ verse, ...how }) });
  assert.equal(notesDrawn().length, 6, "John 3's note, and five of John 4's");
  const more = document.querySelector(".desk-notes .desk-note__more");
  assert.ok(more);
  assert.equal(more.textContent, "3 more notes");
  assert.equal(more.getAttribute("aria-label"), "3 more notes on John 4:14");
  assert.ok(px(more, "top") > 2600, "at the foot of John 4's stack");
  more.click();
  assert.deepEqual(opened, [{ verse: 14, notes: true, bookKey: "john", chapter: 4 }]);
});

test("on the three panes, notes are circles in the left pane nearest the text, one under another, and none right of it", async () => {
  notebook("panes");
  try {
    // A margin right of the text that would hold notes in full: on the panes it is the Notebook's.
    await margin({ notes: [note({ body: "a" }), note({ body: "b" })], left: 300, right: 600 });
    assert.equal(notesDrawn().length, 0, "nothing in full beside the text");
    const [a, b] = circles();
    assert.ok(a && b);
    assert.equal(px(a, "left"), 300 - PANE_NOTE_GAP - CIRCLE, "their right edge PANE_NOTE_GAP from the text");
    assert.equal(px(a, "left"), paneIcons({ textLeft: 300 }).circleLeft);
    assert.equal(px(b, "left"), px(a, "left"), "the second under the first, not beside it");
    assert.equal(px(b, "top"), px(a, "top") + CIRCLE + CIRCLE_GAP);
    assert.ok(circles().every((c) => px(c, "left") + CIRCLE <= 300), "all left of the text");
  } finally {
    notebook("closed");
  }
});

test("on the three panes, a bookmark's lane is outward from the circles, with or without notes", async () => {
  notebook("panes");
  try {
    await margin({ notes: [note({})], bookmarks: [bookmark({})], left: 300, right: 900 });
    const mark = document.querySelector(".desk-notes .desk-bookmark-mark");
    const [circle] = circles();
    assert.equal(px(mark, "left") + BOOKMARK_MARK, px(circle, "left") - PANE_LANE_GAP);
    assert.equal(px(mark, "left"), paneIcons({ textLeft: 300 }).laneLeft(0));
    // A chapter with no notes keeps the lane where it was, so nothing jumps.
    await margin({ bookmarks: [bookmark({})], left: 300, right: 900 });
    assert.equal(px(document.querySelector(".desk-notes .desk-bookmark-mark"), "left"), paneIcons({ textLeft: 300 }).laneLeft(0));
    assert.equal(circles().length, 0);
  } finally {
    notebook("closed");
  }
});

test("on the three panes, a circle's note opens over the left pane, or where a footnote opens over the Notebook's where that pane holds too little", async () => {
  notebook("panes");
  try {
    /** Open the first circle's note, its circle given a box. */
    const openFirst = () => {
      const [c] = circles();
      const left = px(c, "left");
      const top = px(c, "top");
      c.getBoundingClientRect = () => ({ left, top, right: left + CIRCLE, bottom: top + CIRCLE, width: CIRCLE, height: CIRCLE });
      c.click();
      return { pop: document.querySelector(".desk-note-pop"), circleLeft: left, circleTop: top };
    };
    // A wide left pane: the note lies over it, its right edge PANE_POP_GAP left of the circles, 296 wide.
    await margin({ notes: [note({})], left: 420, right: 740 });
    let { pop, circleLeft, circleTop } = openFirst();
    assert.ok(pop, "opened");
    assert.equal(px(pop, "width"), NOTE_WIDTH);
    assert.equal(px(pop, "left") + NOTE_WIDTH, circleLeft - PANE_POP_GAP);
    assert.equal(px(pop, "top"), circleTop, "level with its circle");
    // A narrow one: over the Notebook's pane, NOTE_GAP right of the text,
    // where a footnote opens there, as wide as the window leaves.
    await margin({ notes: [note({})], left: 160, right: 740 });
    ({ pop } = openFirst());
    assert.ok(pop);
    assert.equal(px(pop, "left"), 740 + NOTE_GAP);
    assert.equal(px(pop, "width"), Math.min(NOTE_WIDTH, VIEW - EDGE - (740 + NOTE_GAP)));
  } finally {
    notebook("closed");
  }
});
