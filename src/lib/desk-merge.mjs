// src/lib/desk-merge.mjs
//
// Merging two copies of a reader's notebook (STUDY-DESK-FORMAT.md, "Clocks"
// and kind 10 `trash`; STUDY-DESK.md, "When notes collide: rules a to e").
// Opening an export file uses it (src/lib/desk-export.mjs, "Open this copy"),
// and phase 4's sync would be the same function with a service on the other
// side. Pure: no storage, no DOM, and no clock of its own unless the caller
// leaves `now` out.
//
// The rules, in the order they apply. a to c are BDR's answers of 2026-10-09,
// settled with the apps; the collapse rule (6) is the website's proposal of
// 2026-10-12, for BDR to confirm, and the apps should not implement it until
// they have.
//
//   a. The newer writing wins, for every kind, notes included. Two records
//      with one `id`: the later `modified` wins and the older is discarded
//      (BVJ, going with BDR: no conflict copy). Times compare as instants, not
//      as strings, since fractional digits and offsets can differ. An exact
//      tie goes to the optional `tiebreak`; with none, the LOCAL copy stays
//      and nothing is written. Under sync the tiebreak is the rule that the
//      row the service holds wins (BDR, 2026-11-29; BVJ, 2026-11-30; merge
//      vectors version 17, whose cases name the service's side, `service`).
//      ONE EXCEPTION, the format's only field-level rule (audit 3 DI3-3;
//      BVJ's decision 2, 2026-11-07; merge vectors version 5, for BDR to
//      review): two copies of a bookmark that both carry `placedAt` and
//      `editedAt` merge by group. The place (BOOKMARK_PLACE_FIELDS: book,
//      chapter, verses, contentVersion, with `placedAt`) comes from the copy
//      whose `placedAt` is later, everything else from the copy whose
//      `editedAt` is later, and `modified` and `client` from the copy whose
//      `modified` is later; a tie in any stamp is settled as rule a settles
//      one. A bookmark that moves as the reader reads is written every two
//      seconds, so by the whole record a rename, a label or "Move as I read"
//      turned off elsewhere always lost to the next move. A copy without
//      both stamps merges by rule a as before.
//      A SECOND: collections merge member by member (collectionFormat 2;
//      BVJ, 2026-12-04, for the apps' 2.3, which add and remove members,
//      and from 2026-12-10 may arrange them too; merge vectors version 10,
//      a phone's arrangement version 12). The members are both copies' less any id
//      either lists in `removed`, in the order of the copy whose `editedAt`
//      (when the collection itself last changed: its description, order,
//      arrangement or headings) is later, the other's new members at the
//      end; rules keep both copies' `except`; everything else comes from
//      that copy, but the name, from the copy whose `namedAt` is later (its
//      own clock; BVJ, 2026-12-10, BDR's ask 5; merge vectors version 11),
//      and `modified` and `client` from the later `modified`.
//      mergeCollection has the details. A collection in a format this code
//      doesn't know merges whole, by rule a. Two trash records holding a
//      collection, and a deletion that stands over a live copy, merge the
//      held copies the same way, as a bookmark's are (rule 6, rule b).
//      A THIRD: sheets merge part by part (sheetFormat 2; E319, BVJ
//      2026-12-10, so the apps can edit sheets; merge vectors version 14).
//      The order is the copy's whose `arrangedAt` is later, each part both
//      hold is the copy's whose part `editedAt` is later, the other copy's
//      new parts go after the parts they followed there, and an id either
//      lists in `removed` is left out; the sheet's own fields come from the
//      later sheet `editedAt`, the commercial box from the later
//      `commercialAt`, `modified` and `client` from the later `modified`.
//      mergeSheet has the details. A sheet written before the stamps
//      (sheetFormat 1) reads each missing time as its `modified`; one in a
//      format this code doesn't know merges whole by rule a. Held copies
//      merge as a collection's do.
//   clamp. A record arriving from the other side whose `modified` (or, for a
//      trash record, `deletedAt`, or the `modified` of the copy it holds; or,
//      for a bookmark, `placedAt` or `editedAt`; for a collection, `editedAt`
//      or `namedAt`; for a sheet, `editedAt`, `arrangedAt`, `commercialAt`,
//      or a part's `editedAt`) is
//      later than the cap is treated as the cap, and the copy written carries
//      the clamped value. The cap is `now`, or the other side's `exported`
//      time when that is earlier (an export file's own time: nothing in a file
//      can be newer than the file). One device's clock claiming the future
//      must not win every later argument, so a record that had to be clamped
//      (it "ran ahead") NEVER beats anything this side holds: it is dropped
//      when this side has a record with its id or a deletion of it, or (for a
//      trash record) the record it deletes or another deletion of it, and is
//      written, at the cap, only when this side has nothing for it. Clamping
//      on each arrival alone isn't enough: the cap moves with `now`, so the
//      same file opened again would beat an edit or a deletion made in
//      between (audit BA4, BA12). Local records are never clamped: they are
//      the reader's own.
//   b. Deleted on one side, edited on the other: a live record X against a
//      trash record whose `deletedId` is X, from either side. The later action
//      wins: if the live record's `modified` is later than the trash record's
//      `deletedAt`, the record lives and the trash record goes. Earlier or
//      EQUAL, the deletion stands. (An undo restamps `modified`, which is why
//      an undo outlasts the deletion it undoes: restoreFromTrash.) When the
//      deletion stands over a copy newer than the one the trash record holds
//      (edited on one device, deleted later on another that hadn't seen the
//      edit), the trash record takes the newer copy, so an undo or a restore
//      from the trash brings back the reader's last words. Same principle as
//      rule 6's "newer content", and the same proposal (2026-10-12).
//      A bookmark carrying both stamps is edited at its `editedAt`, not its
//      `modified` (Audit 8 PC8B-2, = DI6-5; merge vectors version 7; BVJ's
//      direction 2026-11-10, for BDR to review): a move as the reader reads
//      is reading, not an edit, so a deletion made on one device stands
//      against a laptop still reading it elsewhere. A rename, a label or the
//      "Move as I read" switch after the deletion still brings it back, and
//      so do a restore and an undo, which stamp `editedAt` too.
//   c. 30 days in the trash, then a tombstone kept forever, so a stale backup
//      can't revive a deleted record. A tombstone keeps `deletedAt`, which is
//      all rule b compares, so it blocks a stale live record exactly as the
//      full trash record did. After merging, emptyTrashRecord runs on every
//      surviving trash record, local ones too.
//   6. Two trash records for one deletion (same `deletedId`, different ids:
//      two devices each deleted it) collapse to ONE, so the notebook doesn't
//      carry a duplicate forever. The survivor is the one with the later
//      `deletedAt` (a tie: the lower `id`, by plain string comparison), so
//      every client keeps the same id and the copies converge. That makes its
//      `deletedAt` the later deletion, which is rule b's "later action wins":
//      an edit made between the two deletions does not bring the record back.
//      Its `record` and `deletedKind` come from whichever trash record holds
//      the NEWER content, judged by the held record's `modified` (rule a); if
//      only one still holds content, that one; if neither, none; on a tie, the
//      survivor's own. Its `modified` is the later of the two.
//      Two copies of ONE trash record (the same id on both sides) merge the
//      same way, and there every tie (the two `deletedAt`, the two held
//      copies' `modified`) goes to the local copy, or to the arriving one when
//      `tiebreak` favors it (step 4g, 2026-11-24; BDR, 2026-11-29: the
//      service's copy wins "inside one trash record too"; merge vectors
//      version 17: under sync two devices can hold one trash record with
//      different held copies of equal `modified`, and each kept its own).
//   7. Principle 6, keep what you don't understand. A record of an unknown
//      kind, from a newer schema, or with fields this code doesn't know merges
//      by the same id and `modified` rules and is written back exactly as it
//      arrived. Nothing kind-specific is read or validated here. The one
//      change to an arriving record is migrateRecord, which returns it as it
//      was unless something needed filling in or a note's marker has an old
//      name (`ribbon` and `bookmark` read as `note`, `star` as `emphasis`;
//      vectors version 9), or it is in a bookmark's old shape (a bookmark
//      that stays put reads as a saved passage, an old `label` as a moving
//      bookmark's `name`, a collection's rule for labeled bookmarks as one for
//      labeled saved passages; vectors version 16). A `hidden` record (kind 3, dropped 2026-11-23) is
//      an unknown kind like any other, and is carried as it arrived.
//   8. Highlights are NOT re-run through the overlap rule (desk-highlights.mjs).
//      Each client applies that only when the reader makes or removes a
//      highlight, so a merge never trims or joins one.
//   9. A malformed arriving record (no string `id`, no `kind`, an unparsable
//      `modified`, or a trash record without a `deletedId`, naming itself as
//      what it deleted, or with an unparsable `deletedAt`) is skipped and
//      reported, never written. So is one whose `kind` differs from another
//      copy of its id, on this side or in the same input: one id is one
//      record, so a trash record never replaces the note it shares an id
//      with (audit BA11). The
//      local side is trusted to be what the store holds: its records are only
//      read, leniently (a local time that won't parse loses to anything), and
//      through migrateRecord, as every side is (E324: a bookmark that stayed
//      put is a saved passage on both sides, not a bookmark here and a saved
//      passage arriving).
//      Several records with one id inside one input are merged among
//      themselves first, by the same rules (an exact tie there takes the
//      smaller JSON text, so the order of the input never matters).
//
// The result doesn't depend on the order of either input, merging the same
// incoming twice writes nothing the second time (on a later day too, which is
// what the clamp's never-beats rule is for), and merging A into B and B into
// A end with the same records, apart from the places the rules name as
// one-sided: the local copy staying on an exact tie, clamping, and skipping.

import { BOOKMARK_PLACE_FIELDS, CLOCK_TOLERANCE_MS, canEdit, emptyTrashRecord, migrateRecord } from "./desk-records.mjs";
import { COLLECTION_LIMITS, REMOVED_LIMIT, editedTime, namedTime } from "./desk-collection-format.mjs";
import { SHEET_LIMITS, SHEET_REMOVED_LIMIT, arrangedTime, commercialTime, partTime, sheetEditedTime } from "./desk-sheet-format.mjs";

/* ── Times ───────────────────────────────────────────────────────────── */

/** A time as milliseconds, or -Infinity when it is missing or won't parse. */
function instant(t) {
  const n = typeof t === "string" ? Date.parse(t) : NaN;
  return Number.isNaN(n) ? -Infinity : n;
}

function parses(t) {
  return typeof t === "string" && !Number.isNaN(Date.parse(t));
}

/* ── Comparing records ───────────────────────────────────────────────── */

/** JSON with every object's keys sorted: equal records give equal text. (The sync's digests read it too, desk-sync.mjs.) */
export function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .filter((k) => value[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

const sameRecord = (a, b) => canonical(a) === canonical(b);

const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/* ── Checking what arrives (rule 9) ──────────────────────────────────── */

const holds = (t) => t.record != null && typeof t.record === "object";

/** Why an arriving record can't be merged, as a plain sentence; null if it can. */
function problemWith(r) {
  if (!r || typeof r !== "object" || Array.isArray(r)) return "It is not a record.";
  if (typeof r.id !== "string" || !r.id) return "It has no id.";
  if (typeof r.kind !== "string" || !r.kind) return "It has no kind.";
  if (!parses(r.modified)) return "Its modified time is missing or is not a time.";
  if (r.kind === "trash") {
    if (typeof r.deletedId !== "string" || !r.deletedId) return "It is a trash record that doesn’t say which record it deleted.";
    if (r.deletedId === r.id) return "It is a trash record that names itself as the record it deleted.";
    if (!parses(r.deletedAt)) return "It is a trash record whose deletion time is missing or is not a time.";
    if (holds(r) && r.record.id !== r.deletedId) return "It is a trash record holding a record with another id than the one it deleted.";
  }
  return null;
}

/** How far past `now` a time may be and still count as `now` (DI-8); the rule lives in desk-records.mjs, beside `laterThan`. */
export { CLOCK_TOLERANCE_MS };

/** The record with its times no later than the cap, give or take the tolerance (the same object if they are). */
function clamped(r, cap, capMs, tolerance) {
  const late = (t) => instant(t) > capMs + tolerance;
  let out = r;
  if (late(out.modified)) out = { ...out, modified: cap };
  if (out.kind === "bookmark" || out.kind === "collection" || out.kind === "sheet") {
    // Its group stamps too, or a place or an edit from the future would win every later argument.
    if (out.kind === "bookmark" && late(out.placedAt)) out = { ...out, placedAt: cap };
    if (late(out.editedAt)) out = { ...out, editedAt: cap };
    if (out.kind === "collection" && late(out.namedAt)) out = { ...out, namedAt: cap };
    if (out.kind === "sheet") {
      // A sheet's other clocks, and the time on each of its parts (vectors version 14).
      if (late(out.arrangedAt)) out = { ...out, arrangedAt: cap };
      if (late(out.commercialAt)) out = { ...out, commercialAt: cap };
      if (Array.isArray(out.modules) && out.modules.some((m) => late(m?.editedAt))) {
        out = { ...out, modules: out.modules.map((m) => (late(m?.editedAt) ? { ...m, editedAt: cap } : m)) };
      }
    }
  }
  if (out.kind === "trash") {
    if (late(out.deletedAt)) out = { ...out, deletedAt: cap };
    // The copy a trash record holds too, or a held copy from the future would
    // outrank every later one, and an undo would bring back its words (BA12).
    if (holds(out) && late(out.record.modified)) out = { ...out, record: { ...out.record, modified: cap } };
  }
  return out;
}

/* ── Rule a ──────────────────────────────────────────────────────────── */

/**
 * Two copies of one trash id: merged field-wise, as rule 6 does across ids
 * (DI-3). Picking one whole copy let two notebooks keep different held words
 * for ever when their `modified` agreed. The later deletion, the later
 * `modified` and the held record with the later `modified` all survive.
 */
const bothTrash = (x, y) => x.kind === "trash" && y.kind === "trash";

/** A bookmark carrying both group stamps (rule a's exception). */
const stampedBookmark = (r) => r.kind === "bookmark" && parses(r.placedAt) && parses(r.editedAt);
/** When rule b counts a live record as edited: a stamped bookmark's `editedAt`, since its moves aren't edits (PC8B-2). */
const editTime = (r) => (stampedBookmark(r) ? r.editedAt : r.modified);

/**
 * Two stamped copies of one bookmark, merged by group: the place from the
 * later `placedAt`, the rest from the later `editedAt`, `modified` and
 * `client` from the later `modified`. `onTie(x, y)` is the copy a tie goes
 * to, the same rule the whole-record pick uses, so the groups and the
 * record settle ties alike. Per-field maxima with one tie rule, so three
 * copies merge to the same bookmark in any order.
 */
function mergeBookmark(x, y, onTie) {
  const later = (field) => {
    const dx = instant(x[field]);
    const dy = instant(y[field]);
    return dx > dy ? x : dy > dx ? y : onTie(x, y);
  };
  return fromGroups(later("placedAt"), later("editedAt"), later("modified"));
}

/**
 * Stamped copies of one bookmark held by trash records, merged by group
 * (Audit 8 DI8-3; vectors version 6). A tie in a group's stamp goes to the
 * copy whose fields in that group sort first as JSON, which a copy merged
 * earlier carries unchanged, so the trash settles the same whichever order
 * its copies meet in, pairwise or all at once.
 */
const GROUP_OF = {
  placedAt: (r) => [r.placedAt, ...BOOKMARK_PLACE_FIELDS.map((f) => r[f])],
  editedAt: (r) => {
    const rest = { ...r };
    for (const f of [...BOOKMARK_PLACE_FIELDS, "placedAt", "modified", "client"]) delete rest[f];
    return rest;
  },
  modified: (r) => [r.modified, r.client],
};
function mergeBookmarks(copies) {
  const latest = (field) =>
    copies.reduce((a, b) => {
      const da = instant(a[field]);
      const db = instant(b[field]);
      if (da !== db) return da > db ? a : b;
      return canonical(GROUP_OF[field](a)) <= canonical(GROUP_OF[field](b)) ? a : b;
    });
  return fromGroups(latest("placedAt"), latest("editedAt"), latest("modified"));
}

/** The bookmark with its place from `place`, the rest from `edit`, and `modified` and `client` from `whole`. */
function fromGroups(place, edit, whole) {
  if (place === edit && edit === whole) return place;
  const out = { ...edit };
  for (const f of BOOKMARK_PLACE_FIELDS) {
    if (f in place) out[f] = place[f];
    else delete out[f];
  }
  out.placedAt = place.placedAt;
  out.modified = whole.modified;
  if ("client" in whole) out.client = whole.client;
  else delete out.client;
  return out;
}

/* ── Collections: member by member (collectionFormat 2; vectors version 10) ─ */

/**
 * A collection this code can merge member by member: one in a collection
 * format it knows, with a list of members. Any other merges whole by rule a,
 * since a newer format may merge by rules this code doesn't know.
 */
const mergeableCollection = (r) => r?.kind === "collection" && canEdit(r) && Array.isArray(r.members);

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const anId = (v) => typeof v === "string" && v.length > 0;
const idList = (list) => (Array.isArray(list) ? list.filter(anId) : []);
const utf8 = (text) => new TextEncoder().encode(text).length;

/**
 * What makes two members the same thing, so a copy's new member that repeats
 * one kept is left out: an item's record, a passage's verses (an absent
 * `endVerse` being the first verse), a rule's `match`. Headings, texts
 * (E308) and types this code doesn't know repeat nothing.
 */
function sameAs(m) {
  if (m.type === "item" && anId(m.recordId)) return `item ${m.recordId}`;
  if (m.type === "passage") return `passage ${canonical([m.bookKey, m.chapter, m.verse, m.endVerse ?? m.verse])}`;
  if (m.type === "rule" && isObject(m.match)) return `rule ${canonical(m.match)}`;
  return null;
}

/** A rule's `except` and `exceptAt` with `more`'s joined in, the rule's own place winning where both keep one. */
function joinExcept(rule, more) {
  if (!Array.isArray(rule.except) || !Array.isArray(more?.except)) return rule;
  const except = [...rule.except];
  for (const id of more.except) if (!except.includes(id)) except.push(id);
  const at = { ...(isObject(more.exceptAt) ? more.exceptAt : {}), ...(isObject(rule.exceptAt) ? rule.exceptAt : {}) };
  return withExcept(rule, except, at);
}

/** A rule with `except` and its places as given, `exceptAt` keeping only the ids in `except` and left out when empty. */
function withExcept(rule, except, at) {
  const { exceptAt: _old, ...rest } = rule;
  const kept = Object.fromEntries(Object.entries(at).filter(([id]) => except.includes(id)));
  const out = { ...rest, except };
  if (Object.keys(kept).length || (isObject(rule.exceptAt) && Object.keys(rule.exceptAt).length === 0)) out.exceptAt = kept;
  return canonical(out) === canonical(rule) ? rule : out;
}

/**
 * Two copies' `removed` lists joined, each id once, the last `limit` kept:
 * the first list, with each id only the second lists placed after the id it
 * followed there, before the first id both list when none came before it, and
 * at the end when the lists share none. Placed so, an id the cap dropped stays
 * dropped when the joined list meets a copy that still lists it (it goes back
 * among the oldest and is cut again), so merging again writes nothing. A
 * collection's and a sheet's lists are joined so (E319, E321).
 */
function joinRemoved(first, second, limit) {
  const out = [];
  const held = new Set();
  for (const id of idList(first)) {
    if (held.has(id)) continue;
    held.add(id);
    out.push(id);
  }
  let after = null;
  let waiting = [];
  for (const id of idList(second)) {
    if (held.has(id)) {
      if (waiting.length && !waiting.includes(id)) {
        out.splice(out.indexOf(id), 0, ...waiting);
        waiting = [];
      }
      if (!waiting.length) after = id;
      continue;
    }
    held.add(id);
    if (after == null) waiting.push(id);
    else {
      out.splice(out.indexOf(after) + 1, 0, id);
      after = id;
    }
  }
  out.push(...waiting);
  return out.length > limit ? out.slice(out.length - limit) : out;
}

/**
 * Two copies of one collection merged member by member (STUDY-DESK-FORMAT.md,
 * kind 12, "When two copies meet"; BVJ, 2026-12-04):
 *   - the members are every member of both, less any id either copy lists in
 *     `removed`, in the order of the copy whose `editedAt` is later (the
 *     base; an absent `editedAt` is the copy's `modified`), the other
 *     copy's new members after them, in the order it holds them;
 *   - a new member repeating one kept (`sameAs`) is left out, and so is
 *     every new member from the first that would take the collection past
 *     1,000 members or 512 KB;
 *   - each rule both hold keeps both copies' `except` and `exceptAt`, and a
 *     record an item names is taken off every rule's `except` (bringing a
 *     record back makes an item for it, with a new id);
 *   - `removed` is both lists joined by `joinRemoved`, the last REMOVED_LIMIT
 *     kept;
 *   - everything else comes from the base, but the name, from the copy
 *     whose `namedAt` is later (an absent one is the copy's `editedAt`),
 *     with that `namedAt` (written when either copy carries one);
 *     `modified` and `client`, from the copy whose `modified` is later; and
 *     `collectionFormat`, the higher of the two.
 * A tie in any of the three times goes to `onTie(x, y)`, as rule a settles a tie.
 */
function mergeCollection(x, y, onTie) {
  const later = (tx, ty) => {
    const dx = instant(tx);
    const dy = instant(ty);
    return dx > dy ? x : dy > dx ? y : onTie(x, y);
  };
  const base = later(editedTime(x), editedTime(y));
  const other = base === x ? y : x;
  const whole = later(x.modified, y.modified);

  const gone = new Set([...idList(base.removed), ...idList(other.removed)]);
  const theirs = new Map(other.members.filter((m) => isObject(m) && anId(m.id)).map((m) => [m.id, m]));
  const members = [];
  const ids = new Set();
  const seen = new Set();
  for (const m of base.members) {
    if (isObject(m) && gone.has(m.id)) continue;
    const kept = isObject(m) && m.type === "rule" && theirs.get(m.id)?.type === "rule" ? joinExcept(m, theirs.get(m.id)) : m;
    members.push(kept);
    if (isObject(m) && anId(m.id)) ids.add(m.id);
    const key = isObject(m) ? sameAs(m) : null;
    if (key) seen.add(key);
  }

  const out = { ...base, members, modified: whole.modified };
  if ("client" in whole) out.client = whole.client;
  else delete out.client;
  const formats = [x.collectionFormat, y.collectionFormat].filter(Number.isInteger);
  if (formats.length) out.collectionFormat = Math.max(...formats);
  if (anId(base.editedAt) || anId(other.editedAt)) out.editedAt = editedTime(base);
  // The name keeps its own clock: a rename on one copy and an arrangement on the other both hold.
  const namer = later(namedTime(x), namedTime(y));
  if ("name" in namer) out.name = namer.name;
  if (anId(x.namedAt) || anId(y.namedAt)) out.namedAt = namedTime(namer);
  if (Array.isArray(base.removed) || Array.isArray(other.removed)) out.removed = joinRemoved(base.removed, other.removed, REMOVED_LIMIT);

  // Joining the two lists can take a copy near 512 KB past it: then the oldest
  // ids go, as the cap drops them, since a collection past the limit can't be saved.
  let bytes = utf8(JSON.stringify(out));
  if (bytes > COLLECTION_LIMITS.bytes && Array.isArray(out.removed)) {
    let cut = 0;
    for (let over = bytes - COLLECTION_LIMITS.bytes; over > 0 && cut < out.removed.length; cut++) {
      over -= utf8(JSON.stringify(out.removed[cut])) + 1;
    }
    out.removed = out.removed.slice(cut);
    bytes = utf8(JSON.stringify(out));
  }

  // The other copy's new members, at the end, while they fit the limits.
  for (const m of other.members) {
    if (!isObject(m) || !anId(m.id) || ids.has(m.id) || gone.has(m.id)) continue;
    const key = sameAs(m);
    if (key && seen.has(key)) continue;
    const more = utf8(JSON.stringify(m)) + (members.length ? 1 : 0);
    if (members.length + 1 > COLLECTION_LIMITS.members || bytes + more > COLLECTION_LIMITS.bytes) break;
    members.push(m);
    ids.add(m.id);
    if (key) seen.add(key);
    bytes += more;
  }

  // A record an item holds is in the collection, whatever a rule's `except` says.
  const held = new Set(members.filter((m) => isObject(m) && m.type === "item" && anId(m.recordId)).map((m) => m.recordId));
  out.members = members.map((m) => {
    if (!isObject(m) || m.type !== "rule" || !Array.isArray(m.except) || !m.except.some((id) => held.has(id))) return m;
    return withExcept(m, m.except.filter((id) => !held.has(id)), isObject(m.exceptAt) ? m.exceptAt : {});
  });
  return out;
}

/** Several copies of one collection merged member by member in an order of their own, so the result can't depend on arrival. */
function mergeCollections(copies) {
  return [...copies].sort((a, b) => (canonical(a) <= canonical(b) ? -1 : 1)).reduce((a, b) => mergeCollection(a, b, smallerJson));
}

/* ── Sheets: part by part (sheetFormat 2; vectors version 14) ────────── */

/**
 * A sheet this code merges part by part: one it can edit, with a list of
 * parts. One written before the stamps (sheetFormat 1) merges part by part
 * too, each missing time read as its `modified` (the format's "Clocks"), so
 * where both copies hold the same parts it merges as rule a would; a part only
 * the older copy holds is kept, where rule a dropped it. A sheet in a format
 * this code doesn't know merges whole by rule a, since it may merge by rules
 * this code doesn't know.
 */
const mergeableSheet = (r) => r?.kind === "sheet" && canEdit(r) && Array.isArray(r.modules);

/** Whether a copy of a sheet carries any of sheetFormat 2's stamps. */
const stampedSheet = (s) =>
  (Number.isInteger(s.sheetFormat) && s.sheetFormat >= 2) ||
  ["arrangedAt", "editedAt", "commercialAt", "removed"].some((f) => s[f] != null) ||
  s.modules.some((m) => isObject(m) && m.editedAt != null);

/**
 * Two copies of one sheet merged part by part (STUDY-DESK-FORMAT.md, "Sheets
 * (kind 9)," "When two copies meet"; E319, BVJ 2026-12-10):
 *   1. the copy whose `arrangedAt` is later (the lead) gives the order: its
 *      parts, less any id either copy lists in `removed`;
 *   2. each part both copies hold comes whole from the copy whose part
 *      `editedAt` is later (an absent one is its sheet's `modified`), with
 *      that time;
 *   3. a part only the other copy holds goes right after the part it followed
 *      there (the nearest part before it there that the merge holds), or
 *      first when there is none, so a run of new parts keeps its order;
 *   4. a second key terms box is left out, the lead's kept;
 *   5. the other copy's new parts stop at the first that would take the
 *      sheet past 300 parts or 512 KB; where the parts both hold would pass
 *      512 KB already, the sheet merges whole by rule a (`whole`);
 *   6. `removed` is both lists, each id once, the last 300 kept: the lead's,
 *      with the other's own ids placed as its new parts are (joinRemoved);
 *   7. the sheet's own fields come from the copy whose sheet `editedAt` is
 *      later, the commercial box from the copy whose `commercialAt` is later
 *      (a clock of its own: BVJ, 2026-12-10), `modified` and `client` from
 *      the copy whose `modified` is later, and `sheetFormat` is the higher of
 *      the two.
 * A tie in any time goes to `onTie(x, y)`, as rule a settles a tie. The
 * stamps are written, every one with the time it was read as, when either
 * copy carries one (stampedSheet): two copies written before them merge
 * into one without them, as rule a would leave it.
 */
function mergeSheet(x, y, onTie) {
  const later = (tx, ty) => {
    const dx = instant(tx);
    const dy = instant(ty);
    return dx > dy ? x : dy > dx ? y : onTie(x, y);
  };
  const lead = later(arrangedTime(x), arrangedTime(y));
  const other = lead === x ? y : x;
  const owner = later(sheetEditedTime(x), sheetEditedTime(y));
  const ticker = later(commercialTime(x), commercialTime(y));
  const whole = later(x.modified, y.modified);
  const stamped = stampedSheet(x) || stampedSheet(y);

  const gone = new Set([...idList(lead.removed), ...idList(other.removed)]);
  const partsOf = (s) => new Map(s.modules.filter((m) => isObject(m) && anId(m.id)).map((m) => [m.id, m]));
  const inX = partsOf(x);
  const inY = partsOf(y);
  /** The part with its time written: the later of the two copies' where both hold it. */
  const chosen = (id) => {
    const a = inX.get(id);
    const b = inY.get(id);
    const from = !a ? y : !b ? x : later(partTime(a, x), partTime(b, y));
    const part = from === x ? a : b;
    if (!stamped) return part;
    const time = partTime(part, from);
    return part.editedAt === time ? part : { ...part, editedAt: time };
  };

  const modules = [];
  const ids = new Set();
  let keyTerms = false;
  for (const m of lead.modules) {
    if (!isObject(m) || !anId(m.id)) {
      modules.push(m);
      continue;
    }
    if (gone.has(m.id) || ids.has(m.id)) continue;
    const part = chosen(m.id);
    modules.push(part);
    ids.add(m.id);
    if (part.type === "keyTerms") keyTerms = true;
  }

  const out = { ...owner, modules, modified: whole.modified };
  if ("client" in whole) out.client = whole.client;
  else delete out.client;
  if ("commercial" in ticker) out.commercial = ticker.commercial;
  else delete out.commercial;
  out.sheetFormat = Math.max(x.sheetFormat ?? 1, y.sheetFormat ?? 1);
  if (stamped) {
    out.arrangedAt = arrangedTime(lead);
    out.editedAt = sheetEditedTime(owner);
    out.commercialAt = commercialTime(ticker);
  }
  if (Array.isArray(lead.removed) || Array.isArray(other.removed)) out.removed = joinRemoved(lead.removed, other.removed, SHEET_REMOVED_LIMIT);
  else delete out.removed;

  // Joining the two lists can take a sheet near 512 KB past it: then the
  // oldest ids go, as the cap drops them. Past it with the parts both hold,
  // at their later versions, it merges whole: a sheet past the limit can't be saved.
  let bytes = utf8(JSON.stringify(out));
  if (bytes > SHEET_LIMITS.bytes && Array.isArray(out.removed)) {
    let cut = 0;
    for (let over = bytes - SHEET_LIMITS.bytes; over > 0 && cut < out.removed.length; cut++) {
      over -= utf8(JSON.stringify(out.removed[cut])) + 1;
    }
    out.removed = out.removed.slice(cut);
    bytes = utf8(JSON.stringify(out));
  }
  if (bytes > SHEET_LIMITS.bytes) return whole;

  // The other copy's new parts, each after the part it followed there, while they fit.
  let before = null;
  for (const m of other.modules) {
    if (!isObject(m) || !anId(m.id)) continue;
    if (ids.has(m.id)) {
      before = m.id;
      continue;
    }
    if (gone.has(m.id)) continue;
    if (m.type === "keyTerms" && keyTerms) continue;
    const part = chosen(m.id);
    const more = utf8(JSON.stringify(part)) + (modules.length ? 1 : 0);
    if (modules.length + 1 > SHEET_LIMITS.modules || bytes + more > SHEET_LIMITS.bytes) break;
    const at = before == null ? 0 : modules.findIndex((p) => isObject(p) && p.id === before) + 1;
    modules.splice(at, 0, part);
    ids.add(m.id);
    if (part.type === "keyTerms") keyTerms = true;
    bytes += more;
    before = m.id;
  }
  return out;
}

/** Several copies of one sheet merged part by part in an order of their own, so the result can't depend on arrival. */
function mergeSheets(copies) {
  return [...copies].sort((a, b) => (canonical(a) <= canonical(b) ? -1 : 1)).reduce((a, b) => mergeSheet(a, b, smallerJson));
}

/** Of two copies, the one whose canonical JSON sorts first: the merge's order-free tie rule. */
const smallerJson = (p, q) => (canonical(p) <= canonical(q) ? p : q);

/** Two copies of one id from the same input: later wins, a tie the smaller JSON. */
function pickWithin(x, y) {
  if (bothTrash(x, y)) return collapseTrash([x, y].sort((a, b) => (canonical(a) <= canonical(b) ? -1 : 1)));
  const smaller = smallerJson;
  if (stampedBookmark(x) && stampedBookmark(y)) return mergeBookmark(x, y, smaller);
  if (mergeableCollection(x) && mergeableCollection(y)) return mergeCollection(x, y, smaller);
  if (mergeableSheet(x) && mergeableSheet(y)) return mergeSheet(x, y, smaller);
  const dx = instant(x.modified);
  const dy = instant(y.modified);
  if (dx !== dy) return dx > dy ? x : y;
  return smaller(x, y);
}

/** A local and an arriving copy of one id: later wins; a tie, `tiebreak`, else local. */
function pickAcross(local, incoming, tiebreak) {
  // Two copies of one trash record merge field by field (collapseTrash), and every tie in it falls
  // to the copy listed first. With a tiebreak that favors the arriving copy (a sync service's row),
  // that is the arriving one, so two devices holding different copies of one trash record end
  // with the same one (step 4g; with no tiebreak, the local copy as before).
  if (bothTrash(local, incoming)) {
    return collapseTrash(tiebreak && tiebreak(local, incoming) < 0 ? [incoming, local] : [local, incoming]);
  }
  const onTie = (l, i) => ((tiebreak ? tiebreak(l, i) : 0) < 0 ? i : l);
  if (stampedBookmark(local) && stampedBookmark(incoming)) return mergeBookmark(local, incoming, onTie);
  if (mergeableCollection(local) && mergeableCollection(incoming)) return mergeCollection(local, incoming, onTie);
  if (mergeableSheet(local) && mergeableSheet(incoming)) return mergeSheet(local, incoming, onTie);
  const dl = instant(local.modified);
  const di = instant(incoming.modified);
  if (dl > di) return local;
  if (di > dl) return incoming;
  return onTie(local, incoming);
}

function dedupe(records, pick) {
  const out = new Map();
  for (const r of records) {
    const seen = out.get(r.id);
    out.set(r.id, seen ? pick(seen, r) : r);
  }
  return out;
}

/* ── Rule 6 ──────────────────────────────────────────────────────────── */

/** Several trash records for one deletion, as the one that survives. */
function collapseTrash(group) {
  if (group.length === 1) return group[0];
  // The later deletion; a tie, the lower id. A total order, so it can't depend on arrival.
  const survivor = [...group].sort((a, b) => instant(b.deletedAt) - instant(a.deletedAt) || byId(a, b))[0];
  // The newest content among those that still hold any; a tie, the survivor's own, then the lower id.
  const donor = group
    .filter(holds)
    .sort(
      (a, b) =>
        instant(b.record.modified) - instant(a.record.modified) ||
        (a === survivor ? -1 : b === survivor ? 1 : 0) ||
        byId(a, b),
    )[0];
  const modified = group.reduce((m, t) => (instant(t.modified) > instant(m) ? t.modified : m), survivor.modified);
  const out = { ...survivor, modified };
  if (donor && donor !== survivor) {
    out.record = donor.record;
    if (donor.deletedKind != null) out.deletedKind = donor.deletedKind;
  }
  // Held copies of a stamped bookmark merge by group, as live ones do (Audit 8
  // DI8-3; vectors version 6): a rename on one device and a move on another
  // both survive in the trash, whichever copy the order above favored.
  const held = group.filter(holds).map((t) => t.record);
  if (held.length > 1 && held.every(stampedBookmark)) {
    const record = mergeBookmarks(held);
    if (record !== out.record) out.record = record;
  }
  // And held copies of a collection merge member by member (vectors version 10).
  if (held.length > 1 && held.every(mergeableCollection)) {
    const record = mergeCollections(held);
    if (canonical(record) !== canonical(out.record)) out.record = record;
  }
  // And held copies of a sheet part by part (vectors version 14).
  if (held.length > 1 && held.every(mergeableSheet)) {
    const record = mergeSheets(held);
    if (canonical(record) !== canonical(out.record)) out.record = record;
  }
  return out;
}

/* ── The merge ───────────────────────────────────────────────────────── */

function checkNow(now) {
  const at = now ?? new Date().toISOString();
  if (!parses(at)) throw new Error(`desk-merge: "${now}" is not a time`);
  return at;
}

/** The latest time an arriving record may carry: `now`, or `exported` if earlier. */
function capOf(at, exported) {
  const nowMs = Date.parse(at);
  if (!parses(exported) || Date.parse(exported) >= nowMs) return [at, nowMs];
  // Written in the format's own form (UTC, `Z`): a file's `exported` may carry an offset (DI-12).
  return [new Date(Date.parse(exported)).toISOString(), Date.parse(exported)];
}

const kindName = (kind) => (kind === "trash" ? "trash record" : kind);
const aKind = (kind) => `${/^[aeiou]/i.test(kindName(kind)) ? "an" : "a"} ${kindName(kind)}`;

/** Everything both public functions need: the merged records, what was skipped and what ran ahead. */
function combine(local, incoming, { now, exported, tiebreak } = {}) {
  const at = checkNow(now);
  const [cap, capMs] = capOf(at, exported);
  // A file's own time is exact: nothing in it can be newer (BA4). Only `now`,
  // another device's clock, is judged with room for skew (DI-8).
  const tolerance = cap === at ? CLOCK_TOLERANCE_MS : 0;

  const skipped = [];
  const arriving = [];
  const rawOf = new Map();
  const ahead = new Set();
  for (const raw of incoming ?? []) {
    const why = problemWith(raw);
    if (why) {
      skipped.push({ record: raw, reason: why });
      continue;
    }
    const migrated = migrateRecord(raw);
    const r = clamped(migrated, cap, capMs, tolerance);
    if (r !== migrated) ahead.add(r);
    rawOf.set(r, raw);
    arriving.push(r);
  }

  // This side is read the way it is shown (migrateRecord, rule 5), so a
  // bookmark that stayed put, still stored in its old shape here, meets the
  // saved passage another device read it as (E324) as one record of one kind.
  // mergeRecords doesn't count that reading as a change to write.
  const mine = dedupe(
    (local ?? []).filter((r) => typeof r?.id === "string" && r.id).map(migrateRecord),
    pickWithin,
  );

  // Rule 9: one id is one record. Copies of one id in different kinds, within
  // the input or against this side, are left out, whatever their order.
  const kindsIn = new Map();
  for (const r of arriving) {
    if (!kindsIn.has(r.id)) kindsIn.set(r.id, new Set());
    kindsIn.get(r.id).add(r.kind);
  }
  const fitting = arriving.filter((r) => {
    const here = mine.get(r.id);
    let why = null;
    if (kindsIn.get(r.id).size > 1) why = "Another record in the same file has its id but is of another kind.";
    else if (here && here.kind !== r.kind) why = `It is ${aKind(r.kind)} with the id of ${aKind(here.kind)} here.`;
    if (why) skipped.push({ record: rawOf.get(r), reason: why });
    return !why;
  });
  const theirs = dedupe(fitting, pickWithin);

  // The clamp: a record that ran ahead never beats anything this side holds.
  const deletedHere = new Set();
  for (const r of mine.values()) if (r.kind === "trash" && typeof r.deletedId === "string") deletedHere.add(r.deletedId);
  const ranAhead = [];
  for (const [id, r] of theirs) {
    if (!ahead.has(r)) continue;
    const touches =
      mine.has(id) || (r.kind === "trash" ? mine.has(r.deletedId) || deletedHere.has(r.deletedId) : deletedHere.has(id));
    ranAhead.push({ record: rawOf.get(r), written: !touches });
    if (touches) theirs.delete(id);
  }

  const merged = new Map(mine);
  for (const [id, r] of theirs) {
    merged.set(id, mine.has(id) ? pickAcross(mine.get(id), r, tiebreak) : r);
  }

  // Rule 6: one trash record per deleted id.
  const trashFor = new Map();
  for (const r of merged.values()) {
    if (r.kind === "trash" && typeof r.deletedId === "string" && r.deletedId) {
      if (!trashFor.has(r.deletedId)) trashFor.set(r.deletedId, []);
      trashFor.get(r.deletedId).push(r);
    }
  }
  for (const [deletedId, group] of trashFor) {
    for (const t of group) merged.delete(t.id);
    const survivor = collapseTrash(group);
    merged.set(survivor.id, survivor);

    // Rules b and c: the later action wins, and equal times mean the deletion stands.
    const live = merged.get(deletedId);
    if (live && live.kind !== "trash") {
      if (instant(editTime(live)) > instant(survivor.deletedAt)) merged.delete(survivor.id);
      else {
        merged.delete(deletedId);
        if (holds(survivor) && stampedBookmark(live) && stampedBookmark(survivor.record)) {
          // The deletion keeps the live copy's newer groups too (DI8-3).
          const record = mergeBookmarks([survivor.record, live]);
          if (record !== survivor.record) merged.set(survivor.id, { ...survivor, record, deletedKind: live.kind });
        } else if (holds(survivor) && mergeableCollection(live) && mergeableCollection(survivor.record)) {
          // A collection held by the deletion keeps the live copy's members too (vectors version 10).
          const record = mergeCollections([survivor.record, live]);
          if (canonical(record) !== canonical(survivor.record)) merged.set(survivor.id, { ...survivor, record, deletedKind: live.kind });
        } else if (holds(survivor) && mergeableSheet(live) && mergeableSheet(survivor.record)) {
          // A sheet held by the deletion keeps the live copy's parts too (vectors version 14).
          const record = mergeSheets([survivor.record, live]);
          if (canonical(record) !== canonical(survivor.record)) merged.set(survivor.id, { ...survivor, record, deletedKind: live.kind });
        } else if (!holds(survivor) || instant(live.modified) > instant(survivor.record.modified)) {
          merged.set(survivor.id, { ...survivor, record: live, deletedKind: live.kind });
        }
      }
    }
  }

  // Rule c: what has waited its 30 days keeps only its tombstone.
  for (const [id, r] of merged) {
    if (r.kind === "trash") merged.set(id, emptyTrashRecord(r, at));
  }

  return { records: [...merged.values()].sort(byId), skipped, ahead: ranAhead };
}

/**
 * Merge two copies of the notebook into one.
 *
 * @param {object[]} a the local records
 * @param {object[]} b the arriving records (the side that is clamped and checked)
 * @param {{ now?: string, exported?: string, tiebreak?: (local: object, incoming: object) => number }} [opts]
 *   `exported` is when the arriving copy was made (an export file's own time),
 *   which caps its records' times when it is earlier than `now`; a sync leaves
 *   it out. `tiebreak` decides an exact tie in `modified`, as a comparator on
 *   which copy is newer: positive when the local copy is, negative when the
 *   incoming one is, 0 (or absent) to leave the local copy.
 * @returns {object[]} the merged records, sorted by id
 */
export function mergeSets(a, b, opts) {
  return combine(a, b, opts).records;
}

/**
 * The write plan that turns the local records into the merged set, in the
 * shape desk-store-core's planWrite takes.
 *
 * @param {object[]} local what the store holds now
 * @param {object[]} incoming an export file's records, or a sync's
 * @param {{ now?: string, exported?: string, tiebreak?: (local: object, incoming: object) => number }} [opts]
 * @returns {{ put: object[], remove: string[], skipped: { record: unknown, reason: string }[],
 *   ahead: { record: unknown, written: boolean }[] }}
 *   `put` holds only records that are new or changed; `remove` the local ids
 *   that went (a deleted record, or a trash record that collapsed or was
 *   cleared by an edit); `skipped` the arriving records that couldn't be
 *   merged; `ahead` the arriving records whose times ran past the cap, each
 *   `written` (at the cap) or not (what this side holds stayed).
 */
export function mergeRecords(local, incoming, opts) {
  const { records, skipped, ahead } = combine(local, incoming, opts);
  const before = new Map();
  for (const r of local ?? []) if (typeof r?.id === "string" && r.id) before.set(r.id, r);
  // A record the merge only read in today's shape is not written for that (rule 5).
  const unchanged = (was, r) => sameRecord(was, r) || sameRecord(migrateRecord(was), r);
  const put = records.filter((r) => !before.has(r.id) || !unchanged(before.get(r.id), r));
  const kept = new Set(records.map((r) => r.id));
  const remove = [...before.keys()].filter((id) => !kept.has(id)).sort();
  return { put, remove, skipped, ahead };
}
