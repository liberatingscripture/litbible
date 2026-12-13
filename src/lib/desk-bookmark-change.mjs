// src/lib/desk-bookmark-change.mjs
//
// What making a bookmark and changing its name and its verse decide, as a
// plan over the records the notebook holds *now* (STUDY-DESK-AUDIT-1.md
// BA102, kept through STUDY-DESK-FIXES.md E9, E46, and E324).
// The edit takes the `{ get, all }` that `store.change` hands its builder, so
// the read and the write are one transaction: a bookmark another tab (or a
// /study pane) deleted meanwhile is reported as gone and nothing is written,
// instead of the reader's stale copy coming back beside its own trash record,
// and the one-bookmark-a-verse rule and the unique name are checked against
// what the notebook holds at the write, not what the form saw when it opened.
//
// Since E324 (BVJ, 2026-12-12) every bookmark moves as the reader reads and
// has a name of its own, unique among the reader's bookmarks; there is no
// switch, no limit, and no labels (a passage kept where it is, with labels, is
// a saved passage, desk-saved-passages.mjs).
//
// Pure: no DOM, no store of its own. A plan resolves to `{ plan, problem,
// record, moved }`: `plan` is what to write (null for nothing), `problem` a
// plain sentence for the reader when the change was refused, `record` the
// bookmark as it will be (or, when nothing needed writing, as it is), and
// `moved` whether its verse changes.

import { BOOKS, bookKeyToLabel } from "../data/books.js";
import { verseCount } from "../data/verse-counts.js";
import { isVerseGap } from "../data/verse-gaps.js";
import { canEdit, editRecord } from "./desk-records.mjs";
import { cleanBookmarkName, nameTakenBy } from "./desk-bookmark-names.mjs";
import { bookmarksOn, planSave } from "./desk-store-core.mjs";

/** Said when the bookmark being changed is no longer in the notebook. */
export const BOOKMARK_GONE = "That bookmark has been deleted.";

/** Said when a newer version of the Study Desk wrote the bookmark. */
export const BOOKMARK_NEWER = "That bookmark was made by a newer version and can’t be changed here.";

/** Said when the verse typed for a bookmark isn't one. */
export const NOT_A_VERSE = "That isn’t a verse in the New Testament. Try John 3:16.";

/** Said when a bookmark's name is left empty. */
export const NAME_NEEDED = "Give the bookmark a name.";

/** Said when the verse already holds a bookmark and the change would make two. */
export const VERSE_TAKEN = "This verse already has a bookmark.";

/** Said when another bookmark has the name (E324: names are unique, ignoring case and outer spaces). */
export function nameTakenWords(name) {
  return `You already have a bookmark named “${name}.”`;
}

const refused = (problem) => ({ plan: null, problem, record: null, moved: false });

/** "John 3:16": a bookmark's verse as the form and its lines name it. */
export function placeLabel(place) {
  return `${bookKeyToLabel(place.bookKey)} ${place.chapter}:${place.verse}`;
}

/** Said when the verse a bookmark is moved to already holds one. */
export function kindTakenAt(place) {
  return `${placeLabel(place)} already has a bookmark.`;
}

/**
 * The verse a bookmark goes to (E46), from a reference as the search box and
 * the passage picker read one (`parseReference` in search-core.js: "John 3:16", "jn 3.16",
 * "Rom 8"), as `{ place, problem }`. A bookmark is one verse, so a range keeps
 * its first, and a chapter alone is its verse 1, as a chapter opened at its
 * top is for a bookmark that follows (`positionOnPage`). A verse past the
 * chapter's last is refused, saying how many it has. A verse the LIT leaves out
 * (a gap, as Matthew 17:21 is) is refused as the sheet's passage form refuses it.
 *
 * @param {{ bookKey: string, chapter: number, verse?: number | null } | null} ref
 * @returns {{ place: { bookKey: string, chapter: number, verse: number, endVerse: number } | null, problem: string | null }}
 */
export function bookmarkPlace(ref) {
  const bookKey = ref?.bookKey;
  if (typeof bookKey !== "string" || !Object.hasOwn(BOOKS, bookKey)) return { place: null, problem: NOT_A_VERSE };
  const book = bookKeyToLabel(bookKey);
  const chapter = ref.chapter;
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > BOOKS[bookKey]) {
    const n = BOOKS[bookKey];
    return { place: null, problem: `${book} has ${n} chapter${n === 1 ? "" : "s"}.` };
  }
  const verse = ref.verse ?? 1;
  const last = verseCount(bookKey, chapter);
  if (!Number.isInteger(verse) || verse < 1 || verse > last) {
    return { place: null, problem: `${book} ${chapter} has ${last} verses.` };
  }
  if (isVerseGap(bookKey, chapter, verse)) {
    return { place: null, problem: `${placeLabel({ bookKey, chapter, verse })} isn’t in the LIT.` };
  }
  return { place: { bookKey, chapter, verse, endVerse: verse }, problem: null };
}

const samePlace = (a, b) => a.bookKey === b.bookKey && a.chapter === b.chapter && a.verse === b.verse;

/**
 * Whether `record` may be on the verse `place`: no other bookmark is there
 * (one a verse, the one this tab follows counting where it rests; BVJ,
 * 2026-12-05, Q485). On its own verse it always may, so a bookmark a copy
 * left beside another can still be edited.
 */
export function roomAt(records, record, place = record) {
  if (samePlace(record, place)) return true;
  return !bookmarksOn(records, place).some((r) => r.id !== record.id);
}

/**
 * The name a bookmark will be written with, read from what the reader typed:
 * `{ name, problem }`. Empty is refused, and so is a name another bookmark
 * already has, ignoring case and outer spaces; a name past 40 characters is
 * cut to 40 (`cleanBookmarkName`).
 */
export function readBookmarkName(records, typed, exceptId = null) {
  const name = cleanBookmarkName(typed);
  if (!name) return { name: null, problem: NAME_NEEDED };
  if (nameTakenBy(records, name, exceptId)) return { name: null, problem: nameTakenWords(name) };
  return { name, problem: null };
}

/**
 * A new bookmark, planned over the notebook as it is now (`records`): `record`
 * is the bookmark as `createRecord` made it, its `name` as the reader typed
 * it. Refused when the verse already holds a bookmark or the name is taken.
 */
export function planNewBookmark(records, record) {
  const named = readBookmarkName(records, record.name, record.id);
  if (named.problem) return refused(named.problem);
  if (bookmarksOn(records, record).length) return refused(kindTakenAt(record));
  const made = { ...record, name: named.name };
  return { plan: planSave(made), problem: null, record: made, moved: false };
}

/**
 * Change a bookmark's name and its verse. `change` is `{ name?, place? }`; a
 * field left out stays as it is.
 * `place` is a reference as `bookmarkPlace` takes one (null for one that
 * didn't read as a verse), and is sent only when the reader changed the verse,
 * so a move the follower made while the form was open is kept otherwise.
 * Refused when the bookmark is gone, when the name is empty or taken, or when
 * the verse it would be on already holds a bookmark. A new verse is written as
 * a new bookmark's is (`verse` and `endVerse` the one verse, and
 * `contentVersion` the text it is on now, from `stamp`). The same values over
 * themselves write nothing.
 *
 * @param {{ now?: string, client?: string, contentVersion?: string }} stamp
 */
export async function planBookmarkEdit({ get, all }, id, change, stamp) {
  const current = await get(id);
  if (!current || current.kind !== "bookmark") return refused(BOOKMARK_GONE);
  if (!canEdit(current)) return refused(BOOKMARK_NEWER);

  let read = null;
  const everything = async () => (read ??= await all());
  const fields = {};
  if (change.name !== undefined) {
    const named = readBookmarkName(await everything(), change.name, id);
    if (named.problem) return refused(named.problem);
    if (named.name !== current.name) fields.name = named.name;
  }
  // The verse (E46): the record's anchor is rebuilt for the new verse.
  let place = null;
  if (change.place !== undefined) {
    const read = bookmarkPlace(change.place);
    if (read.problem) return refused(read.problem);
    if (!samePlace(current, read.place) || (current.endVerse ?? current.verse) !== read.place.verse) place = read.place;
  }
  if (place) {
    if (!roomAt(await everything(), current, place)) {
      return refused(samePlace(current, place) ? VERSE_TAKEN : kindTakenAt(place));
    }
    Object.assign(fields, place);
    if (stamp?.contentVersion) fields.contentVersion = stamp.contentVersion;
  }
  if (!Object.keys(fields).length) return { plan: null, problem: null, record: current, moved: false };
  const record = editRecord(current, fields, stamp);
  return { plan: planSave(record), problem: null, record, moved: Boolean(place) };
}
