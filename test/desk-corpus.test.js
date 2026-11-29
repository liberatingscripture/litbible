// test/desk-corpus.test.js — a book's units as reading on goes through them, on
// the Read page and in Study's LIT tab alike (src/lib/read-on.mjs).

import { test } from "node:test";
import assert from "node:assert/strict";

import { BOOKS, BOOK_ORDER } from "../src/data/books.js";
import { bookUnits, draftStubText, unitHeading } from "../src/lib/read-on.mjs";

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

test("headings and stub wording", () => {
  assert.equal(unitHeading(unitOf("john", 3)), "John 3");
  assert.equal(unitHeading(unitOf("luke", 24)), "Luke 23–24");
  assert.equal(unitHeading(unitOf("acts", 9)), "Acts");
  assert.equal(unitHeading(unitOf("john", 5)), "John 5");
  assert.equal(draftStubText(unitOf("acts", 1)), "Acts is still being translated.");
  assert.equal(draftStubText(unitOf("luke", 23)), "These chapters are still being translated.");
  assert.equal(draftStubText(unitOf("john", 5)), "This chapter is still being translated.");
});
