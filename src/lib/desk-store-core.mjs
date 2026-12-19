// src/lib/desk-store-core.mjs
//
// The Study Desk notebook's rules for what a change writes, kept apart from
// IndexedDB so Node can test them (src/scripts/desk/store.js is the shell that
// applies them). Each operation returns a write plan, { put, remove }, which
// the shell commits in one transaction and then announces to the reader's
// other tabs. Pure: no storage, no DOM.
//
// Deleting follows desk-records' provisional trash record (talk-through item
// 20): a deletion removes the live record and puts a trash record in its
// place, and an undo does the reverse. A change that touches several records
// at once (a highlight that merges with its neighbours, desk-highlights.mjs)
// builds its own plan; planWrite is what checks it before the shell commits it.

import { BOOK_ORDER, bookKeyToLabel } from "../data/books.js";
import { verseCount } from "../data/verse-counts.js";
import { isVerseGap } from "../data/verse-gaps.js";
import { chapterPath, isChapterAddress } from "./desk-passage.mjs";
import { editRecord, emptyTrashRecord, restoreFromTrash, trashRecord, validateRecord } from "./desk-records.mjs";

/** The BroadcastChannel every tab of the notebook listens on. */
export const CHANNEL = "lit-desk";

/**
 * Whether two values are the same, with a property holding `undefined` counting
 * as missing (JSON, and so the apps, can't tell the two apart).
 */
export function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => deepEqual(x, b[i]));
  const keys = (o) => Object.keys(o).filter((k) => o[k] !== undefined);
  const ka = keys(a);
  return ka.length === keys(b).length && ka.every((k) => Object.hasOwn(b, k) && deepEqual(a[k], b[k]));
}

/** The ids a plan touches, which is what the other tabs are told. */
export function touched(plan) {
  return [...new Set([...plan.put.map((r) => r.id), ...plan.remove])];
}

/** Save a new or edited record. Refuses one the format says is malformed. */
export function planSave(record) {
  const problems = validateRecord(record);
  if (problems.length) throw new Error(`desk-store: not saved (${problems.join("; ")})`);
  return { put: [record], remove: [] };
}

/**
 * Save an edit made in an editor over the record the notebook holds now
 * (`current`, read in the same transaction as the write), not over the copy
 * the editor opened with (`opened`), so what changed meanwhile survives (BA6).
 * Null, and nothing written, when the record is gone or anything besides the
 * fields being edited has changed since it was opened (labels, a kept quote, an
 * import), since the reader edited a version that is no longer there. A
 * restamp alone (`modified`, `client`) isn't a change.
 *
 * @param {object | null} current
 * @param {object} opened
 * @param {object} changes the fields the editor sets, `{ body, marker }` for a note
 * @param {{ now?: string, client?: string }} stamp
 */
export function planEdit(current, opened, changes, stamp) {
  if (!current || current.id !== opened?.id || current.kind !== opened.kind) return null;
  const ignore = new Set([...Object.keys(changes), "modified", "client"]);
  const rest = (r) => Object.fromEntries(Object.entries(r).filter(([k]) => !ignore.has(k)));
  if (!deepEqual(rest(current), rest(opened))) return null;
  return planSave(editRecord(current, changes, stamp));
}

/**
 * Check a plan someone else built before it is committed: the same refusal
 * planSave makes, for every record the plan puts. A trash record is written
 * whole and holds a record of any kind, so it is not judged here. Returns the
 * plan's `put` and `remove` alone, without the extras its builder attached.
 */
export function planWrite(plan) {
  const put = [...(plan?.put ?? [])];
  const remove = [...(plan?.remove ?? [])];
  for (const record of put) {
    if (record?.kind === "trash") continue;
    const problems = validateRecord(record);
    if (problems.length) throw new Error(`desk-store: not saved (${problems.join("; ")})`);
  }
  return { put, remove };
}

/** Delete a record: its trash record goes in, the record comes out. */
export function planDelete(record, ctx) {
  const trash = trashRecord(record, ctx);
  return { put: [trash], remove: [record.id], trash };
}

/**
 * The bookmarks on one verse. `except` is the id of the one this tab is
 * following: it only rests at its verse and does not belong to it until the
 * follow ends (BVJ, 2026-11-04), so the verse menu's lines and Remove leave it
 * out. It still counts as the verse's one (BVJ, 2026-12-05, Q485), so the
 * rules below take no `except`. A verse holds at most one bookmark (every
 * bookmark moves, since E324), but a copy can bring more.
 */
export function bookmarksOn(records, { bookKey, chapter, verse }, { except = null } = {}) {
  return (records ?? []).filter(
    (r) =>
      r?.kind === "bookmark" && r.bookKey === bookKey && r.chapter === chapter && r.verse === verse && r.id !== except,
  );
}

/**
 * Bookmark a verse, planned over the notebook as it is now (`records`, read in
 * the same transaction as the write): the new bookmark, or null and nothing
 * written when the verse already holds one, so a second press, or a press
 * before the panel has read the chapter, never saves two (BA16). The bookmark
 * this tab is following counts where it rests (BVJ, 2026-12-05, Q485).
 */
export function planBookmark(records, record) {
  return bookmarksOn(records, record).length ? null : planSave(record);
}

/**
 * Whether another bookmark is on `record`'s verse. The bookmark this tab
 * follows lands on any verse as the reader reads, but it can't be left on one
 * that already has a bookmark (BVJ, 2026-12-05, Q485), so a verse never keeps
 * two.
 */
export function anotherMovesOn(records, record) {
  return bookmarksOn(records, record).some((r) => r.id !== record.id);
}

/* ── Saved passages (kind 13; E324) ─────────────────────────────────── */

/** The last verse a record covers. */
const lastVerse = (r) => r.endVerse ?? r.verse;

/**
 * The saved passages on exactly these verses (`{ bookKey, chapter, verse,
 * endVerse? }`). Saved passages may overlap, but two on exactly the same
 * verses are one too many (BVJ, 2026-12-12): Save on verses already saved
 * offers Unsave instead. A copy can still bring a second.
 */
export function savedOn(records, place) {
  const end = lastVerse(place);
  return (records ?? []).filter(
    (r) =>
      r?.kind === "savedPassage" &&
      r.bookKey === place.bookKey &&
      r.chapter === place.chapter &&
      r.verse === place.verse &&
      lastVerse(r) === end,
  );
}

/** The saved passages that cover `verse` of a chapter, however many verses each holds. */
export function savedCovering(records, { bookKey, chapter, verse }) {
  return (records ?? []).filter(
    (r) => r?.kind === "savedPassage" && r.bookKey === bookKey && r.chapter === chapter && r.verse <= verse && lastVerse(r) >= verse,
  );
}

/**
 * Save a passage, planned over the notebook as it is now: the new saved
 * passage, or null and nothing written when those exact verses are saved
 * already, so a second press never saves two.
 */
export function planSavePassage(records, record) {
  return savedOn(records, record).length ? null : planSave(record);
}

/**
 * Where the bookmark this tab follows rests when the reader is at `pos`
 * (`{ bookKey, chapter, verse }`): that verse, unless another bookmark that
 * moves is on it. Then it steps aside to the nearest verse before it in the
 * chapter without one, or at a chapter's start the nearest after it, passing
 * over a verse the LIT leaves out (BVJ, 2026-12-05, Q486). So however a
 * follow ends, a closed tab included, which runs no code, its verse is left
 * with one bookmark that moves. Null when every verse of the chapter has one.
 * `records` are the chapter's.
 */
export function restingPlace(records, record, pos) {
  const free = (verse) =>
    !isVerseGap(pos.bookKey, pos.chapter, verse) &&
    !anotherMovesOn(records, { id: record.id, bookKey: pos.bookKey, chapter: pos.chapter, verse });
  if (free(pos.verse)) return pos;
  for (let verse = pos.verse - 1; verse >= 1; verse--) if (free(verse)) return { ...pos, verse };
  const last = verseCount(pos.bookKey, pos.chapter);
  for (let verse = pos.verse + 1; verse <= last; verse++) if (free(verse)) return { ...pos, verse };
  return null;
}

/**
 * Remove a bookmark on a verse, each through its trash record, so the mark
 * goes from the margin (BA16). Given `id`, that one and any other a sync
 * brought to the verse; else every one the verse holds (the one this tab
 * rests there, `except`, never). Null when there is none. `trash` lists the
 * trash records.
 */
export function planUnbookmark(records, place, ctx, { id = null, except = null } = {}) {
  const held = bookmarksOn(records, place, { except });
  // Asked for one that isn't on the verse (it went, or it is the one resting): nothing is removed.
  if (id && !held.some((r) => r.id === id)) return null;
  const plans = held.map((r) => planDelete(r, ctx));
  if (!plans.length) return null;
  return {
    put: plans.flatMap((p) => p.put),
    remove: plans.flatMap((p) => p.remove),
    trash: plans.map((p) => p.trash),
  };
}

/**
 * Undo a deletion: the record comes back and its trash record goes. Null when
 * there is nothing to bring back (the trash has been emptied).
 */
export function planUndo(trash, ctx) {
  const record = restoreFromTrash(trash, ctx);
  if (!record) return null;
  // Checked as any other write is (RC-1, DI-10): the held record is the file's or a sync's word.
  planWrite({ put: [record] });
  return { put: [record], remove: [trash.id], record };
}

/** Empty every trash record that has waited its 30 days, keeping the tombstones. */
export function planPurge(records, now) {
  const put = [];
  for (const r of records) {
    if (r.kind !== "trash") continue;
    const emptied = emptyTrashRecord(r, now);
    if (emptied !== r) put.push(emptied);
  }
  return { put, remove: [] };
}

/* ── What tabs tell each other ───────────────────────────────────────── */

/**
 * What a write tells the other tabs: the ids it touched and, when known, the
 * kinds of record those were (`changeKinds`), so a tab can skip a notice about
 * records it doesn't draw (BA107). `kinds` null or absent means "unknown", and
 * every listener then hears it.
 */
export function changeMessage(ids, kinds = null, put = null) {
  /** @type {{ v: number, ids: string[], kinds?: string[], sheets?: object[] }} */
  const message = { v: 1, ids: [...new Set(ids)] };
  if (Array.isArray(kinds)) message.kinds = [...kinds];
  // A sheet saved goes with the message whole (Audit 8, DI8-4): a tab
  // closing with typing not yet saved writes over the newest copy it knows,
  // and hearing it here is sooner than reading it back, which waits for that
  // tab's own saves to land. A tab running older code ignores the field.
  const sheets = Array.isArray(put) ? put.filter((r) => r?.kind === "sheet") : [];
  if (sheets.length) message.sheets = sheets;
  return message;
}

/** The sheets a change message carries whole (DI8-4), or [] when it carries none. */
export function readChangeSheets(data) {
  if (!readChangeMessage(data) || !Array.isArray(data.sheets)) return [];
  return data.sheets.filter((r) => r?.kind === "sheet" && typeof r.id === "string" && data.ids.includes(r.id));
}

/** The ids a message names, or null for anything this code didn't send. */
export function readChangeMessage(data) {
  if (data?.v !== 1 || !Array.isArray(data.ids)) return null;
  return data.ids.every((id) => typeof id === "string") ? data.ids : null;
}

/**
 * The kinds a message names, or null when it names none: a message from a tab
 * running an older copy of the page, whose listeners must hear it all.
 */
export function readChangeKinds(data) {
  if (!Array.isArray(data?.kinds)) return null;
  return data.kinds.every((k) => typeof k === "string") ? data.kinds : null;
}

/* ── Who needs to hear a change (BA107) ──────────────────────────────── */

/**
 * What a bookmark that moves as the reader reads tells listeners it changed
 * (bookmark-follow.js), in place of `bookmark`: it writes every few seconds,
 * and a view that redrew for each would flicker under the reader.
 */
export const MOVE_KIND = "bookmarkMove";

/**
 * The kinds a view that is not about where the reader is leaves out of what it
 * hears: a reading place another client kept, and a bookmark moving (BA107).
 */
export const QUIET_KINDS = Object.freeze(["place", MOVE_KIND]);

/**
 * Kinds of record that mark no chapter's text and no list of marks: a sheet
 * (its autosave writes every few hundred milliseconds while typing, and a
 * sheet can be 512 KB), a reading place, and a collection (D13: adding to one
 * writes only the collection, which draws nothing on the text). A view of
 * marks subscribes with `{ except }` this (Audit 2, DK-5). A bookmark that
 * moves is not in it.
 */
export const NO_CHAPTER_KINDS = Object.freeze(["place", "sheet", "collection"]);

/**
 * The kinds of record a write changes, for a listener that draws only some
 * kinds: every kind it puts, and every kind it replaces or removes (`before`:
 * the records as they stood in the same transaction, null where there was
 * none), so a record that changes kind is heard as both. A trash record counts
 * as itself and as what it holds, since a deletion is a note leaving the
 * notes (and a restore the trash record leaving the trash), and a view that
 * draws notes must hear both.
 *
 * Null when the kinds can't be told, which every listener then hears: a
 * record with no kind, or a removal when `before` wasn't read.
 *
 * @param {{ put: object[], remove: string[] }} plan
 * @param {(object | null)[] | undefined} before
 * @returns {string[] | null}
 */
export function changeKinds(plan, before) {
  if (plan.remove.length && !Array.isArray(before)) return null;
  const kinds = new Set();
  let known = true;
  const add = (r) => {
    if (typeof r?.kind !== "string") {
      known = false;
      return;
    }
    kinds.add(r.kind);
    if (r.kind === "trash") {
      for (const held of [r.deletedKind, r.record?.kind]) if (typeof held === "string") kinds.add(held);
    }
  };
  for (const r of plan.put) add(r);
  for (const r of before ?? []) if (r) add(r);
  return known ? [...kinds].sort() : null;
}

/**
 * Whether a listener hears a change. `filter` is what it subscribed with:
 * `{ kinds }` hears a change touching any of those kinds, `{ except }` one
 * touching any kind outside those, and none (or both empty) hears everything.
 * A change of unknown kinds (`kinds` null) is heard by all.
 */
export function hearsChange(filter, kinds) {
  if (!filter || !Array.isArray(kinds)) return true;
  if (Array.isArray(filter.kinds) && !kinds.some((k) => filter.kinds.includes(k))) return false;
  if (Array.isArray(filter.except) && !kinds.some((k) => !filter.except.includes(k))) return false;
  return true;
}

/**
 * The notebook's listeners: `add(fn, filter)` returns the way to remove it,
 * and `notify(ids, origin, kinds)` calls each listener that hears the change
 * as `fn(ids, origin, kinds)`. A listener that subscribes with no filter hears
 * every change, as before.
 */
export function listenerSet() {
  const entries = new Set();
  return {
    add(fn, filter) {
      const entry = { fn, filter };
      entries.add(entry);
      return () => entries.delete(entry);
    },
    // `sheets`: the sheets another tab's message carried whole (DI8-4).
    notify(ids, origin, kinds = null, sheets = []) {
      for (const { fn, filter } of entries) if (hearsChange(filter, kinds)) fn(ids, origin, kinds, sheets);
    },
  };
}

/**
 * A notebook meta value changed (BA96): "last looked" for What's new, the last
 * copy saved. It names no record, so a tab hearing it redraws only what reads
 * meta, never the marks; readChangeMessage ignores it.
 */
export function metaMessage(key) {
  return { v: 1, meta: String(key) };
}

/** The meta key a message names, or null for anything else. */
export function readMetaMessage(data) {
  return data?.v === 1 && typeof data.meta === "string" && data.meta && !("ids" in data) ? data.meta : null;
}

/* ── Reading the notebook ────────────────────────────────────────────── */

const bookIndex = (key) => {
  const i = BOOK_ORDER.indexOf(key);
  return i === -1 ? Infinity : i;
};

/** Bible order, then the order records were made: the notebook's one order. */
export function byPlace(a, b) {
  return (
    bookIndex(a.bookKey) - bookIndex(b.bookKey) ||
    (a.chapter ?? 0) - (b.chapter ?? 0) ||
    (a.verse ?? 0) - (b.verse ?? 0) ||
    String(a.created).localeCompare(String(b.created))
  );
}

/**
 * The records a reader sees, in Bible order then the order they were made.
 * Trash records are left out; records not on the text (a label, a mark rule, a
 * sheet) come last.
 */
export function liveRecords(records) {
  return records.filter((r) => r && r.kind !== "trash").sort(byPlace);
}

/** One chapter's records, in the same order. */
export function forChapter(records, bookKey, chapter) {
  return liveRecords(records.filter((r) => r?.bookKey === bookKey && r.chapter === chapter));
}

/**
 * An article's slug today: `slug` followed through `renamed` (old slug to
 * new, src/data/article-slugs.json) to its end, since an article may be
 * renamed more than once. A loop stops where it would repeat.
 */
export function currentSlug(slug, renamed = {}) {
  const seen = new Set([slug]);
  let at = slug;
  while (Object.hasOwn(renamed, at) && !seen.has(renamed[at])) {
    at = renamed[at];
    seen.add(at);
  }
  return at;
}

/**
 * The reader's notes on one glossary entry or article (N11, provisional): `type`
 * is "glossaryEntry" or "article"; an `id` of null takes every entry or
 * article of that type. `renamed` maps an article's old slug to its new one
 * (src/data/article-slugs.json), so a note follows a renamed article.
 */
export function forProse(records, type, id = null, renamed = {}) {
  const current = (v) => (type === "article" ? currentSlug(v, renamed) : v);
  return liveRecords(records.filter((r) => r?.kind === "note" && typeof r[type] === "string" && (id == null || current(r[type]) === id)));
}

/**
 * "Romans 8:3", "Romans 8:3–5", "Glossary: Flesh" or an article's title for a
 * note on one (N11), or "" for a record on neither.
 */
export function recordReference(r) {
  if (typeof r?.glossaryEntry === "string") return `Glossary: ${r.targetTitle || r.glossaryEntry}`;
  if (typeof r?.article === "string") return r.targetTitle || r.article;
  if (!r?.bookKey || !r.chapter) return "";
  const base = `${bookKeyToLabel(r.bookKey)} ${r.chapter}`;
  if (!r.verse) return base;
  return r.endVerse && r.endVerse !== r.verse ? `${base}:${r.verse}–${r.endVerse}` : `${base}:${r.verse}`;
}


/**
 * The Chapter View link for a record on the text, in the format's address form
 * (`/romans-8/#v3`, `#v3-5` for a range), or null for one that isn't.
 */
export function recordHref(r) {
  if (typeof r?.glossaryEntry === "string") return `/glossary/#${r.glossaryEntry}`;
  if (typeof r?.article === "string") return `/articles/${r.article}/`;
  // A record this code can't edit is drawn as it came, so its book key is not
  // known to be one (desk-passage.mjs, isChapterAddress): null, not a link.
  const path = chapterPath(r?.bookKey, r?.chapter);
  if (!path) return null;
  if (!r.verse) return path;
  return r.endVerse && r.endVerse !== r.verse ? `${path}#v${r.verse}-${r.endVerse}` : `${path}#v${r.verse}`;
}

const KIND_NAMES = {
  highlight: "Highlight",
  note: "Note",
  bookmark: "Bookmark",
  place: "Place",
  markRule: "Mark rule",
  label: "Label",
  sheet: "Sheet",
  footnotePin: "Saved footnote",
  collection: "Collection",
  savedPassage: "Saved passage",
};

/** What a reader calls a record's kind. An unknown kind is just "Item". */
export function kindName(kind) {
  return KIND_NAMES[kind] ?? "Item";
}

/**
 * The verb for taking a record away, so every surface speaks the same one
 * (Audit 2, CP-7): a mark put on the text (a bookmark, a highlight) is
 * removed, a saved passage or footnote is unsaved (E324), and anything the reader typed or
 * named (a note, a label, a sheet, a collection) is deleted. [button, past tense].
 */
const TAKE_OFF = {
  bookmark: ["Remove", "removed"],
  highlight: ["Remove", "removed"],
  footnotePin: ["Unsave", "unsaved"],
  savedPassage: ["Unsave", "unsaved"],
  collection: ["Delete", "deleted"],
};
export function takeOff(kind) {
  return TAKE_OFF[kind] ?? ["Delete", "deleted"];
}

/**
 * The `client` field for a record the website writes: `web/2026.10`, the year
 * and month of the text the page was built from, so it moves with each month's
 * publishes without a version number of its own to keep.
 */
export function webClient(contentVersion) {
  const m = /^v(\d{4})(\d{2})\d{2}\./.exec(contentVersion ?? "");
  return m ? `web/${m[1]}.${m[2]}` : "web/dev";
}
