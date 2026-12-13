// src/lib/desk-bookmark-names.mjs
//
// A bookmark's name (STUDY-DESK-FORMAT.md, "Saved passages (kind 13) and
// bookmarks that move"; STUDY-DESK-FIXES.md E324). Since BVJ's answer to #864
// (2026-12-12) every bookmark moves, and each carries a `name` of its own,
// unique among the reader's bookmarks: “They can have a ‘name’ instead, which
// would be unique to each one.” Claude's three rules, with BVJ's yes
// (“Confirm your three rules”), for BDR to confirm:
//   1. Two names are the same when they match without regard to case or to
//      spaces at either end (sameName).
//   2. A merge can still bring two bookmarks with one name. Both are kept, and
//      nothing here renames either: an automatic rename is an edit, and two
//      devices could trade renames back and forth.
//   3. A bookmark with no name (the preview wrote them without one from
//      2026-12-01, until this) shows as "Bookmark" and the next free number
//      until the reader names it (shownNames).
//
// Pure, with no imports: desk-records.mjs reads the limit and the cut from
// here, for checking a record and for reading an old one's name.

/** The longest a bookmark's name may be, in code points (the old `label`'s limit). */
export const BOOKMARK_NAME_MAX = 40;

/** What a new bookmark is called before the reader names it: "Bookmark 2". */
export const UNNAMED = "Bookmark";

/**
 * A name as it is kept: spaces at either end trimmed and cut to
 * BOOKMARK_NAME_MAX code points, so a character is never split. "" when
 * nothing is left, or when `name` isn't text.
 */
export function cleanBookmarkName(name) {
  if (typeof name !== "string") return "";
  return Array.from(name.trim()).slice(0, BOOKMARK_NAME_MAX).join("").trim();
}

/** A name as two names are compared: NFC, trimmed, and in lowercase (rule 1). */
export function nameKey(name) {
  return typeof name === "string" ? name.normalize("NFC").trim().toLowerCase() : "";
}

/** Whether two names are the same name (rule 1). */
export function sameName(a, b) {
  const ka = nameKey(a);
  return ka !== "" && ka === nameKey(b);
}

/** A record's own name, or "" when it has none (a bookmark the preview wrote without one). */
export function ownName(record) {
  return cleanBookmarkName(record?.name);
}

const isBookmark = (r) => r?.kind === "bookmark";

/**
 * The live bookmark, other than `exceptId`, that already has this name; null
 * when the name is free. A nameless bookmark's shown name counts too, so a
 * reader can't name one "Bookmark 1" beside a nameless one shown so.
 */
export function nameTakenBy(records, name, exceptId = null) {
  const key = nameKey(name);
  if (!key) return null;
  const shown = shownNames(records);
  for (const r of records ?? []) {
    if (!isBookmark(r) || r.id === exceptId) continue;
    if (nameKey(shown.get(r.id)) === key) return r;
  }
  return null;
}

/** Whether the name is free among the live bookmarks, `exceptId` aside. */
export function nameFree(records, name, exceptId = null) {
  return nameTakenBy(records, name, exceptId) === null;
}

/**
 * The name each live bookmark is shown with, by id: its own, or for one with
 * none, "Bookmark" and a number (rule 3). The numbers go to the nameless
 * ones oldest first (by `created`, then `id`), each the lowest that no other
 * bookmark's name or number holds, so they stay put while the reader works.
 *
 * @param {object[]} records the live records (other kinds are passed over)
 * @returns {Map<string, string>}
 */
export function shownNames(records) {
  const out = new Map();
  const taken = new Set();
  const nameless = [];
  for (const r of records ?? []) {
    if (!isBookmark(r)) continue;
    const own = ownName(r);
    if (own) {
      out.set(r.id, own);
      taken.add(nameKey(own));
    } else nameless.push(r);
  }
  nameless.sort((a, b) => String(a.created).localeCompare(String(b.created)) || String(a.id).localeCompare(String(b.id)));
  let n = 1;
  for (const r of nameless) {
    while (taken.has(nameKey(`${UNNAMED} ${n}`))) n += 1;
    const name = `${UNNAMED} ${n}`;
    out.set(r.id, name);
    taken.add(nameKey(name));
  }
  return out;
}

/** The name one bookmark is shown with, among `records` (rule 3). */
export function shownName(record, records) {
  return ownName(record) || shownNames([...(records ?? []).filter((r) => r?.id !== record?.id), record]).get(record?.id) || UNNAMED;
}

/**
 * The name a new bookmark starts with: "Bookmark" and the lowest number no
 * bookmark's name, or shown name, holds ("Bookmark 1", then "Bookmark 2").
 */
export function nextBookmarkName(records) {
  const taken = new Set([...shownNames(records).values()].map(nameKey));
  let n = 1;
  while (taken.has(nameKey(`${UNNAMED} ${n}`))) n += 1;
  return `${UNNAMED} ${n}`;
}
