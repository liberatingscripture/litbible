// src/lib/desk-records.mjs
//
// The Study Desk's records, as STUDY-DESK-FORMAT.md defines them: the ten
// kinds (draft 1's ten less `legend`, dropped 2026-10-07, and `hidden`,
// dropped from the website and both apps on the 2026-11-23 call, plus draft
// 2's `footnotePin`, BDR's request of 2026-10-09, `collection`, D13,
// BVJ's 2026-11-18, for BDR to review, and `savedPassage`, kind 13, BVJ's
// answer to #864 of 2026-12-12, for BDR to confirm), the
// fields every record carries, and the few rules every client keeps when it
// makes or changes one. Pure: no storage, no DOM, no
// clock or randomness of its own unless the caller leaves them out.
//
// `hidden` (kind 3, the hidden passage) is not in KINDS, so a record of that
// kind is one this code doesn't know: carried as it arrived, never edited,
// never drawn as a hidden passage (principle 6, and the format's kind 3).
//
// Three of the format's principles are enforced here rather than left to each
// caller:
//   4. `modified` changes only when the reader changes something. editRecord
//      is the one way to change a record, and the only place `modified` moves.
//   6. Keep what you don't understand. Nothing here drops a field it doesn't
//      know, and a record of an unknown kind, or written by a newer schema,
//      can't be edited at all: canEdit says no, and editRecord refuses. It is
//      carried as it arrived.
//   7. A client on older text never corrects a record made on newer text.
//      mayRewriteAnchor answers that from `contentVersion`.
//
// Deleting follows BDR's answer to item 20 (rule c, 2026-10-09): the `trash`
// record holds the deleted id, the deletion time, the whole deleted record for
// 30 days and the deleted record's kind (`deletedKind`, added to the website's
// phase 1b fields then; migrateRecord fills it in on older trash records).
// Merging two copies of the notebook is src/lib/desk-merge.mjs.
//
// A sheet (kind 9) is one record. Its own fields are checked by
// desk-sheet-format.mjs (validateSheet), and a sheet written in a newer sheet
// format than this code's is shown but not edited (canEdit), as a newer schema
// is. Making and changing sheets is desk-sheets.mjs.
//
// A collection (kind 12) is one record too, the same way: its own fields are
// checked by desk-collection-format.mjs (validateCollection), one written in a
// newer collection format is shown but not edited (canEdit), and making,
// changing and showing collections is desk-collections.mjs.

import { BOOKS } from "../data/books.js";
import { makeAnchor, rangeOf, resolveAnchor } from "./anchor-core.mjs";
import { COLLECTION_FORMAT, collectionStamps, validateCollection } from "./desk-collection-format.mjs";
import { MAX_VERSE, SHEET_FORMAT, cleanSheetText, sheetStamps, validateSheet } from "./desk-sheet-format.mjs";
import { BOOKMARK_NAME_MAX, cleanBookmarkName } from "./desk-bookmark-names.mjs";

/** The format version this code writes. */
export const SCHEMA_VERSION = 1;

export const KINDS = Object.freeze([
  "highlight",
  "note",
  "bookmark",
  "place",
  "markRule",
  "label",
  "sheet",
  "trash",
  "footnotePin",
  "collection",
  "savedPassage",
]);

export const COLORS = Object.freeze(["yellow", "green", "blue", "pink"]);

export const MARKERS = Object.freeze([
  "note",
  "emphasis",
  "question",
  "heart",
  "lightbulb",
  "flame",
]);

/**
 * Note marker names a client may have written that are no longer in the
 * list, each with the name it reads as now. **`ribbon` left the list on
 * 2026-11-23** (the call with BDR dropped the bookmark picture from the
 * apps' note markers, and BVJ the website's ribbon the same day): a note
 * that carries it, or the name it had until 2026-10-23, `bookmark` (E10),
 * reads as the plain `note`. `star` became `emphasis` on iOS before the
 * format existed, and a note written then still carries `star` on disk, since
 * nothing stored is rewritten (audit 3 DI3-5). Every client reads an old name
 * as the one it maps to and writes that one. A record still holding an old
 * name is valid, and nothing stored is rewritten just because it was read:
 * migrateRecord renames it on the way in, so the next write of that note
 * carries the current name. The apps have not yet listed every name they
 * ever wrote (STUDY-DESK-FOR-THE-APPS.md, ask 4); one not here is refused.
 */
export const RENAMED_MARKERS = Object.freeze({ bookmark: "note", ribbon: "note", star: "emphasis" });

/** A note marker by its current name: the new name for a renamed one. */
export function currentMarker(marker) {
  return typeof marker === "string" && Object.hasOwn(RENAMED_MARKERS, marker) ? RENAMED_MARKERS[marker] : marker;
}

/** Kinds that sit on the text, and so carry `bookKey`, `chapter` and verses. */
const ON_THE_TEXT = new Set(["highlight", "note", "bookmark", "place", "footnotePin", "savedPassage"]);

/**
 * A note's targets other than verses (STUDY-DESK.md N11; BVJ, 2026-10-06),
 * **provisional** (built 2026-10-08, ahead of format draft 2): a glossary
 * entry by its id, which is already a stable key, or an article by its slug,
 * which src/data/article-slugs.json keeps from changing. Such a note may
 * quote the entry's or article's words (src/lib/desk-prose-anchor.mjs) and
 * carries `targetTitle`, a copy of the entry's or article's title for lists.
 * Not N2's `glossaryId`, which follows a term through the translation.
 */
export const PROSE_TARGETS = Object.freeze(["glossaryEntry", "article"]);

/** A note's prose target as { type, id }, or null for a note on verses. */
export function proseTarget(record) {
  for (const type of PROSE_TARGETS) {
    if (typeof record?.[type] === "string" && record[type]) return { type, id: record[type] };
  }
  return null;
}

/** Fields a reader's edit may never change. */
const FIXED = new Set(["id", "kind", "schema", "created"]);

/**
 * A bookmark's place: the fields its `placedAt` stamps (audit 3 DI3-3; BVJ's
 * decision 2, 2026-11-07). A bookmark that moves as the reader reads is
 * written as often as every second, so under rule a (the whole record, newer
 * `modified` wins) a rename on another device always lost to the reading
 * device's next move. So a
 * bookmark carries two stamps beside `modified`: `placedAt` for these
 * fields and `editedAt` for everything else, and the merge takes each group
 * from the copy whose stamp is newer (desk-merge.mjs). The only field-level
 * rule in the format, confined to bookmarks. A copy without the stamps (an
 * app not yet updated, a ribbon read as a bookmark) merges by rule a as before.
 */
export const BOOKMARK_PLACE_FIELDS = Object.freeze(["bookKey", "chapter", "verse", "endVerse", "contentVersion"]);

/** The two stamps as a write of a bookmark leaves them: the group a change touched takes the new `modified`. */
function bookmarkStamps(record, changedKeys, modified) {
  const place = changedKeys.some((k) => BOOKMARK_PLACE_FIELDS.includes(k));
  const other = changedKeys.some((k) => !BOOKMARK_PLACE_FIELDS.includes(k));
  const valid = (t) => typeof t === "string" && ISO.test(t);
  return {
    placedAt: place || !valid(record.placedAt) ? modified : record.placedAt,
    editedAt: other || !valid(record.editedAt) ? modified : record.editedAt,
  };
}

/**
 * A new id: a random (version 4) UUID. `crypto.randomUUID` exists only in a
 * secure context (HTTPS or localhost), so a page served over plain http (a
 * dev server opened from a phone on the network) builds one from
 * `getRandomValues`, which every context has (Audit 8, LG8-12). Every new id
 * the desk makes comes from here.
 */
export function newId() {
  const c = globalThis.crypto;
  if (typeof c?.randomUUID === "function") return c.randomUUID();
  const b = c.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/**
 * A new record. `fields` holds the kind's own fields (`color`, `quote`,
 * `body`, the verses…); the fields every record carries are filled in here.
 *
 * @param {string} kind one of KINDS
 * @param {object} fields
 * @param {{ now?: string, client: string, contentVersion: string, id?: string }} ctx
 */
export function createRecord(kind, fields, { now, client, contentVersion, id } = {}) {
  if (!KINDS.includes(kind)) throw new Error(`desk-records: unknown kind "${kind}"`);
  if (kind === "trash") throw new Error("desk-records: a trash record is made by trashRecord, from the record it holds");
  for (const f of FIXED) {
    if (fields && f in fields) throw new Error(`desk-records: "${f}" is set by createRecord, not passed in`);
  }
  const at = now ?? new Date().toISOString();
  const out = {
    id: id ?? newId(),
    kind,
    schema: SCHEMA_VERSION,
    created: at,
    modified: at,
    client,
    contentVersion,
    labels: [],
    // A bookmark's two stamps (BOOKMARK_PLACE_FIELDS) start with the record.
    ...(kind === "bookmark" ? { placedAt: at, editedAt: at } : {}),
    ...fields,
  };
  // A sheet in a newer format than this code's is never made here (every way
  // in refuses one), and if it were, its stamps would be the newer client's.
  if (kind !== "sheet" || (Number.isInteger(out.sheetFormat) && out.sheetFormat > SHEET_FORMAT)) return out;
  // A new sheet (a copy, a template, a share) is stamped as made now, part by
  // part, whatever times the sheet it came from carried, and keeps no `removed`.
  delete out.removed;
  return { ...out, ...sheetStamps(null, out, at) };
}

/**
 * Whether this client may change a record. A record of an unknown kind or a
 * newer schema is carried untouched (principle 6), and a trash record is
 * written whole, never edited. So is a sheet written in a newer sheet format,
 * or a collection in a newer collection format: an older tab shows it but
 * can't strip what it doesn't understand.
 */
export function canEdit(record) {
  return (
    KINDS.includes(record?.kind) &&
    record.kind !== "trash" &&
    Number.isInteger(record.schema) &&
    record.schema <= SCHEMA_VERSION &&
    !(record.kind === "sheet" && Number.isInteger(record.sheetFormat) && record.sheetFormat > SHEET_FORMAT) &&
    !(record.kind === "collection" && Number.isInteger(record.collectionFormat) && record.collectionFormat > COLLECTION_FORMAT)
  );
}

/**
 * The reader changed something: a new record with `changes` applied and
 * `modified` moved to `now` (or one millisecond past the record's own, if that is
 * later: see laterThan; `exact` stamps `now` as given, for a file's own time). Every field the change doesn't name survives,
 * including fields this code doesn't know. A bookmark's `placedAt` or
 * `editedAt` moves with `modified` when the change touches that group
 * (BOOKMARK_PLACE_FIELDS), and a bookmark without the stamps gains them on
 * its first edit here. A collection gains `collectionFormat` 2, the ids of
 * the members the change took out on `removed`, and an `editedAt` that moves
 * only when the collection itself changed (collectionStamps, for the
 * member-by-member merge); `replaced` names the new members that took another's
 * place in this change (the highlight carry), which arranges nothing. A sheet
 * gains `sheetFormat` 2, a time on each part it changed, `arrangedAt`,
 * `editedAt` and `commercialAt` that move only when the change moved parts,
 * changed its own fields or ticked its commercial box, and the ids of the
 * parts it took out on `removed` (sheetStamps, for the part-by-part merge).
 */
export function editRecord(record, changes, { now, client, exact = false, replaced } = {}) {
  if (!canEdit(record)) {
    throw new Error(`desk-records: record ${record?.id} can't be edited here (kind "${record?.kind}", schema ${record?.schema})`);
  }
  for (const f of Object.keys(changes)) {
    if (FIXED.has(f)) throw new Error(`desk-records: "${f}" can't change`);
  }
  const modified = exact ? (now ?? new Date().toISOString()) : laterThan(record.modified, now ?? new Date().toISOString());
  const out = {
    ...record,
    ...changes,
    modified,
    ...(client ? { client } : {}),
    ...(record.kind === "bookmark" ? bookmarkStamps(record, Object.keys(changes), modified) : {}),
  };
  // A collection records what the change took out and whether it changed the
  // collection itself, for the merge (collectionFormat 2; desk-collection-format.mjs),
  // and a sheet what it took out and which of its clocks moved (sheetFormat 2).
  if (record.kind === "collection") return { ...out, ...collectionStamps(record, out, modified, { replaced }) };
  if (record.kind === "sheet") return { ...out, ...sheetStamps(record, out, modified) };
  return out;
}

/**
 * How far past the clock a time may be and still count as now (DI-8): two
 * devices' clocks differ by seconds, and an edit made on a phone two seconds
 * fast must not be dropped as "from the future". A time further ahead than
 * this is a clock that ran ahead. The merge reads it for times it receives
 * (desk-merge.mjs re-exports it), and `laterThan` for times it steps past.
 */
export const CLOCK_TOLERANCE_MS = 5 * 60_000;

/**
 * `now`, unless that is no later than the version being replaced: then one
 * millisecond past it, so an edit always outranks what it was made over, even
 * on a clock that runs behind (DI-8, a hybrid-clock step). One rule for every
 * stamp (audit 3 DI3-1): an edit steps past the version it replaces, a
 * deletion past the record it deletes, a restore past the deletion it undoes,
 * and an undo past everything it puts back over (laterThanAll). A time that
 * won't parse is ignored.
 *
 * **A stamp never steps more than CLOCK_TOLERANCE_MS past the clock** (Audit
 * 8, DI8-1; BVJ 2026-11-10). A version stamped further ahead than that was
 * made by a clock running ahead, and every other copy holds it clamped to
 * when it arrived, so stepping past it would keep the record "ahead"
 * everywhere for ever: its edits and deletions dropped in both directions.
 * Over such a version the stamp is `now`, which outranks the clamped copies
 * and lets the record heal. `clock` is the device's own time, which
 * `laterThanAll` keeps while `now` steps.
 */
export function laterThan(previous, now, clock = now) {
  const before = typeof previous === "string" ? Date.parse(previous) : NaN;
  if (Number.isNaN(before) || Date.parse(now) > before) return now;
  if (before > Date.parse(clock) + CLOCK_TOLERANCE_MS) return now;
  return new Date(before + 1).toISOString();
}

/** `now` stepped past every one of `previous` that parses (see laterThan). */
export function laterThanAll(now, ...previous) {
  return previous.reduce((at, p) => laterThan(p, at, now), now);
}

/* ── Deleting (item 20, rule c) ──────────────────────────────────────── */

/** How long a trash record keeps the whole deleted record (M7). */
export const TRASH_DAYS = 30;

/**
 * Delete a record: the trash record that replaces it. The live record is
 * removed and this written in its place, never a flag on the live record
 * (iOS found flag flips unreliable in sync). `record` holds the whole deleted
 * record as it was, fields this code doesn't know included, so a record of any
 * kind can be deleted and brought back intact. The deletion is stamped past
 * the record it deletes (laterThan; DI3-1): on a clock behind the one that
 * last edited the record, an equal or earlier `deletedAt` would lose to that
 * edit under rule b when the copies meet, and the deletion would be undone.
 */
export function trashRecord(record, { now, client, contentVersion, id } = {}) {
  if (!record || typeof record.id !== "string") throw new Error("desk-records: nothing to delete");
  if (record.kind === "trash") throw new Error("desk-records: a trash record isn't deleted again");
  const at = laterThan(record.modified, now ?? new Date().toISOString());
  return {
    id: id ?? newId(),
    kind: "trash",
    schema: SCHEMA_VERSION,
    created: at,
    modified: at,
    client,
    contentVersion,
    labels: [],
    deletedId: record.id,
    deletedKind: record.kind,
    deletedAt: at,
    record,
  };
}

/**
 * Undo a deletion: the record the trash record holds, back in the notebook.
 * Undoing is the reader acting, so `modified` moves (principle 4); that is what
 * lets an undo outlast the deletion when two copies of the notebook meet
 * (item 20, question 2): the restore is stamped past the deletion it undoes
 * as well as past the record's own `modified` (laterThanAll; DI3-1), since
 * rule b keeps the deletion over a restore whose stamp is no later than
 * `deletedAt`. A record this code can't edit (an unknown kind, a newer
 * schema) comes back with only the fields every client reads restamped,
 * `modified` and `client`, and every other field as it was deleted (principle
 * 6 is about fields a client doesn't understand; Audit 8 DI8-2, BVJ
 * 2026-11-10): left as it was, its `modified` is older than the deletion, so
 * the deletion won again wherever the two met. Null when the trash record has
 * been emptied and holds only its tombstone.
 */
export function restoreFromTrash(trash, { now, client } = {}) {
  if (trash?.kind !== "trash") throw new Error("desk-records: not a trash record");
  if (!trash.record) return null;
  // A held record that isn't the one deleted would overwrite another (DI-10).
  if (trash.record.id !== trash.deletedId) return null;
  const modified = laterThanAll(now ?? new Date().toISOString(), trash.record.modified, trash.deletedAt);
  if (!canEdit(trash.record)) return { ...trash.record, modified, ...(client ? { client } : {}) };
  // A sheet deleted before the span fonts narrowed can't be edited in the Trash, so it is cleaned as it comes back (DI3-6).
  return {
    ...cleanSheetText(trash.record),
    modified,
    ...(client ? { client } : {}),
    // A restore is the reader acting on the whole bookmark: both stamps move.
    ...(trash.record.kind === "bookmark" ? { placedAt: modified, editedAt: modified } : {}),
  };
}

/**
 * After TRASH_DAYS a trash record drops what it held (`record`) and keeps the
 * rest as its tombstone (the common fields, `deletedId`, `deletedKind`,
 * `deletedAt`), indefinitely, so a stale backup can't bring the record back
 * (A-F10). The same record when it isn't due yet, or is
 * already empty. Emptying isn't the reader changing anything, so `modified`
 * stays put.
 */
export function emptyTrashRecord(trash, now = new Date().toISOString()) {
  if (trash?.kind !== "trash" || !("record" in trash)) return trash;
  const due = Date.parse(trash.deletedAt) + TRASH_DAYS * 86_400_000;
  if (!(Date.parse(now) >= due)) return trash;
  const { record: _dropped, ...tombstone } = trash;
  return tombstone;
}

/**
 * Bring a record up to SCHEMA_VERSION. A record from a newer schema is
 * returned unchanged, and canEdit keeps it read-only.
 *
 * Three changes so far, within schema 1:
 * - a trash record written before `deletedKind` existed (phase 1b's
 *   provisional fields) takes the kind from the record it holds. A tombstone
 *   already emptied can't recover it and stays as it is; nothing reads the
 *   kind of a deletion past its 30 days;
 * - a note with an old marker name (RENAMED_MARKERS: `ribbon` and `bookmark`
 *   read as `note`, `star` as `emphasis`) takes the current name,
 *   and so does a note a trash record holds, so undoing its deletion brings
 *   it back renamed. A note this code can't edit (a newer schema) is left as
 *   it arrived;
 * - a ribbon, a `place` with `ribbon: true`, reads as a bookmark that moves
 *   as the reader reads (STUDY-DESK-FIXES.md E9; BDR accepted it, 2026-10-23): same
 *   id, same verse, its `name` the bookmark's `label`, and `follow: true`.
 *   A trash record holding one takes the same shape, and its `deletedKind`
 *   follows. A `place` with no `ribbon` (a reading place another client kept)
 *   is not changed. Nothing stored is rewritten for a read: the next write of
 *   the bookmark carries the new kind, on the same id;
 * - since BVJ's answer to #864 (2026-12-12; STUDY-DESK-FORMAT.md, "Reading
 *   the old shape"), every bookmark moves, and the one that stayed put is a
 *   saved passage, kind 13. So a `bookmark` without `follow: true` reads as a
 *   `savedPassage` on the same id, with `follow`, `from`, `placedAt`,
 *   `editedAt` and an old `label` dropped and everything else as it was; a
 *   bookmark that moves with no `name` reads an old `label` as its name
 *   (and a ribbon's name is read the same way); and a collection's rule for
 *   `{ kind: "bookmark", label }` reads as one for `savedPassage`, its
 *   `except` and `exceptAt` kept, since the ids are the same. Each reaches a
 *   record a trash record holds too, and `deletedKind` follows the kind.
 * Reading isn't an edit, so `modified` never moves here. Returns the record
 * itself when nothing needed changing, so a second read changes nothing.
 */
export function migrateRecord(record) {
  let r = record;
  if (r?.kind === "trash" && r.record) {
    const before = r.record.kind;
    const held = readNew(r.record);
    if (held !== r.record) {
      r = { ...r, record: held };
      // The deletion names the kind the held record reads as now.
      if (held.kind !== before && r.deletedKind === before) r = { ...r, deletedKind: held.kind };
    }
  }
  if (r?.kind === "trash" && r.deletedKind == null && typeof r.record?.kind === "string") {
    r = { ...r, deletedKind: r.record.kind };
  }
  return readNew(r);
}

/** One record in the shape this code writes, by every change above but the trash record's own. */
function readNew(r) {
  return bookmarkRulesToSaved(bookmarkName(stayPutToSaved(renameMarker(ribbonToBookmark(r)))));
}

function renameMarker(r) {
  if (r?.kind !== "note" || !canEdit(r)) return r;
  const marker = currentMarker(r.marker);
  return marker === r.marker ? r : { ...r, marker };
}

function ribbonToBookmark(r) {
  if (r?.kind !== "place" || r.ribbon !== true || !canEdit(r)) return r;
  const { name, ribbon: _ribbon, ...rest } = r;
  const kept = cleanBookmarkName(name);
  return { ...rest, kind: "bookmark", follow: true, ...(kept ? { name: kept } : {}) };
}

/** A bookmark that stays put, as the saved passage it is now (E324). */
function stayPutToSaved(r) {
  if (r?.kind !== "bookmark" || r.follow === true || !canEdit(r)) return r;
  const { follow: _f, from: _from, placedAt: _p, editedAt: _e, label: _l, ...rest } = r;
  return { ...rest, kind: "savedPassage" };
}

/** A bookmark that moves with no name of its own takes its old `label` as its name (E324). */
function bookmarkName(r) {
  if (r?.kind !== "bookmark" || !canEdit(r) || !("label" in r) || cleanBookmarkName(r.name)) return r;
  const name = cleanBookmarkName(r.label);
  if (!name) return r;
  const { label: _l, ...rest } = r;
  return { ...rest, name };
}

/** A collection's rules for labeled bookmarks, as rules for labeled saved passages (E324). */
function bookmarkRulesToSaved(r) {
  if (r?.kind !== "collection" || !canEdit(r) || !Array.isArray(r.members)) return r;
  if (!r.members.some(isBookmarkRule)) return r;
  return {
    ...r,
    members: r.members.map((m) => (isBookmarkRule(m) ? { ...m, match: { ...m.match, kind: "savedPassage" } } : m)),
  };
}

const isBookmarkRule = (m) =>
  m?.type === "rule" && m.match != null && typeof m.match === "object" && m.match.kind === "bookmark";

/** The longest a note's words may be (SEC-6): far past a margin note, short of slowing every draw of it. */
export const MAX_NOTE_BODY = 65_536;

/**
 * The largest record of any kind, as JSON bytes (1 MB; audit 3 SEC3-1, BVJ's
 * decision 7). The kind-specific limits above and in validateSheet apply only
 * to records this code can edit, so a note from a newer schema with a 40 MB
 * body was kept, drawn, backed up and would have synced. This ceiling is
 * checked for every record, whatever its schema or kind, and sits far above
 * every real limit, so a newer client's records are never touched by it.
 * Within SEC Q2's option B: a kept record is still never rewritten.
 */
export const MAX_RECORD_BYTES = 1_048_576;

/** A record's size as JSON bytes; Infinity when it can't be serialized. */
export function recordBytes(r) {
  try {
    return new TextEncoder().encode(JSON.stringify(r)).length;
  } catch {
    return Infinity;
  }
}

/** The longest a label's name may be (SEC3-4); the form's field stops at 60. */
export const LABEL_NAME_MAX = 200;

/** A string's length as a reader counts it (code points). */
const chars = (s) => Array.from(s).length;

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

/**
 * Problems with the fields the format names, as plain sentences; empty when
 * there are none. Unknown fields are never a problem, and a record of an
 * unknown kind or a newer schema is checked only for the fields every record
 * carries, since its own fields aren't this code's to judge, and for the size
 * ceiling (MAX_RECORD_BYTES), which holds for every record.
 */
export function validateRecord(r) {
  const problems = [];
  const need = (ok, msg) => ok || problems.push(msg);

  need(typeof r?.id === "string" && r.id.length > 0, "id is missing");
  need(typeof r?.kind === "string" && r.kind.length > 0, "kind is missing");
  need(Number.isInteger(r?.schema) && r.schema >= 1, "schema is not a positive integer");
  need(ISO.test(r?.created ?? ""), "created is not an ISO 8601 UTC time");
  need(ISO.test(r?.modified ?? ""), "modified is not an ISO 8601 UTC time");
  need(typeof r?.client === "string", "client is missing");
  need(typeof r?.contentVersion === "string", "contentVersion is missing");
  need(Array.isArray(r?.labels) && r.labels.every((l) => typeof l === "string"), "labels is not a list of IDs");
  need(recordBytes(r) <= MAX_RECORD_BYTES, `the record is too large to keep (over ${MAX_RECORD_BYTES / 1024 / 1024} MB as JSON)`);
  if (problems.length || !canEdit(r)) return problems;

  const k = r.kind;
  const onProse = k === "note" && PROSE_TARGETS.some((t) => r[t] != null);
  if (onProse) {
    need(PROSE_TARGETS.filter((t) => r[t] != null).length === 1, "a note has one target");
    need(Boolean(proseTarget(r)), "the note's target is empty");
  }
  if (ON_THE_TEXT.has(k) && !(k === "note" && (r.glossaryId || onProse))) {
    need(r.bookKey in BOOKS, `bookKey "${r.bookKey}" is not a book`);
    need(Number.isInteger(r.chapter) && r.chapter >= 1 && r.chapter <= (BOOKS[r.bookKey] ?? 0), "chapter is out of range");
    need(Number.isInteger(r.verse) && r.verse >= 1, "verse is not a positive integer");
    need(r.endVerse == null || (Number.isInteger(r.endVerse) && r.endVerse >= r.verse), "endVerse comes before verse");
    // A ceiling on both ends, which no chapter reaches (GF8c-1; MAX_VERSE).
    need(!(r.verse > MAX_VERSE) && !(r.endVerse > MAX_VERSE), `a verse is past ${MAX_VERSE}, more than any chapter has`);
  }
  if (r.quote != null) {
    const q = r.quote;
    need(typeof q.exact === "string" && q.exact.length > 0, "quote.exact is empty");
    need(typeof q.prefix === "string" && typeof q.suffix === "string", "quote needs prefix and suffix");
  }
  if (k === "highlight") {
    need(COLORS.includes(r.color), `color "${r.color}" is not one of ${COLORS.join(", ")}`);
    need(r.quote != null, "a highlight needs a quote");
  }
  if (k === "note") {
    need(typeof r.body === "string", "body is not text");
    need(typeof r.body !== "string" || r.body.length <= MAX_NOTE_BODY, `body is too long to keep (over ${MAX_NOTE_BODY} characters)`);
    // An old marker name is still valid: every client reads it as the name it maps to.
    need(MARKERS.includes(currentMarker(r.marker)), `marker "${r.marker}" is not one of ${MARKERS.join(", ")}`);
    // A note's `footnote` and `n` named the footnote it was on until notes on a
    // footnote were withdrawn (BVJ, 2026-11-10; E79). They are not checked:
    // one left from before reads as a note on its verse, the fields carried
    // untouched (format, principle 6).
    // A note's `bodyHtml`, its formatted copy (ask 29; BDR, 2026-12-11), is
    // not checked either. No client writes or draws it in version 1, and
    // `body` holds the words and wins, so refusing a note for its copy would
    // lose words a client can show, and would refuse the reader's own edit
    // (planWrite checks every save). A client that writes or draws it checks
    // it then: collectionTextHtml(copy) === copy, within 131,072 UTF-16
    // units (twice MAX_NOTE_BODY). The 1 MB ceiling above still holds.
  }
  if (k === "place") need(typeof r.name === "string", "name is not text");
  if (k === "bookmark") {
    // A bookmark's `label` (its old name, read as `name` by migrateRecord) is
    // not checked: a record that still carries one keeps it untouched
    // (format, principle 6). Its `name` is optional here though the format
    // asks for one, since a bookmark from before 2026-12-12 has none and
    // shows as "Bookmark" and a number (desk-bookmark-names.mjs).
    need(r.follow == null || typeof r.follow === "boolean", "follow is not true or false");
    need(r.placedAt == null || ISO.test(r.placedAt), "placedAt is not an ISO 8601 UTC time");
    need(r.editedAt == null || ISO.test(r.editedAt), "editedAt is not an ISO 8601 UTC time");
    need(r.name == null || typeof r.name === "string", "name is not text");
    need(typeof r.name !== "string" || chars(r.name) <= BOOKMARK_NAME_MAX, `name is too long (over ${BOOKMARK_NAME_MAX} characters)`);
  }
  if (k === "savedPassage") {
    // Whole verses, as a collection's passage is (format, kind 13), with the
    // same optional copy of their words.
    need(r.verseCopy == null || typeof r.verseCopy === "string", "verseCopy is not text");
    need(r.verseCopyAsOf == null || typeof r.verseCopyAsOf === "string", "verseCopyAsOf is not text");
  }
  if (k === "footnotePin") {
    need(typeof r.footnote === "string" && r.footnote.length > 0, "footnote is empty");
    need(r.n == null || (Number.isInteger(r.n) && r.n >= 1), "n is not a positive integer");
  }
  if (k === "label") {
    need(typeof r.name === "string" && r.name.length > 0, "name is empty");
    need(typeof r.name !== "string" || chars(r.name) <= LABEL_NAME_MAX, `name is too long (over ${LABEL_NAME_MAX} characters)`);
  }
  if (k === "markRule") need(COLORS.includes(r.color), `color "${r.color}" is not one of ${COLORS.join(", ")}`);
  if (k === "sheet") problems.push(...validateSheet(r));
  if (k === "collection") problems.push(...validateCollection(r));
  return problems;
}

/* ── Anchors ─────────────────────────────────────────────────────────── */

/**
 * The fields a record keeps for chapter text [start, end): its verses and its
 * quote. `chapter` is the anchor-core shape, from either builder.
 */
export function quoteFields(chapter, start, end) {
  const a = makeAnchor(chapter, start, end);
  return {
    verse: a.verse,
    endVerse: a.endVerse,
    quote: { exact: a.exact, prefix: a.prefix, suffix: a.suffix },
  };
}

/** The verses' anchor text, for `verseCopy` (C3, A-F8). */
export function verseCopyFor(chapter, verse, endVerse = verse) {
  const r = rangeOf(chapter, verse, endVerse);
  return r ? chapter.text.slice(r[0], r[1]) : null;
}

/**
 * Where a record sits in today's text: resolveAnchor for a quoted record, and
 * the whole verse range for one with no quote (a note on a whole verse, a
 * bookmark, a place), which is "found" as long as the verses exist.
 * Nothing is written back (principle 5).
 */
export function placeRecord(chapter, record) {
  const endVerse = record.endVerse ?? record.verse;
  if (record.quote) {
    return resolveAnchor(chapter, { verse: record.verse, endVerse, ...record.quote });
  }
  const r = rangeOf(chapter, record.verse, endVerse);
  return r ? { status: "found", start: r[0], end: r[1] } : { status: "lost", start: null, end: null };
}

/* ── Content versions (principle 7) ──────────────────────────────────── */

const VERSION = /^v(\d{8})\.([0-9a-f]+)$/;

/**
 * Order two `contentVersion` strings (`v20261004.5d2c847d`): -1, 0 or 1, or
 * null when they can't be ordered. Only the date orders them, since the hash
 * is a fingerprint, so two different publishes on one day are null.
 */
export function compareContentVersions(a, b) {
  if (a === b) return 0;
  const ma = VERSION.exec(a ?? "");
  const mb = VERSION.exec(b ?? "");
  if (!ma || !mb || ma[1] === mb[1]) return null;
  return ma[1] < mb[1] ? -1 : 1;
}

/**
 * Whether a client whose text is `currentVersion` may rewrite this record's
 * anchor when the reader acts (Keep, Mark the new words). Never when the
 * record was made on newer text than the client has, and not when the two
 * can't be ordered: the client should fetch /api/version.json first.
 */
export function mayRewriteAnchor(record, currentVersion) {
  const c = compareContentVersions(record.contentVersion, currentVersion);
  return c !== null && c <= 0;
}
