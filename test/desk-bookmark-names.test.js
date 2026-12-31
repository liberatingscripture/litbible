// A bookmark's name (desk-bookmark-names.mjs; E324, BVJ's answer to #864,
// 2026-12-12): unique among the reader's bookmarks, the same without regard
// to case or to spaces at either end, at most 40 code points, and a nameless
// one shown as "Bookmark" and the next free number.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BOOKMARK_NAME_MAX,
  UNNAMED,
  cleanBookmarkName,
  nameFree,
  nameKey,
  nameTakenBy,
  nextBookmarkName,
  ownName,
  sameName,
  shownName,
  shownNames,
} from "../src/lib/desk-bookmark-names.mjs";

let n = 0;
const bm = (name, created = `2026-12-12T10:00:0${n % 10}.000Z`) => ({
  id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`,
  kind: "bookmark",
  follow: true,
  created,
  ...(name === undefined ? {} : { name }),
});

test("rule 1: two names are the same without regard to case or to spaces at either end", () => {
  assert.equal(sameName("Sermon prep", "  sermon PREP "), true);
  assert.equal(sameName("Sermon prep", "Sermon  prep"), false, "spaces inside count");
  assert.equal(sameName("", ""), false, "no name is no name");
  assert.equal(sameName(undefined, "x"), false);
  assert.equal(nameKey(" Ünder "), "ünder");
  // NFC: a composed and a decomposed é are one name.
  assert.equal(sameName("Café", "Café"), true);
});

test("a name is kept trimmed and cut at 40 code points, never splitting a character", () => {
  assert.equal(BOOKMARK_NAME_MAX, 40);
  assert.equal(cleanBookmarkName("  Lent  "), "Lent");
  assert.equal(cleanBookmarkName("x".repeat(50)), "x".repeat(40));
  const emoji = "\u{1F516}".repeat(41);
  assert.equal(Array.from(cleanBookmarkName(emoji)).length, 40, "40 bookmarks, not 20 and a half");
  assert.equal(cleanBookmarkName("   "), "");
  assert.equal(cleanBookmarkName(7), "");
  assert.equal(ownName({ name: "  Mine " }), "Mine");
  assert.equal(ownName({}), "");
});

test("nameTakenBy finds the other bookmark with that name, ignoring the one being renamed and other kinds", () => {
  const a = bm("Sermon prep");
  const b = bm("Advent");
  const saved = { id: "s1", kind: "savedPassage", name: "Lent" };
  const records = [a, b, saved];
  assert.equal(nameTakenBy(records, " sermon prep ")?.id, a.id);
  assert.equal(nameTakenBy(records, "Sermon prep", a.id), null, "its own name is free to it");
  assert.equal(nameTakenBy(records, "Lent"), null, "a saved passage has no name to take");
  assert.equal(nameTakenBy(records, "   "), null);
  assert.equal(nameFree(records, "Easter"), true);
  assert.equal(nameFree(records, "ADVENT"), false);
});

test("rule 3: nameless bookmarks show as Bookmark N, oldest first, past every name taken", () => {
  const one = bm(undefined, "2026-12-01T00:00:00.000Z");
  const named = bm("bookmark 1", "2026-12-02T00:00:00.000Z");
  const two = bm(undefined, "2026-12-03T00:00:00.000Z");
  const shown = shownNames([two, named, one]);
  assert.equal(UNNAMED, "Bookmark");
  assert.equal(shown.get(named.id), "bookmark 1");
  assert.equal(shown.get(one.id), "Bookmark 2", "1 is a reader's name already");
  assert.equal(shown.get(two.id), "Bookmark 3");
  assert.equal(shownName(two, [one, named, two]), "Bookmark 3");
  assert.equal(shownName(named, []), "bookmark 1");
  // A nameless one's shown name counts as taken.
  assert.equal(nameTakenBy([one, named, two], "bookmark 2")?.id, one.id);
});

test("rule 2: two bookmarks a merge left with one name both keep it", () => {
  const a = bm("Hope");
  const b = bm("hope");
  const shown = shownNames([a, b]);
  assert.equal(shown.get(a.id), "Hope");
  assert.equal(shown.get(b.id), "hope", "nothing renames either");
});

test("nextBookmarkName is the lowest number no name or shown name holds", () => {
  assert.equal(nextBookmarkName([]), "Bookmark 1");
  assert.equal(nextBookmarkName([bm("Bookmark 1"), bm("BOOKMARK 3")]), "Bookmark 2");
  assert.equal(nextBookmarkName([bm(undefined), bm("Bookmark 2")]), "Bookmark 3", "the nameless one shows as 1");
  assert.equal(nextBookmarkName([{ kind: "savedPassage", id: "x", name: "Bookmark 1" }]), "Bookmark 1");
});
