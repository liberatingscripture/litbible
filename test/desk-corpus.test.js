// test/desk-corpus.test.js — the units reading on goes through, one book's on
// the Read page and the whole New Testament's in Study's LIT tab
// (src/lib/read-on.mjs).

import { test } from "node:test";
import assert from "node:assert/strict";

import { BOOKS, BOOK_ORDER } from "../src/data/books.js";
import { bookUnits, corpusUnits, draftStubText, unitBeside, unitHeading, unitIndex } from "../src/lib/read-on.mjs";

const drafts = { luke: [23, 24], acts: Array.from({ length: 28 }, (_, i) => i + 1), john: [5] };
// Each book's units made once, so two chapters of one run name the same unit.
const made = new Map();
const unitsOf = (bookKey) => {
  if (!made.has(bookKey)) made.set(bookKey, bookUnits(bookKey, drafts[bookKey] ?? []));
  return made.get(bookKey);
};
const unitOf = (bookKey, chapter) => unitsOf(bookKey).find((u) => u.chapters.includes(chapter));

test("with no drafts, every chapter of a book is one unit, in order", () => {
  for (const bookKey of BOOK_ORDER) {
    const units = bookUnits(bookKey);
    assert.equal(units.length, BOOKS[bookKey], bookKey);
    assert.ok(units.every((u, i) => !u.draft && u.bookKey === bookKey && u.chapters.length === 1 && u.chapters[0] === i + 1), bookKey);
  }
});

test("a run of drafts in one book is one unit", () => {
  assert.deepEqual(bookUnits("luke", drafts.luke).at(-1), { bookKey: "luke", chapters: [23, 24], draft: true });
  const acts = bookUnits("acts", drafts.acts);
  assert.equal(acts.length, 1);
  assert.equal(acts[0].chapters.length, 28);
  // John 5 alone, between published chapters.
  const john = bookUnits("john", drafts.john);
  const i = john.findIndex((u) => u.chapters.includes(5));
  assert.deepEqual(john[i], { bookKey: "john", chapters: [5], draft: true });
  assert.deepEqual(john[i - 1].chapters, [4]);
  assert.deepEqual(john[i + 1].chapters, [6]);
});

test("every chapter in a draft run finds its stub", () => {
  assert.equal(unitOf("acts", 1), unitOf("acts", 17));
  assert.equal(unitOf("luke", 23), unitOf("luke", 24));
  assert.equal(unitOf("jude", 2), undefined);
});

test("the whole New Testament is every book's units in order, a run of drafts never crossing a book (Q214)", () => {
  const all = corpusUnits({});
  assert.equal(all.length, BOOK_ORDER.reduce((n, b) => n + BOOKS[b], 0), "260 chapters, one unit each");
  assert.deepEqual([all[0].bookKey, all[0].chapters], ["matthew", [1]]);
  assert.deepEqual([all.at(-1).bookKey, all.at(-1).chapters], ["revelation", [22]]);
  // Two books' drafts side by side are two units.
  const some = corpusUnits({ luke: [23, 24], john: [1, 2] });
  const i = unitIndex(some, "luke", 24);
  assert.deepEqual(some[i], { bookKey: "luke", chapters: [23, 24], draft: true });
  assert.deepEqual(some[i + 1], { bookKey: "john", chapters: [1, 2], draft: true });
  assert.equal(unitIndex(some, "john", 2), i + 1);
  assert.equal(unitIndex(some, "john", 22), -1, "a chapter the book hasn't got");
  assert.equal(unitIndex(some, "jude", 2), -1);
});

test("past a book's last chapter is the next book's first, and before its first the one before's last", () => {
  const all = corpusUnits({});
  const name = (u) => u && `${u.bookKey} ${u.chapters}`;
  assert.equal(name(unitBeside(all, "matthew", 28, 1)), "mark 1");
  assert.equal(name(unitBeside(all, "mark", 1, -1)), "matthew 28");
  assert.equal(name(unitBeside(all, "jude", 1, 1)), "revelation 1");
  assert.equal(unitBeside(all, "matthew", 1, -1), null);
  assert.equal(unitBeside(all, "revelation", 22, 1), null);
  // The same numbers in two books are never taken for each other.
  assert.equal(name(unitBeside(all, "john", 3, 1)), "john 4");
  assert.equal(name(unitBeside(all, "acts", 3, 1)), "acts 4");
});

test("headings and stub wording", () => {
  assert.equal(unitHeading(unitOf("john", 3)), "John 3");
  assert.equal(unitHeading(unitOf("luke", 24)), "Luke 23–24");
  assert.equal(unitHeading(unitOf("acts", 9)), "Acts");
  assert.equal(unitHeading(unitOf("john", 5)), "John 5");
  assert.equal(draftStubText(unitOf("acts", 1)), "Acts is still being translated.");
  assert.equal(draftStubText(unitOf("luke", 23)), "These chapters are still being translated.");
  assert.equal(draftStubText(unitOf("john", 5)), "This chapter is still being translated.");
});
