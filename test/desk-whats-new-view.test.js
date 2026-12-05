// test/desk-whats-new-view.test.js
//
// src/lib/desk-whats-new-view.mjs: the reader's side of "What's new for you"
// (STUDY-DESK.md B3), over desk-whats-new.mjs's rules (which test what is new
// since a look, BA92 included). What these guard: the "last looked" value
// comes from the feed, never the clock, and holds the count of the changes
// its publish held; and only a record on a verse is a mark a change could
// touch.

import { test } from "node:test";
import assert from "node:assert/strict";

import { hasVerseMarks, newestDate, seenMark, seenValue } from "../src/lib/desk-whats-new-view.mjs";

const change = (description, type = "text_updated") => ({ type, description });
const entry = (date, changes) => ({ version: `v${date.replaceAll("-", "")}.00000000`, date, label: date, changes });

const FEED = [
  entry("2026-10-02", [change("Galatians 3:27 — text updated")]),
  entry("2026-09-03", [
    change("John 3:16 — text updated"),
    change("Romans 4:6–9 — text updated"),
    change("Romans 4:6–7, 9 — footnotes h, i, j, n updated", "footnote_updated"),
  ]),
  entry("2026-09-03", [change("Romans 4:7 — text updated")]),
  entry("2026-07-01", [change("Romans 4:7 — text updated")]),
];

const note = (extra = {}) => ({ kind: "note", bookKey: "romans", chapter: 4, verse: 7, created: "2026-08-01T10:00:00Z", ...extra });

test("seenMark accepts a day, with or without a count, and nothing else", () => {
  assert.deepEqual(seenMark("2026-09-03"), { day: "2026-09-03", count: null });
  assert.deepEqual(seenMark("2026-09-03+4"), { day: "2026-09-03", count: 4 });
  for (const bad of [null, undefined, "", "2026-9-3", "2026-09-03T10:00:00Z", "2026-09-03+", 20260903, {}]) {
    assert.equal(seenMark(bad), null, String(bad));
  }
});

test("seenValue is the newest date and how many changes that publish holds", () => {
  assert.equal(seenValue(FEED), "2026-10-02+1");
  assert.equal(seenValue([entry("2026-09-03", [change("a"), change("b"), change("c")])]), "2026-09-03+3");
  assert.equal(seenValue([entry("2026-09-03", [])]), "2026-09-03+0");
  assert.equal(seenValue([]), null);
  assert.equal(seenValue(null), null);
  assert.deepEqual(seenMark(seenValue(FEED)), { day: "2026-10-02", count: 1 }, "what is saved reads back");
});

test("seenValue counts the newest entry of a day that has two", () => {
  const two = [entry("2026-09-03", [change("a"), change("b")]), entry("2026-09-03", [change("c")])];
  assert.equal(seenValue(two), "2026-09-03+2");
});

test("newestDate is the feed's newest publish, whatever the order", () => {
  assert.equal(newestDate(FEED), "2026-10-02");
  assert.equal(newestDate([...FEED].reverse()), "2026-10-02");
  assert.equal(newestDate([]), null);
  assert.equal(newestDate(null), null);
});

test("hasVerseMarks: only a record on a verse counts", () => {
  assert.equal(hasVerseMarks([]), false);
  assert.equal(hasVerseMarks(null), false);
  assert.equal(hasVerseMarks([{ kind: "label", name: "x" }, { kind: "trash", id: "a" }]), false);
  assert.equal(hasVerseMarks([{ kind: "note", bookKey: "romans", chapter: 4 }]), false, "a chapter-wide note isn't on a verse");
  assert.equal(hasVerseMarks([{ kind: "note", glossaryEntry: "flesh-body", bookKey: "romans", chapter: 4, verse: 7 }]), false);
  assert.equal(hasVerseMarks([note()]), true);
  assert.equal(hasVerseMarks([{ kind: "bookmark", bookKey: "romans", chapter: 4, verse: 7 }]), true);
});
