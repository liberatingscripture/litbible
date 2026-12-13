// test/desk-bookmark-change.test.js
//
// src/lib/desk-bookmark-change.mjs: making a bookmark, and changing its name
// and its verse, over the records the notebook holds at the write
// (STUDY-DESK-AUDIT-1.md BA102; STUDY-DESK-FIXES.md E9, E46, E324). Since E324
// every bookmark moves and has a name of its own, unique among the reader's
// bookmarks; there is no switch, no limit, and no labels. The store is a fake
// whose `get` waits a turn, as a real read does, and whose records can change
// between the form opening and the write.

import { test } from "node:test";
import assert from "node:assert/strict";

import { createRecord } from "../src/lib/desk-records.mjs";
import * as change from "../src/lib/desk-bookmark-change.mjs";
import {
  BOOKMARK_GONE,
  BOOKMARK_NEWER,
  NAME_NEEDED,
  NOT_A_VERSE,
  VERSE_TAKEN,
  bookmarkPlace,
  kindTakenAt,
  nameTakenWords,
  planBookmarkEdit,
  planNewBookmark,
  readBookmarkName,
  roomAt,
} from "../src/lib/desk-bookmark-change.mjs";
import { parseReference } from "../src/scripts/search-core.js";

const ctx = { now: "2026-10-28T12:00:00.000Z", client: "web/2026.10", contentVersion: "v20261028.aaaaaaaa" };
const later = { now: "2026-10-28T13:00:00.000Z", client: "web/2026.10" };
const bookmark = (id, extra = {}, verse = 1) =>
  createRecord("bookmark", { bookKey: "john", chapter: 3, verse, endVerse: verse, follow: true, name: `Mark ${id}`, ...extra }, { ...ctx, id });
const saved = (id, verse, endVerse = verse) =>
  createRecord("savedPassage", { bookKey: "john", chapter: 3, verse, endVerse }, { ...ctx, id });

/** A store's `{ get, all }` over a mutable list of records; both wait a turn. */
function fake(records) {
  const wait = () => new Promise((resolve) => setImmediate(resolve));
  return {
    records,
    get: async (id) => {
      await wait();
      return records.find((r) => r.id === id) ?? null;
    },
    all: async () => {
      await wait();
      return records.slice();
    },
  };
}

const trashed = (r) => ({ id: `trash-${r.id}`, kind: "trash", schema: r.schema, held: r });

test("E324: the switch, the limit, and their sentences are gone", () => {
  for (const name of ["FOLLOW_LIMIT_REACHED", "followChoices"]) assert.equal(change[name], undefined, name);
});

/* ── The name ─────────────────────────────────────────────────────────── */

test("a rename keeps a move made meanwhile, and writes the bookmark as it is now", async () => {
  const s = fake([bookmark("a")]);
  s.records[0] = { ...s.records[0], verse: 16, endVerse: 16 };
  const out = await planBookmarkEdit(s, "a", { name: "Sermon prep" }, later);
  assert.equal(out.problem, null);
  assert.equal(out.moved, false);
  const r = out.plan.put[0];
  assert.equal(r.name, "Sermon prep");
  assert.equal(r.follow, true);
  assert.equal(r.verse, 16, "a move made meanwhile is kept");
  assert.equal(r.modified, later.now);
});

test("an empty name is refused, and so is one another bookmark has, ignoring case and outer spaces", async () => {
  const s = fake([bookmark("a"), bookmark("b", { name: "Sermon prep" }, 2)]);
  for (const typed of ["", "   "]) {
    const out = await planBookmarkEdit(s, "a", { name: typed }, later);
    assert.equal(out.plan, null);
    assert.equal(out.problem, NAME_NEEDED);
  }
  const taken = await planBookmarkEdit(s, "a", { name: "  sermon PREP " }, later);
  assert.equal(taken.plan, null);
  assert.equal(taken.problem, nameTakenWords("sermon PREP"));
  assert.equal(taken.problem, "You already have a bookmark named “sermon PREP.”");
  // Its own name, in another case, is not taken from itself.
  const own = await planBookmarkEdit(s, "b", { name: "SERMON PREP" }, later);
  assert.equal(own.problem, null);
  assert.equal(own.plan.put[0].name, "SERMON PREP");
});

test("the name is checked against the notebook at the write, not the form's list", async () => {
  const s = fake([bookmark("a")]);
  // Another tab named a bookmark "Lent" after the form opened.
  s.records.push(bookmark("b", { name: "Lent" }, 2));
  const out = await planBookmarkEdit(s, "a", { name: "Lent" }, later);
  assert.equal(out.problem, nameTakenWords("Lent"));
});

test("a name is trimmed and cut at 40 characters, counted as code points", () => {
  const long = "𝔊".repeat(45);
  assert.equal(readBookmarkName([], `  ${long}  `).name, "𝔊".repeat(40));
  assert.equal(readBookmarkName([], "  Advent  ").name, "Advent");
  // A bookmark without a name of its own is shown as "Bookmark 1", which is taken too.
  const nameless = createRecord("bookmark", { bookKey: "john", chapter: 3, verse: 1, endVerse: 1, follow: true }, { ...ctx, id: "n" });
  assert.equal(readBookmarkName([nameless], "bookmark 1").problem, nameTakenWords("bookmark 1"));
});

test("the same name over itself writes nothing", async () => {
  const s = fake([bookmark("a", { name: "Thursday" })]);
  const out = await planBookmarkEdit(s, "a", { name: " Thursday " }, later);
  assert.equal(out.plan, null);
  assert.equal(out.problem, null);
  assert.equal(out.record.id, "a");
  assert.equal((await planBookmarkEdit(s, "a", {}, later)).plan, null, "nothing sent, nothing written");
});

test("a bookmark deleted before the change is written is not brought back", async () => {
  const held = bookmark("a");
  const s = fake([held]);
  s.records.splice(0, 1, trashed(held));
  const out = await planBookmarkEdit(s, "a", { name: "New" }, later);
  assert.equal(out.plan, null);
  assert.equal(out.problem, BOOKMARK_GONE);
  assert.equal((await planBookmarkEdit(fake([]), "a", { name: "New" }, later)).plan, null);
});

test("a record that is not a bookmark is refused, a saved passage too", async () => {
  const note = createRecord("note", { body: "hi", bookKey: "john", chapter: 3, verse: 1, endVerse: 1 }, { ...ctx, id: "a" });
  const out = await planBookmarkEdit(fake([note]), "a", { name: "New" }, later);
  assert.equal(out.plan, null);
  assert.equal(out.problem, BOOKMARK_GONE);
  const passage = await planBookmarkEdit(fake([saved("p", 3)]), "p", { name: "New" }, later);
  assert.equal(passage.problem, BOOKMARK_GONE);
});

test("a bookmark from a newer schema is refused rather than thrown on", async () => {
  const newer = { ...bookmark("a"), schema: 99 };
  const out = await planBookmarkEdit(fake([newer]), "a", { name: "New" }, later);
  assert.equal(out.plan, null);
  assert.equal(out.problem, BOOKMARK_NEWER);
});

/* ── A new bookmark ───────────────────────────────────────────────────── */

test("planNewBookmark writes the bookmark with its name as read, or refuses and writes nothing", () => {
  const made = createRecord("bookmark", { bookKey: "john", chapter: 3, verse: 4, endVerse: 4, follow: true, name: "  Advent " }, { ...ctx, id: "new" });
  const out = planNewBookmark([bookmark("a")], made);
  assert.equal(out.problem, null);
  assert.equal(out.record.name, "Advent");
  assert.equal(out.plan.put[0].id, "new");
  assert.equal(out.plan.put[0].follow, true);
  // Any number may move: twenty already do.
  const many = Array.from({ length: 20 }, (_, i) => bookmark(`m${i}`, {}, i + 5));
  assert.equal(planNewBookmark(many, made).problem, null);
  // A taken name, an empty one, and a verse that has one are refused.
  assert.equal(planNewBookmark([bookmark("b", { name: "advent" }, 9)], made).problem, nameTakenWords("Advent"));
  assert.equal(planNewBookmark([], { ...made, name: "" }).problem, NAME_NEEDED);
  const onIt = planNewBookmark([bookmark("c", {}, 4)], made);
  assert.equal(onIt.plan, null);
  assert.equal(onIt.problem, "John 3:4 already has a bookmark.");
  // A saved passage on the verse leaves room: they are different kinds.
  assert.equal(planNewBookmark([saved("p", 3, 5)], made).problem, null);
});

/* ── E46: changing the verse ─────────────────────────────────────────── */

const stampNow = { ...later, contentVersion: "v20261105.bbbbbbbb" };

test("E46: a typed reference reads as one verse, the way Go to passage reads it", () => {
  const read = (text) => bookmarkPlace(parseReference(text));
  assert.deepEqual(read("Rom 8:28").place, { bookKey: "romans", chapter: 8, verse: 28, endVerse: 28 });
  assert.deepEqual(read("jn 3.16").place, { bookKey: "john", chapter: 3, verse: 16, endVerse: 16 });
  assert.equal(read("John 3:16-18").place.verse, 16, "a range keeps its first verse");
  assert.equal(read("Romans 8").place.verse, 1, "a chapter alone is its first verse");
  assert.equal(read("Hesitations 2:1").problem, NOT_A_VERSE);
  assert.equal(read("").problem, NOT_A_VERSE);
  assert.equal(read("Jude 2").problem, "Jude has 1 chapter.");
  assert.equal(read("Romans 17:1").problem, "Romans has 16 chapters.");
  assert.equal(read("Romans 8:40").problem, "Romans 8 has 39 verses.");
  // A gap inside a chapter is inside its count (verse-counts.js), but the LIT has no verse there (GF8c-5).
  assert.equal(read("Matthew 17:21").problem, "Matthew 17:21 isn’t in the LIT.");
  assert.ok(read("Matthew 17:20").place);
});

test("E46: a bookmark moves to the verse asked for, its anchor rebuilt as a new bookmark's", async () => {
  const s = fake([bookmark("a", { name: "Thursday" }, 16)]);
  const out = await planBookmarkEdit(s, "a", { place: { bookKey: "romans", chapter: 8, verse: 28 } }, stampNow);
  assert.equal(out.problem, null);
  assert.equal(out.moved, true);
  const r = out.plan.put[0];
  assert.deepEqual([r.bookKey, r.chapter, r.verse, r.endVerse], ["romans", 8, 28, 28]);
  assert.equal(r.contentVersion, stampNow.contentVersion, "the text it is on now");
  assert.equal(r.name, "Thursday");
  assert.equal(r.id, "a", "the same bookmark, so one change undoes it");
  assert.equal(r.created, ctx.now);
  assert.equal(r.modified, later.now);
  assert.equal(out.plan.remove.length, 0);
  // The name and the verse change together, in one write.
  const both = await planBookmarkEdit(s, "a", { name: "Friday", place: { bookKey: "mark", chapter: 1, verse: 2 } }, stampNow);
  assert.deepEqual([both.plan.put[0].name, both.plan.put[0].bookKey], ["Friday", "mark"]);
});

test("E46: the verse it is on already, or no verse sent, writes nothing and keeps a move made meanwhile", async () => {
  const s = fake([bookmark("a", {}, 16)]);
  const same = await planBookmarkEdit(s, "a", { place: { bookKey: "john", chapter: 3, verse: 16 } }, stampNow);
  assert.equal(same.plan, null);
  assert.equal(same.moved, false);
  // The follower moved it while the form was open; a rename leaves it there.
  s.records[0] = { ...s.records[0], verse: 20, endVerse: 20 };
  const renamed = await planBookmarkEdit(s, "a", { name: "Renamed" }, stampNow);
  assert.equal(renamed.plan.put[0].verse, 20);
  assert.equal(renamed.plan.put[0].contentVersion, ctx.contentVersion, "no new verse, no new text");
});

test("E46: a verse that doesn't read is refused and nothing is written", async () => {
  const s = fake([bookmark("a")]);
  const out = await planBookmarkEdit(s, "a", { place: null }, stampNow);
  assert.equal(out.plan, null);
  assert.equal(out.problem, NOT_A_VERSE);
  const past = await planBookmarkEdit(s, "a", { place: { bookKey: "john", chapter: 3, verse: 99 } }, stampNow);
  assert.equal(past.problem, "John 3 has 36 verses.");
});

test("E46: a verse that already holds a bookmark refuses, saying which; a saved passage there doesn't", async () => {
  const s = fake([bookmark("a", {}, 1), bookmark("m", {}, 6), saved("p", 5, 7)]);
  const onIt = await planBookmarkEdit(s, "a", { place: { bookKey: "john", chapter: 3, verse: 6 } }, stampNow);
  assert.equal(onIt.plan, null);
  assert.equal(onIt.problem, kindTakenAt({ bookKey: "john", chapter: 3, verse: 6 }));
  assert.equal(onIt.problem, "John 3:6 already has a bookmark.");
  const onSaved = await planBookmarkEdit(s, "a", { place: { bookKey: "john", chapter: 3, verse: 5 } }, stampNow);
  assert.equal(onSaved.problem, null);
  assert.equal(onSaved.plan.put[0].verse, 5);
  assert.equal(typeof VERSE_TAKEN, "string");
});

test("Q485: the bookmark this tab is following fills its verse's place", async () => {
  // BVJ, 2026-12-05: "Yes it should count." It was left out (E46), so another
  // could be moved onto the verse where it rested.
  const resting = bookmark("f", {}, 6);
  const s = fake([bookmark("b", {}, 2), resting]);
  const to6 = { place: { bookKey: "john", chapter: 3, verse: 6 } };
  assert.equal((await planBookmarkEdit(s, "b", to6, stampNow)).problem, "John 3:6 already has a bookmark.");
  // And the followed one may itself be moved, which moves where it rests.
  const moved = await planBookmarkEdit(s, "f", { place: { bookKey: "mark", chapter: 1, verse: 1 } }, stampNow);
  assert.equal(moved.problem, null);
  assert.equal(moved.plan.put[0].bookKey, "mark");
  assert.equal(moved.plan.put[0].follow, true);
});

test("E46: roomAt is true on the bookmark's own verse; elsewhere, only where no other bookmark is", () => {
  const a = bookmark("a", {}, 1);
  const dup = bookmark("d", {}, 1);
  const other = bookmark("o", {}, 2);
  // Two on one verse (a sync brought one): each may still be edited where it is.
  assert.equal(roomAt([a, dup], a), true);
  assert.equal(roomAt([a, dup, other], a, { bookKey: "john", chapter: 3, verse: 2 }), false);
  assert.equal(roomAt([a, dup, saved("p", 3)], a, { bookKey: "john", chapter: 3, verse: 3 }), true);
});
