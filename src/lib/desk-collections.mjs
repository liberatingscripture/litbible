// src/lib/desk-collections.mjs
//
// Collections (STUDY-DESK.md, D13; STUDY-DESK-FORMAT.md, "Collections (kind
// 12)"): making one, the changes it takes, and what it shows, with no UI of
// its own. A collection is one record, so every change returns the whole
// collection, changed through editRecord (the one place `modified` moves,
// principle 4), and is written by planCollectionChange over the notebook as it
// is read in the write's own transaction, as every change to a sheet is
// (BA129). Pure: no DOM, no storage, and no clock or randomness unless the
// caller leaves `now` or an id out. The record's checks are
// desk-collection-format.mjs.
//
// The rules it keeps, and why (BVJ, 2026-11-18, D13 and its order of work):
//   - A change that changes nothing returns the collection it was given, the
//     very same object, so nothing is written and `modified` doesn't move.
//   - Every write drops the `item` members whose record is gone for good: held
//     only as a tombstone (a trash record whose 30 days are over, `record`
//     gone). A record in the trash, or not yet synced here, keeps its member,
//     so a restore or a sync brings it back into its collections.
//   - A member of a type this code doesn't know, and a rule matching what
//     this code doesn't know, is kept where it is (principle 6): it can be
//     moved past and removed, never edited, and shows nothing.
//   - A passage is whole verses: no `quote` is ever written on one, and two
//     passages on the same verses are never added.
//   - Four orders (`collectionOrder`): Bible order (sheets first under
//     "Sheets," then everything on a verse in Bible order, a passage before
//     an item on the same verse, then anything with no verse), by type
//     (Sheets, Passages, Notes, Highlights, Bookmarks, Saved passages, Saved footnotes, each
//     in Bible order), My order (`members` as they stand, with headings and
//     texts), and Newest (by when each thing was added, newest first; E320,
//     BDR's ask of 2026-12-10). A new collection starts in My order (E320).
//     Moving anything, or adding a heading or a text, switches to My order
//     (D13, decision 6). Sheets keep the reader's order in the first two,
//     since a sheet has no verse.
//   - Headings and texts show in My order only, but a text kept with a
//     passage or an item (its `with`; E320, BVJ, 2026-12-10) shows under it
//     in every order, and moves with it in My order (`keepTogether`,
//     desk-collection-format.mjs). Elsewhere the rows say how many headings
//     and texts My order holds (`hidden`, `hiddenWords`).
//   - A row moves in any of the orders (E212; BVJ, 2026-11-20), and the
//     move switches to My order. Until the reader has arranged My order
//     (`arranged`, set by the first move or heading; a heading made before
//     the field counts), My order starts from the order on screen, with the
//     move made. Once arranged, the move is made in My order instead: the row
//     goes just above the row it was moved above, or just below the row it
//     was moved below, and the rest of My order stays. Members are kept in
//     the order they were added, which looks just like an arrangement, so
//     the flag is what tells the two apart.
//   - A rule's records: every live saved passage carrying any id of its label
//     (joined as kind 8 joins them, `labelGroups`), or since Q415 (BVJ,
//     2026-12-01) every live highlight of its color or note with its marker,
//     less `except`. In Bible order they fall among the rest, by type under
//     their kind, and in My order after every member, in Bible order, until
//     the reader moves one, which makes it an `item` member at that spot. A
//     record reached by an item and a rule shows once, at the item's place,
//     still tagged with the rule.
//   - "Leave it out" keeps the place of the item it takes out in the rule's
//     `exceptAt`, and "Bring it back" returns the item there and forgets the
//     place (E201; BVJ, 2026-11-20, "yes" to keeping it across reloads). A
//     place is advice: a neighbor that has gone is passed over. A record with
//     no place comes back as an item at the end (collectionFormat 2), so
//     another copy still leaving it out can't leave it out again.
//   - Two copies merge member by member (collectionFormat 2; BVJ,
//     2026-12-04; desk-merge.mjs). Every change goes through editRecord,
//     which puts the ids of the members it took out on `removed` and moves
//     `editedAt` when it changed the collection itself
//     (desk-collection-format.mjs, collectionStamps). An id on `removed` is
//     never written as a member again.
//   - A move in My order lands where the reader put it, exactly. A rule's
//     record moved, or passed over by a row moved below it, becomes an item
//     where it stands, since only members keep a place; the rest of the rule's
//     records stay at the end.
//   - Names needn't differ, so restoring one from the trash never refuses.
//   - A highlight that changes id (absorbed by a merge, covered by another
//     colour, split in two) takes its collections with it in the same write
//     (`carryHighlights`, called by planHighlight), so one undo reverts both.
//     A new colour over part of a collected highlight joins it there (E182).

import { BOOK_ORDER } from "../data/books.js";
import {
  COLLECTION_FORMAT,
  COLLECTION_LIMITS,
  COLLECTION_ORDERS,
  RULE_MATCHES,
  TEXT_TOO_LONG,
  TOO_MANY,
  addRemoved,
  canKeepTexts,
  collectionOrder,
  collectionTextHtml,
  collectionTooBig,
  isUtcTime,
  memberIds,
} from "./desk-collection-format.mjs";
import { COLORS, MARKERS, canEdit, createRecord, currentMarker, editRecord, newId, validateRecord } from "./desk-records.mjs";
import { labelGroups, labelIds, readsAsNothing } from "./desk-labels.mjs";
import { markerName } from "./desk-notes.mjs";
import { planSave, recordReference, savedOn } from "./desk-store-core.mjs";
import { nestRows } from "./desk-collection-nest.mjs";

export { collectionOrder, collectionTooBig };

/** The kinds of record an `item` member may name, and that a collection shows. */
export const ITEM_KINDS = Object.freeze(["note", "highlight", "bookmark", "savedPassage", "footnotePin", "sheet"]);

/**
 * How many collections Save's Collections lists beside those holding the
 * passage, the five changed last (D13 decisions 9 and 10, made for the verse
 * menu's Add to collection ▸, which went with E324). Past that it ends in
 * "All 12 collections".
 */
export const ADD_MENU_COLLECTIONS = 5;

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const chars = (s) => Array.from(s).length;
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/* ── Names and text ──────────────────────────────────────────────────── */

/** A collection's name for a list: its name, or "Untitled collection". */
export const collectionName = (c) => (typeof c?.name === "string" && c.name.trim() ? c.name.trim() : "Untitled collection");

/** One line of plain text as it is kept: NFC, runs of whitespace made one space, trimmed. */
const cleanLine = (text) => String(text ?? "").normalize("NFC").replace(/\s+/g, " ").trim();

function cleanName(name) {
  const clean = cleanLine(name);
  if (readsAsNothing(clean)) throw new Error("desk-collections: a collection needs a name");
  if (chars(clean) > COLLECTION_LIMITS.name) throw new Error(`desk-collections: a name is at most ${COLLECTION_LIMITS.name} characters`);
  return clean;
}

function cleanDescription(text) {
  const clean = String(text ?? "").normalize("NFC").replace(/\r\n?/g, "\n").trim();
  if (chars(clean) > COLLECTION_LIMITS.description) {
    throw new Error(`desk-collections: a description is at most ${COLLECTION_LIMITS.description} characters`);
  }
  return clean;
}

function cleanHeading(text) {
  const clean = cleanLine(text);
  if (chars(clean) > COLLECTION_LIMITS.heading) throw new Error(`desk-collections: a heading is at most ${COLLECTION_LIMITS.heading} characters`);
  return clean;
}

/** A text member's words as kept (`collectionTextHtml`), refused past COLLECTION_LIMITS.text. */
function cleanText(html) {
  const clean = collectionTextHtml(html);
  if (chars(clean) > COLLECTION_LIMITS.text) throw new Error(`desk-collections: ${TEXT_TOO_LONG}`);
  return clean;
}

/** Whether a change was refused because a text member's words are too long. */
export const textTooLong = (error) => String(error?.message ?? "").includes(TEXT_TOO_LONG);

/* ── Members ─────────────────────────────────────────────────────────── */

/**
 * An `item` member: one of the reader's records, by id. `added` is when it
 * came into the collection, for one a rule brought in earlier (E320); a new
 * member without one gets the change's time as it is written (collectionStamps).
 */
export function itemMember(recordId, { id, added } = {}) {
  if (typeof recordId !== "string" || !recordId) throw new Error("desk-collections: an item needs a record id");
  return { id: id ?? newId(), type: "item", recordId, ...(isUtcTime(added) ? { added } : {}) };
}

/**
 * A `passage` member: whole verses of one chapter, with the comparison copy
 * when the fields carry one. Whatever else they carry (a sheet passage's
 * `quote`, `blanks` or `footnotes`) is left behind.
 */
export function passageMember(fields, { id } = {}) {
  const { bookKey, chapter, verse, endVerse, verseCopy, verseCopyAsOf } = fields ?? {};
  return {
    id: id ?? newId(),
    type: "passage",
    bookKey,
    chapter,
    verse,
    ...(Number.isInteger(endVerse) ? { endVerse } : {}),
    ...(typeof verseCopy === "string" ? { verseCopy } : {}),
    ...(typeof verseCopyAsOf === "string" ? { verseCopyAsOf } : {}),
  };
}

/**
 * The kinds a label's rule may gather (RULE_MATCHES's "label"): saved
 * passages, and since E324's part C saved footnotes, each kind its own rule
 * (BVJ, 2026-12-12: “One rule per kind”).
 */
export const LABEL_RULE_KINDS = Object.freeze(Object.keys(RULE_MATCHES).filter((k) => RULE_MATCHES[k] === "label"));

/** Whether a rule of this kind gathers by label. */
const byLabel = (kind) => LABEL_RULE_KINDS.includes(kind);

/**
 * A `rule` member: every record `match` reaches, now and later. `match` is a
 * label's id (every saved passage carrying that label, any id of it), or what
 * RULE_MATCHES names: `{ kind: "savedPassage", label }`, `{ kind:
 * "footnotePin", label }`, `{ kind: "highlight", color }`, or `{ kind:
 * "note", marker }` (Q415).
 */
export function ruleMember(match, { id } = {}) {
  const m = typeof match === "string" ? { kind: "savedPassage", label: match } : match;
  const field = isObject(m) && typeof m.kind === "string" && Object.hasOwn(RULE_MATCHES, m.kind) ? RULE_MATCHES[m.kind] : null;
  if (!field || typeof m[field] !== "string" || !m[field]) throw new Error("desk-collections: a rule needs a label, a color, or a marker");
  return { id: id ?? newId(), type: "rule", match: { kind: m.kind, [field]: m[field] }, except: [] };
}

/** A `heading` member: a line of plain text dividing My order into sections. */
export function headingMember(text, { id } = {}) {
  return { id: id ?? newId(), type: "heading", text: cleanHeading(text) };
}

/**
 * A `text` member (E308; BVJ, 2026-12-08): the reader's own words in My order,
 * bold, italics and underline kept (`collectionTextHtml`). Not a record: it
 * belongs to its collection alone, as a heading does.
 */
export function textMember(html = "", { id } = {}) {
  return { id: id ?? newId(), type: "text", html: cleanText(html) };
}

/** Whether a member is a rule for a label: every saved passage, or every saved footnote, carrying it. */
export const isLabelRule = (m) =>
  m?.type === "rule" && isObject(m.match) && byLabel(m.match.kind) && typeof m.match.label === "string" && m.match.label !== "";

/**
 * Whether a member is a rule this code knows (Q415): every saved passage with a
 * label, every highlight of one of COLORS, or every note with one of
 * MARKERS. Any other is kept where it is and shows nothing (principle 6).
 */
export function isKnownRule(m) {
  if (m?.type !== "rule" || !isObject(m.match)) return false;
  switch (m.match.kind) {
    case "savedPassage":
    case "footnotePin":
      return isLabelRule(m);
    case "highlight":
      return COLORS.includes(m.match.color);
    case "note":
      return MARKERS.includes(m.match.marker);
    default:
      return false;
  }
}

/**
 * The collection's rule matching what `match` matches (ruleMember's
 * argument: a label by any id of it, a color, or a marker), or null: the rule
 * a box for that label, color, or marker stands for.
 */
export function ruleFor(c, match, records) {
  const want = ruleMember(match, { id: "probe" }).match;
  const ids = byLabel(want.kind) ? new Set(labelIds(records ?? [], want.label)) : null;
  const same = (m) => {
    if (!isKnownRule(m) || m.match.kind !== want.kind) return false;
    if (ids) return ids.has(m.match.label);
    return want.kind === "highlight" ? m.match.color === want.color : m.match.marker === want.marker;
  };
  return (Array.isArray(c?.members) ? c.members : []).find(same) ?? null;
}

/**
 * A rule in words (Q415), from what it matches (ruleInfo's, or `{ kind,
 * label: { name }, color, marker }`): `one` and `many` name what it brings
 * in ("saved passage labeled Advent," "yellow highlights," "notes with the
 * Question marker"), `rule` is its line ("Every saved passage labeled Advent")
 * and `every` the same inside a sentence, `kinds` the kind it brings
 * ("Saved passages"), and `from` what a row it brought in adds to its kind line
 * ("from Advent," "by its color," "by its Question marker"). Null for a rule
 * this code doesn't know or whose label is gone.
 */
export function ruleWords({ kind, label = null, color = null, marker = null } = {}) {
  const said = (one, many, every, kinds, from) => ({ one, many, rule: `Every ${every}`, every: `every ${every}`, kinds, from });
  if (kind === "savedPassage" && typeof label?.name === "string") {
    const l = label.name;
    return said(`saved passage labeled ${l}`, `saved passages labeled ${l}`, `saved passage labeled ${l}`, "Saved passages", `from ${l}`);
  }
  if (kind === "footnotePin" && typeof label?.name === "string") {
    const l = label.name;
    return said(`saved footnote labeled ${l}`, `saved footnotes labeled ${l}`, `saved footnote labeled ${l}`, "Saved footnotes", `from ${l}`);
  }
  if (kind === "highlight" && COLORS.includes(color)) {
    return said(`${color} highlight`, `${color} highlights`, `${color} highlight`, "Highlights", "by its color");
  }
  if (kind === "note" && MARKERS.includes(marker)) {
    const m = markerName(marker);
    return said(`note with the ${m} marker`, `notes with the ${m} marker`, `note with the ${m} marker`, "Notes", `by its ${m} marker`);
  }
  return null;
}

const count = (n) => n.toLocaleString("en-US");

/**
 * The undo bar's words when a rule is added (`words` is ruleWords'): "12
 * yellow highlights added to Advent series, and new ones will be.", or, with
 * none yet, "New yellow highlights will be added to Advent series."
 */
export function ruleAddedWords(n, words, where) {
  if (n === 0) return `New ${words.many} will be added to ${where}.`;
  return `${count(n)} ${n === 1 ? words.one : words.many} added to ${where}, and new ones will be.`;
}

/**
 * The undo bar's words when a rule stops adding and its records stay as items
 * ("Stop adding new ones," a box unticked): "The 12 yellow highlights stay in
 * Advent series, and new ones won’t be added."
 */
export function ruleStoppedWords(n, words, where) {
  if (n === 0) return `New ${words.many} won’t be added to ${where}.`;
  if (n === 1) return `The ${words.one} stays in ${where}, and new ones won’t be added.`;
  return `The ${count(n)} ${words.many} stay in ${where}, and new ones won’t be added.`;
}

const isItem = (m) => m?.type === "item" && typeof m.recordId === "string";

/** Whether two passages name the same verses (a missing `endVerse` is the first verse). */
export function sameVerses(a, b) {
  return (
    a?.bookKey === b?.bookKey &&
    a?.chapter === b?.chapter &&
    a?.verse === b?.verse &&
    (a?.endVerse ?? a?.verse) === (b?.endVerse ?? b?.verse)
  );
}

/** Whether the collection holds the record `recordId` as an item. */
export function holdsItem(collection, recordId) {
  return Array.isArray(collection?.members) && collection.members.some((m) => isItem(m) && m.recordId === recordId);
}

/**
 * Whether the collection holds a passage on these verses: an older `passage`
 * member, or, given the notebook, a saved passage on exactly them that it
 * shows as an item or by a rule (E324: a passage put in a collection is a
 * saved passage now, so one passage per collection counts both).
 */
export function holdsPassage(collection, fields, records = null) {
  if (!Array.isArray(collection?.members)) return false;
  if (collection.members.some((m) => m?.type === "passage" && sameVerses(m, fields))) return true;
  const cache = {};
  return (records ?? []).some((r) => r?.kind === "savedPassage" && sameVerses(r, fields) && holding(collection, r, records, cache).held);
}

/**
 * How the collection shows the passage on `place`'s verses, for Save's box
 * (E324): `holding`'s answer for the saved passage `record` (null when it
 * isn't saved yet), and `passage`, the id of an older `passage` member on the
 * same verses, else null. `held` is whether it shows either way.
 *
 * @returns {{ item: boolean, rule: object | null, out: boolean, passage: string | null, held: boolean }}
 */
export function passageHeld(collection, place, record, records, cache = {}) {
  const passage = (collection?.members ?? []).find((m) => m?.type === "passage" && sameVerses(m, place))?.id ?? null;
  const how = record ? holding(collection, record, records, cache) : { item: false, rule: null, out: false, held: false };
  return { ...how, passage, held: how.held || Boolean(passage) };
}

/**
 * The narrowest passage the collection already holds around `place`'s verses
 * (E194), as its reference, or "": an older `passage` member, or a saved
 * passage held as an item or by a rule (E324), never the record `exceptId`
 * itself nor one on exactly those verses. The first in Bible order of the
 * narrowest wins.
 */
export function passageInside(collection, place, records, exceptId = null, cache = {}) {
  const end = place?.endVerse ?? place?.verse;
  const around = (p) =>
    p?.bookKey === place?.bookKey &&
    p.chapter === place.chapter &&
    p.verse <= place.verse &&
    (p.endVerse ?? p.verse) >= end &&
    !sameVerses(p, place);
  const holders = (collection?.members ?? []).filter((m) => m?.type === "passage" && around(m));
  for (const r of records ?? []) {
    if (r?.kind !== "savedPassage" || r.deleted || r.id === exceptId || !around(r)) continue;
    if (holding(collection, r, records, cache).held) holders.push(r);
  }
  if (!holders.length) return "";
  const span = (p) => (p.endVerse ?? p.verse) - p.verse;
  holders.sort((a, b) => span(a) - span(b) || a.verse - b.verse);
  return recordReference(holders[0]);
}

/**
 * How the collection holds a live record (Q415), for a box that says so:
 * as an item (`item`), by a rule this code knows that reaches it and doesn't
 * leave it out (`rule`, the first), or only left out by such a rule (`out`);
 * `held` is whether it shows, either way. `cache` is shared across calls
 * over one read of the notebook, so the label index is made once, and only
 * for a saved passage meeting a label's rule.
 *
 * @returns {{ item: boolean, rule: object | null, out: boolean, held: boolean }}
 */
export function holding(collection, record, records, cache = {}) {
  const members = Array.isArray(collection?.members) ? collection.members : [];
  const id = record?.id;
  const item = members.some((m) => isItem(m) && m.recordId === id);
  let rule = null;
  let leftOut = false;
  for (const m of members) {
    if (!isKnownRule(m) || m.match.kind !== record?.kind) continue;
    if (byLabel(m.match.kind)) cache.labels ??= labelIndex(records);
    if (!matches(m, record, cache.labels)) continue;
    if (Array.isArray(m.except) && m.except.includes(id)) leftOut = true;
    else rule ??= m;
  }
  return { item, rule, out: leftOut && !item && !rule, held: item || Boolean(rule) };
}

/** The ids of `recordIds` the collection doesn't hold as items yet, each once, in the order given. */
export function notHeld(collection, recordIds) {
  const held = new Set((collection?.members ?? []).filter(isItem).map((m) => m.recordId));
  const out = [];
  for (const id of recordIds ?? []) {
    if (typeof id !== "string" || !id || held.has(id)) continue;
    held.add(id);
    out.push(id);
  }
  return out;
}

/* ── Making one ──────────────────────────────────────────────────────── */

/**
 * A new collection, in My order (E320; BVJ, 2026-12-10, at BDR's ask: before,
 * Bible order), each member it starts with added now. The name is required (a
 * collection's name is its purpose, D13 decision 14) and need not differ from
 * another's.
 *
 * @param {{ name: string, description?: string, members?: object[] }} fields
 * @param {{ now?: string, client: string, contentVersion: string, id?: string }} ctx
 */
export function createCollection({ name, description = "", members = [] } = {}, ctx) {
  const desc = cleanDescription(description);
  if (members.length > COLLECTION_LIMITS.members) throw new Error(`desk-collections: ${TOO_MANY}`);
  // Made here, so the collection itself and its name changed now (`editedAt`,
  // `namedAt`; collectionFormat 2).
  const made = createRecord(
    "collection",
    {
      collectionFormat: COLLECTION_FORMAT,
      name: cleanName(name),
      ...(desc ? { description: desc } : {}),
      order: "mine",
      members: [...members],
    },
    ctx,
  );
  const stamped = made.members.map((m) => (isObject(m) && !isUtcTime(m.added) ? { ...m, added: made.modified } : m));
  return { ...made, members: stamped, editedAt: made.modified, namedAt: made.modified };
}

/* ── Changing one ────────────────────────────────────────────────────── */

function mustEdit(c) {
  if (c?.kind !== "collection") throw new Error("desk-collections: not a collection");
  if (!canEdit(c)) throw new Error(`desk-collections: collection ${c.id} can't be edited here (collection format ${c.collectionFormat})`);
  if (!Array.isArray(c.members)) throw new Error(`desk-collections: collection ${c.id} has no list of members`);
}

function roomFor(c, n) {
  if (c.members.length + n > COLLECTION_LIMITS.members) throw new Error(`desk-collections: ${TOO_MANY}`);
}

const withMembers = (c, members, ctx, extra = {}) => editRecord(c, { members, ...extra }, ctx);

function indexOfMember(c, memberId, type = null) {
  const at = c.members.findIndex((m) => m?.id === memberId);
  if (at < 0) throw new Error(`desk-collections: the collection has no member "${memberId}"`);
  if (type && c.members[at].type !== type) throw new Error(`desk-collections: member "${memberId}" is not a ${type}`);
  return at;
}

const FIELDS = ["name", "description"];

/**
 * The collection renamed or described; the collection itself when neither
 * differs. An empty description takes the field away.
 */
export function setCollectionFields(c, changes, ctx) {
  mustEdit(c);
  for (const f of Object.keys(changes)) {
    if (!FIELDS.includes(f)) throw new Error(`desk-collections: "${f}" isn't a field to set here (${FIELDS.join(", ")})`);
  }
  const next = {};
  if ("name" in changes) next.name = cleanName(changes.name);
  if ("description" in changes) next.description = cleanDescription(changes.description);
  const same = (!("name" in next) || next.name === c.name) && (!("description" in next) || next.description === (c.description ?? ""));
  if (same) return c;
  const drop = next.description === "";
  const out = editRecord(c, drop ? { ...next, description: undefined } : next, ctx);
  if (drop) delete out.description;
  return out;
}

/**
 * Records added as items, at the end of My order (new arrivals go there, D13).
 * One already held is skipped (`notHeld` says which are new). Refuses to pass
 * the member limit.
 */
export function addItems(c, recordIds, ctx) {
  mustEdit(c);
  const fresh = notHeld(c, recordIds);
  if (!fresh.length) return c;
  roomFor(c, fresh.length);
  return withMembers(c, [...c.members, ...fresh.map((id) => itemMember(id))], ctx);
}

/**
 * A passage added at the end of My order; the collection itself when it holds
 * those verses already (`holdsPassage`, a saved passage on them too where
 * `records` is given). The website writes none since E324 (a passage goes in
 * as its saved passage, `planSaveTo`); kept for what reads and tests them.
 */
export function addPassage(c, fields, ctx, records = null) {
  mustEdit(c);
  if (holdsPassage(c, fields, records)) return c;
  roomFor(c, 1);
  return withMembers(c, [...c.members, passageMember(fields)], ctx);
}

/**
 * "Every saved passage labeled X, now and later," "Every yellow highlight," or
 * "Every note with the Question marker": a rule for `match` (ruleMember's
 * argument). The collection itself when it has a rule for the same already
 * (a label by any id of it, `ruleFor`).
 */
export function addRule(c, match, records, ctx) {
  mustEdit(c);
  if (ruleFor(c, match, records)) return c;
  roomFor(c, 1);
  return withMembers(c, [...c.members, ruleMember(match)], ctx);
}

/** A member taken out. An item's record stays in the notebook; a rule's records held as items stay too. */
export function removeMember(c, memberId, ctx) {
  mustEdit(c);
  const at = indexOfMember(c, memberId);
  return withMembers(c, c.members.filter((_, i) => i !== at), ctx);
}

/** A rule taken out ("Remove" on its line). The records held as items stay. */
export function removeRule(c, memberId, ctx) {
  mustEdit(c);
  indexOfMember(c, memberId, "rule");
  return removeMember(c, memberId, ctx);
}

/** Every item naming `recordId` taken out; the collection itself when there is none. */
export function removeItem(c, recordId, ctx) {
  mustEdit(c);
  const members = c.members.filter((m) => !(isItem(m) && m.recordId === recordId));
  return members.length === c.members.length ? c : withMembers(c, members, ctx);
}

/**
 * "Leave it out of this collection" for a record a rule brings in: its id goes
 * in `except` on every rule that reaches it now, and any item naming it is
 * taken out, so it is out of the collection whichever way it came in. The
 * item's place (`leftOutPlace`) goes in each such rule's `exceptAt`, under
 * the record's id, for `bringBack` (E201); with no item there is no place,
 * and any the rule held for the record goes. The collection itself when
 * nothing changes.
 */
export function leaveOut(c, recordId, records, ctx) {
  mustEdit(c);
  const live = liveById(records);
  const labels = labelIndex(records);
  const record = live.get(recordId);
  const place = leftOutPlace(c, recordId);
  let changed = false;
  const members = [];
  for (const m of c.members) {
    if (isItem(m) && m.recordId === recordId) {
      changed = true;
      continue;
    }
    if (record && isKnownRule(m) && matches(m, record, labels)) {
      const except = Array.isArray(m.except) ? m.except : [];
      const out = except.includes(recordId);
      // Already out with no item to take: nothing to do. Out, but held again
      // as an item since: the new place replaces the old.
      if (!out || place) {
        members.push(withPlace({ ...m, except: out ? except : [...except, recordId] }, recordId, place));
        changed = true;
        continue;
      }
    }
    members.push(m);
  }
  return changed ? withMembers(c, members, ctx) : c;
}

/**
 * A rule with `place` kept for the record in its `exceptAt`, or the place
 * taken away when `place` is null; the field is left out when it holds none.
 */
function withPlace(rule, recordId, place) {
  const { exceptAt, ...rest } = rule;
  const at = { ...(isObject(exceptAt) ? exceptAt : {}) };
  if (place) at[recordId] = place;
  else delete at[recordId];
  return Object.keys(at).length ? { ...rest, exceptAt: at } : rest;
}

/**
 * Where an item naming the record sits in `members`, read before `leaveOut`
 * takes it out: `{ memberId, after, before }` (the ids of the members just
 * before and after it, or null at an end), or null when no item names it (a
 * record only a rule brought in was at the end anyway). `leaveOut` keeps it
 * in the rule's `exceptAt`.
 */
export function leftOutPlace(c, recordId) {
  if (!Array.isArray(c?.members)) return null;
  const at = c.members.findIndex((m) => isItem(m) && m.recordId === recordId);
  if (at < 0) return null;
  return {
    memberId: c.members[at].id ?? null,
    after: c.members[at - 1]?.id ?? null,
    before: c.members[at + 1]?.id ?? null,
  };
}

/**
 * A record left out brought back: its id taken off every rule's `except`,
 * and its place off every rule's `exceptAt`. With a place (`place`, else the
 * one a rule kept, `keptPlace`) and no item for the record held now, an item
 * goes back where it was: before the member `place.before` if that is still
 * there, else after `place.after` if it is, else at the end. It reuses
 * `place.memberId` as its id when that is free, which it isn't once it is on
 * `removed` (leaveOut put it there). With no place, the record comes back as
 * an item at the end of the members (collectionFormat 2): an item is what
 * outlasts another copy still leaving it out, since the merge takes a record
 * an item holds off every rule's `except`, and a rule alone would be left out
 * again. The collection itself when nothing changes; refuses to pass the
 * member limit.
 */
export function bringBack(c, recordId, ctx, place = keptPlace(c, recordId)) {
  mustEdit(c);
  let changed = false;
  let members = c.members.map((m) => {
    if (!isKnownRule(m) || !Array.isArray(m.except) || !m.except.includes(recordId)) return m;
    changed = true;
    return withPlace({ ...m, except: m.except.filter((id) => id !== recordId) }, recordId, null);
  });
  if (changed && !holdsItem(c, recordId)) {
    roomFor(c, 1);
    // An id taken out is never used again (`removed`), or another copy's list would take the item out again.
    const taken = new Set(Array.isArray(c.removed) ? c.removed : []);
    const free = typeof place?.memberId === "string" && !taken.has(place.memberId) && !c.members.some((m) => m?.id === place.memberId);
    const item = itemMember(recordId, free ? { id: place.memberId } : undefined);
    const before = place?.before ? members.findIndex((m) => m?.id === place.before) : -1;
    const after = place?.after ? members.findIndex((m) => m?.id === place.after) : -1;
    const at = before >= 0 ? before : after >= 0 ? after + 1 : members.length;
    members = [...members.slice(0, at), item, ...members.slice(at)];
    changed = true;
  }
  return changed ? withMembers(c, members, ctx) : c;
}

/**
 * The place a rule kept for a record it leaves out (`exceptAt`, written by
 * `leaveOut`), as `{ memberId, after, before }`, or null. Only a rule that
 * leaves the record out now is read, and a field that isn't an id is read as
 * none.
 */
export function keptPlace(c, recordId) {
  const id = (v) => (typeof v === "string" && v ? v : null);
  for (const m of Array.isArray(c?.members) ? c.members : []) {
    if (!isKnownRule(m) || !Array.isArray(m.except) || !m.except.includes(recordId)) continue;
    const p = isObject(m.exceptAt) ? m.exceptAt[recordId] : null;
    if (isObject(p)) return { memberId: id(p.memberId), after: id(p.after), before: id(p.before) };
  }
  return null;
}

/**
 * A rule turned into the items it holds now ("Stop adding new ones," a box
 * unticked, and deleting a label a rule uses, D13): the rule goes, and each of
 * its records not held already becomes an item at the end of My order, in
 * Bible order, which is where My order showed them. A rule this code doesn't
 * know can't be turned.
 */
export function ruleToItems(c, ruleId, records, ctx) {
  mustEdit(c);
  const at = indexOfMember(c, ruleId, "rule");
  const rule = c.members[at];
  if (!isKnownRule(rule)) throw new Error(`desk-collections: rule "${ruleId}" matches something this version doesn't know`);
  const info = ruleInfo(rule, liveById(records), labelIndex(records));
  const byId = new Map(info.records.map((r) => [r.id, r]));
  const fresh = notHeld(c, info.records.map((r) => r.id)).map((id) => ruleItem({ record: byId.get(id), rule }));
  const members = [...c.members.filter((_, i) => i !== at), ...fresh];
  if (members.length > COLLECTION_LIMITS.members) throw new Error(`desk-collections: ${TOO_MANY}`);
  return withMembers(c, members, ctx);
}

/**
 * Members rearranged so My order shows `target` (rows from `collectionRows`
 * in My order, as `list` was before the change, in their new order). Members
 * that show no row (a rule, an item whose record isn't here, a type this code
 * doesn't know) keep their place after the member they followed. A rule's
 * record that `target` puts before the last member, or `forced`, becomes an
 * item where it stands; the rest stay at the end, where the rule shows them.
 */
function arrange(c, list, target, forced) {
  const shown = new Set(list.filter((r) => r.member).map((r) => r.member.id));
  const after = new Map([[null, []]]);
  let anchor = null;
  for (const m of c.members) {
    if (isObject(m) && shown.has(m.id)) {
      anchor = m.id;
      continue;
    }
    if (!after.has(anchor)) after.set(anchor, []);
    after.get(anchor).push(m);
  }
  let last = -1;
  target.forEach((r, i) => {
    if (r.member || r === forced) last = i;
  });
  const out = [...after.get(null)];
  for (let i = 0; i <= last; i++) {
    const r = target[i];
    if (r.member) out.push(r.member, ...(after.get(r.member.id) ?? []));
    else out.push(ruleItem(r));
  }
  return out;
}

const myOrderRows = (c, records) => collectionRows(c, records, { order: "mine" }).rows;

/**
 * A row of My order moved to sit before the row `before` (a row's `key`), or
 * last when `before` is null, and the collection switched to My order. A
 * rule's record moved becomes an item at that spot (and so does any of the
 * rule's records the move puts above a member). The collection itself when
 * the row is already there.
 */
export function moveRow(c, key, before, records, ctx) {
  mustEdit(c);
  const list = myOrderRows(c, records);
  const from = list.findIndex((r) => r.key === key);
  if (from < 0) throw new Error(`desk-collections: the collection shows no row "${key}"`);
  if (before === key) return c;
  const moving = list[from];
  const rest = list.filter((_, i) => i !== from);
  const at = before == null ? rest.length : rest.findIndex((r) => r.key === before);
  if (at < 0) throw new Error(`desk-collections: the collection shows no row "${before}"`);
  const target = [...rest.slice(0, at), moving, ...rest.slice(at)];
  if (target.every((r, i) => r === list[i])) return c;
  const members = arrange(c, list, target, moving);
  if (members.length > COLLECTION_LIMITS.members) throw new Error(`desk-collections: ${TOO_MANY}`);
  return withMembers(c, members, ctx, { order: "mine", arranged: true });
}

/**
 * Whether the reader has arranged My order (E212): the collection's
 * `arranged`, set by the first move or heading, or a heading, which counts for
 * a collection given one before the field was written.
 */
export function isArranged(c) {
  return c?.arranged === true || (Array.isArray(c?.members) && c.members.some((m) => isObject(m) && m.type === "heading"));
}

/**
 * The rows `order` shows, as they are drawn, without the group labels: what a
 * move in that order counts places in (moveTarget's `rows`). In Bible order a
 * row lying in a passage's row (E193, nestRows) comes right after the
 * passage, where it is drawn.
 */
export function shownRows(c, records, order) {
  const { rows } = collectionRows(c, records, { order });
  const drawn = order === "bible" ? nestRows(rows).flatMap((r) => (r.children ? [r, ...r.children] : [r])) : rows;
  return drawn.filter((r) => r.type !== "group");
}

/**
 * A row moved in the order on screen (`order`) to sit before the row `before`
 * (a row's `key`), or last when `before` is null, and the collection switched
 * to My order (E212). In My order it is moveRow. In Bible order or By type,
 * while My order isn't arranged (`isArranged`), My order becomes the order on
 * screen with the move made; once it is, the move is made in My order: up,
 * just above the row it now sits above; down, just below the row it now sits
 * below; the rest of My order, headings included, stays. Either way it is
 * `arranged` after. A move that changes nothing on screen returns the
 * collection itself; one already true of My order only switches to it.
 */
export function moveShown(c, order, key, before, records, ctx) {
  if (order === "mine") return moveRow(c, key, before, records, ctx);
  mustEdit(c);
  const list = shownRows(c, records, order);
  const from = list.findIndex((r) => r.key === key);
  if (from < 0) throw new Error(`desk-collections: the collection shows no row "${key}"`);
  if (before === key) return c;
  const moving = list[from];
  const rest = list.filter((_, i) => i !== from);
  const at = before == null ? rest.length : rest.findIndex((r) => r.key === before);
  if (at < 0) throw new Error(`desk-collections: the collection shows no row "${before}"`);
  if (at === from) return c;
  if (!isArranged(c)) {
    const members = arrange(c, list, [...rest.slice(0, at), moving, ...rest.slice(at)], moving);
    if (members.length > COLLECTION_LIMITS.members) throw new Error(`desk-collections: ${TOO_MANY}`);
    return withMembers(c, members, ctx, { order: "mine", arranged: true });
  }
  let mineBefore = before;
  if (at > from) {
    // Moved down: just below the row it passed last, wherever My order has it.
    const mine = myOrderRows(c, records).filter((r) => r.key !== key);
    const passed = mine.findIndex((r) => r.key === rest[at - 1].key);
    mineBefore = mine[passed + 1]?.key ?? null;
  }
  const moved = moveRow(c, key, mineBefore, records, ctx);
  return moved === c ? editRecord(c, { order: "mine", arranged: true }, ctx) : moved;
}

/**
 * Where the click route moves a row of My order (Move up, Move down, To top,
 * To bottom; XA8-1): `{ before }` for moveRow, or null when it is there
 * already. `rows` are My order's rows.
 *
 * @param {object[]} rows
 * @param {string} key
 * @param {"up" | "down" | "top" | "bottom"} where
 * @returns {{ before: string | null } | null}
 */
export function moveTarget(rows, key, where) {
  const list = (rows ?? []).filter((r) => r.type !== "group");
  const i = list.findIndex((r) => r.key === key);
  if (i < 0) return null;
  switch (where) {
    case "up":
      return i > 0 ? { before: list[i - 1].key } : null;
    case "down":
      return i < list.length - 1 ? { before: list[i + 2]?.key ?? null } : null;
    case "top":
      return i > 0 ? { before: list[0].key } : null;
    case "bottom":
      return i < list.length - 1 ? { before: null } : null;
    default:
      throw new Error(`desk-collections: "${where}" is not a way to move a row`);
  }
}

/**
 * A heading added, before the row `before` of My order, or after every member
 * when `before` is null (above a rule's records, which stay at the end), and
 * the collection switched to My order, where headings show.
 */
export function addHeading(c, text, before, records, ctx) {
  mustEdit(c);
  roomFor(c, 1);
  const heading = headingMember(text);
  return addOwn(c, { type: "heading", key: heading.id, member: heading, text: heading.text }, before, records, ctx);
}

/**
 * A text member added (E308), as a heading is: before the row `before` of My
 * order, or after every member when `before` is null, and the collection
 * switched to My order, the one order it shows in. `id` names the new member,
 * so the page can open it for writing.
 */
export function addText(c, html, before, records, ctx, { id } = {}) {
  mustEdit(c);
  roomFor(c, 1);
  const text = textMember(html, { id });
  return addOwn(c, { type: "text", key: text.id, member: text, html: text.html }, before, records, ctx);
}

/**
 * A heading's or a text's row put into My order before `before`, or after
 * every member. Added at the end from another order (E320: "Add heading" and
 * "Add text" are in every order) while My order isn't arranged, My order
 * first becomes the order on screen, as a move from there makes it (E212),
 * a rule's records not held as items left at the end, where they show.
 */
function addOwn(c, row, before, records, ctx) {
  const from = collectionOrder(c);
  if (before == null && from !== "mine" && !isArranged(c)) {
    const list = shownRows(c, records, from).filter((r) => r.member);
    const members = arrange(c, list, [...list, row], row);
    if (members.length > COLLECTION_LIMITS.members) throw new Error(`desk-collections: ${TOO_MANY}`);
    return withMembers(c, members, ctx, { order: "mine", arranged: true });
  }
  if (before == null) return withMembers(c, [...c.members, row.member], ctx, { order: "mine", arranged: true });
  const list = myOrderRows(c, records);
  const at = list.findIndex((r) => r.key === before);
  if (at < 0) throw new Error(`desk-collections: the collection shows no row "${before}"`);
  const members = arrange(c, list, [...list.slice(0, at), row, ...list.slice(at)], row);
  if (members.length > COLLECTION_LIMITS.members) throw new Error(`desk-collections: ${TOO_MANY}`);
  return withMembers(c, members, ctx, { order: "mine", arranged: true });
}

/** A text's words changed; the collection itself when they are the same once kept. */
export function editText(c, memberId, html, ctx) {
  mustEdit(c);
  const at = indexOfMember(c, memberId, "text");
  const clean = cleanText(html);
  if (c.members[at].html === clean) return c;
  return withMembers(c, c.members.map((m, i) => (i === at ? { ...m, html: clean } : m)), ctx);
}

/**
 * A text kept with the passage or item `withId` (E320; BVJ, 2026-12-10), or
 * no longer kept with anything when `withId` is null. Kept, it moves to right
 * after that member (after any text kept with it before; collectionStamps
 * does it), shows under it in every order, and moves with it in My order; let
 * go, it stays where it stands in My order. The collection itself when that
 * is so already.
 */
export function keepText(c, textId, withId, ctx) {
  mustEdit(c);
  const at = indexOfMember(c, textId, "text");
  const text = c.members[at];
  if (withId == null) {
    if (text.with == null) return c;
    const { with: _gone, ...rest } = text;
    return withMembers(c, c.members.map((m, i) => (i === at ? rest : m)), ctx);
  }
  const host = c.members.find((m) => m?.id === withId);
  if (!canKeepTexts(host)) throw new Error(`desk-collections: a text is kept with a passage or an item, not "${withId}"`);
  if (text.with === withId) return c;
  return withMembers(c, c.members.map((m, i) => (i === at ? { ...m, with: withId } : m)), ctx);
}

/**
 * The row a text of My order may be kept with (E320): the row drawn just
 * above it, when that is a passage or an item (a rule's record not held as
 * one has no member to keep with). `rows` are My order's, in which a kept
 * text is no row of its own. Null for none.
 */
export function keepCandidate(rows, key) {
  const list = Array.isArray(rows) ? rows : [];
  const i = list.findIndex((r) => r.key === key);
  const above = i > 0 ? list[i - 1] : null;
  return above && (above.type === "passage" || (above.type === "record" && above.member)) ? above : null;
}

/**
 * What the line under the order says when My order holds headings or texts
 * the order on screen doesn't show (E320; BVJ, 2026-12-10: "a way to
 * indicate the headings exist … without cluttering things"): `{ before, link,
 * after }`, the link's words "Custom" (My order's name on screen; BVJ,
 * 2026-12-12), or null when there are none.
 * "3 headings and a text show when sorted by Custom."
 *
 * @param {{ headings?: number, texts?: number }} hidden collectionRows' `hidden`
 */
export function hiddenWords({ headings = 0, texts = 0 } = {}) {
  if (!headings && !texts) return null;
  const some = (n, word) => (n === 1 ? `a ${word}` : `${count(n)} ${word}s`);
  const words = [headings ? some(headings, "heading") : "", texts ? some(texts, "text") : ""].filter(Boolean).join(" and ");
  const verb = headings + texts === 1 ? "shows" : "show";
  return { before: `${words[0].toUpperCase()}${words.slice(1)} ${verb} when sorted by `, link: "Custom", after: "." };
}

/**
 * What of a drop the collection doesn't show yet (E302): the records it
 * neither holds as items nor brings in by a rule (`holding`), each once, and
 * the passages on verses it holds no passage on, each once, in the order
 * given. A record not in `records` (deleted meanwhile), or of a kind no
 * collection holds (a label), is left out.
 *
 * @param {{ recordIds?: string[], passages?: object[] }} dropped
 * @returns {{ recordIds: string[], passages: object[] }}
 */
export function newFromDrop(c, { recordIds = [], passages = [] } = {}, records = []) {
  const byId = new Map((records ?? []).filter((r) => isObject(r) && ITEM_KINDS.includes(r.kind)).map((r) => [r.id, r]));
  const cache = {};
  const ids = notHeld(c, recordIds).filter((id) => byId.has(id) && !holding(c, byId.get(id), records, cache).held);
  const kept = [];
  for (const p of passages ?? []) {
    if (!isObject(p) || holdsPassage(c, p, records) || kept.some((k) => sameVerses(k, p))) continue;
    kept.push(p);
  }
  return { recordIds: ids, passages: kept };
}

/**
 * A drag from beside the collection put in it (E302): records as items and
 * passages, each it shows already left out (`newFromDrop`), records first. In
 * My order they go before the row `before` (a row's key), as a heading does,
 * or after every member when `before` is null; in Bible order and By type,
 * which place them by their verses, `before` is not read and they go at the
 * end of My order, the order kept. The collection itself when nothing is new.
 */
export function addDropped(c, dropped, before, records, ctx) {
  mustEdit(c);
  const fresh = newFromDrop(c, dropped, records);
  const adding = [...fresh.recordIds.map((id) => itemMember(id)), ...fresh.passages.map((p) => passageMember(p))];
  if (!adding.length) return c;
  roomFor(c, adding.length);
  if ((c.order ?? "bible") !== "mine" || before == null) return withMembers(c, [...c.members, ...adding], ctx);
  const list = myOrderRows(c, records);
  const at = list.findIndex((r) => r.key === before);
  if (at < 0) throw new Error(`desk-collections: the collection shows no row "${before}"`);
  const rows = adding.map((m) => ({ type: m.type === "passage" ? "passage" : "record", key: m.id, member: m }));
  const members = arrange(c, list, [...list.slice(0, at), ...rows, ...list.slice(at)], null);
  if (members.length > COLLECTION_LIMITS.members) throw new Error(`desk-collections: ${TOO_MANY}`);
  return withMembers(c, members, ctx, { arranged: true });
}

/**
 * Where a drop lands in the order on screen when the order places it (Bible
 * order, By type): the key of the row now shown that its first new row would
 * sit before, null for the end, or undefined when nothing in it is new. For
 * the line a drag shows (E302). `ctx` only stamps the copy it is worked out on.
 */
export function dropLanding(c, dropped, records, order, ctx) {
  const { all, asItems } = dropAsItems(c, dropped, records, ctx);
  let next;
  try {
    next = addDropped(c, asItems, null, all, ctx);
  } catch (_) {
    return undefined;
  }
  if (next === c) return undefined;
  const now = new Set(shownRows(c, all, order).map((r) => r.key));
  const after = shownRows(next, all, order);
  const first = after.findIndex((r) => !now.has(r.key));
  if (first < 0) return null;
  return after.slice(first + 1).find((r) => now.has(r.key))?.key ?? null;
}

/** A heading's words changed; the collection itself when they are the same. */
export function editHeading(c, memberId, text, ctx) {
  mustEdit(c);
  const at = indexOfMember(c, memberId, "heading");
  const clean = cleanHeading(text);
  if (c.members[at].text === clean) return c;
  return withMembers(c, c.members.map((m, i) => (i === at ? { ...m, text: clean } : m)), ctx);
}

/**
 * The order the reader chose: "bible", "type" or "mine". The collection itself
 * when it is already that (an absent order is Bible order). Bible order and
 * By type never rewrite `members`, so My order is there to return to.
 */
export function setOrder(c, order, ctx) {
  mustEdit(c);
  if (!COLLECTION_ORDERS.includes(order)) throw new Error(`desk-collections: "${order}" is not one of ${COLLECTION_ORDERS.join(", ")}`);
  if ((c.order ?? "bible") === order) return c;
  return editRecord(c, { order }, ctx);
}

/* ── Writing a change ────────────────────────────────────────────────── */

/** Which ids are gone for good: held by a tombstone alone, with no live record and no trash still holding it. */
function goneForGood(records) {
  const live = new Set();
  const held = new Set();
  const dead = new Set();
  for (const r of records ?? []) {
    if (!isObject(r)) continue;
    if (r.kind === "trash") {
      if (typeof r.deletedId !== "string") continue;
      if (r.record != null) held.add(r.deletedId);
      else dead.add(r.deletedId);
    } else if (typeof r.id === "string") live.add(r.id);
  }
  return (id) => dead.has(id) && !held.has(id) && !live.has(id);
}

/**
 * The collection without the items whose record is gone for good (held only
 * as a tombstone); the collection itself when there is none. Run on every
 * write, never on its own, since dropping one isn't the reader changing it.
 */
export function pruneMembers(collection, records) {
  if (!Array.isArray(collection?.members)) return collection;
  const gone = goneForGood(records);
  const dropped = collection.members.filter((m) => isItem(m) && gone(m.recordId));
  if (!dropped.length) return collection;
  // Their ids go on `removed`, as any member taken out does, so a copy still holding them doesn't put them back.
  const members = collection.members.filter((m) => !dropped.includes(m));
  return { ...collection, members, removed: addRemoved(collection.removed, memberIds(dropped)) };
}

/**
 * Plan one change to a collection over the notebook as it is now (`records`,
 * read in the same transaction as the write), never over a copy read
 * earlier. `op` is one of the changes above, given the collection.
 *
 * - `{ gone: true }`: there is no collection here to change (deleted
 *   meanwhile, or in a format this code can't edit), so nothing is written.
 * - `{ refused: error }`: the change refused (the 1,001st member, a heading
 *   too long); `collectionTooBig(error)` says whether it was a limit.
 * - `{ collection: current, changed: false }`: it changed nothing.
 * - `{ collection: next, changed: true, put: [next], remove: [] }`: the plan,
 *   with the items whose record is gone for good dropped.
 *
 * Throws as planSave does when the changed collection can't be saved (over
 * its 512 KB), so the caller's transaction writes nothing.
 */
export function planCollectionChange(records, id, op) {
  const current = (records ?? []).find((r) => r?.id === id && r.kind !== "trash") ?? null;
  if (current?.kind !== "collection" || !canEdit(current)) return { gone: true };
  let next;
  try {
    next = op(current);
  } catch (refused) {
    return { refused };
  }
  if (next === current) return { collection: current, changed: false };
  next = pruneMembers(next, records);
  return { collection: next, changed: true, ...planSave(next) };
}

/**
 * `next`, `c` with members added, with those new members moved in My order to
 * sit before the row `before` (a row's key), in the order they were added:
 * an add at a seam of My order (E306). `next` itself when `before` is null or
 * undefined (they stay at the end of `members`, above a rule's records, as a
 * heading added at the end does), or when the collection no longer shows that
 * row.
 */
function placeAdded(c, next, before, records, ctx) {
  if (before == null || next === c) return next;
  if (!myOrderRows(next, records).some((r) => r.key === before)) return next;
  const had = new Set(c.members.map((m) => m?.id));
  let placed = next;
  for (const m of next.members) if (isObject(m) && !had.has(m.id)) placed = moveRow(placed, m.id, before, records, ctx);
  return placed;
}

/**
 * Records added as items: planCollectionChange's result, plus `added`, the
 * ids that weren't held before. `before` puts them before that row of My
 * order (a seam's Add, E306).
 */
export function planAddItems(records, id, recordIds, ctx, { before = null } = {}) {
  let added = [];
  const plan = planCollectionChange(records, id, (c) => {
    added = notHeld(c, recordIds);
    return placeAdded(c, addItems(c, recordIds, ctx), before, records, ctx);
  });
  return { ...plan, added: plan.changed ? added : [] };
}

/**
 * A passage added: planCollectionChange's result, plus `again` when the
 * collection holds those verses already, in which case nothing is written and
 * the reader is told (D13 decision 12), and `memberId`, the new member's id.
 * `before` puts it before that row of My order (a seam's Add, E306).
 */
export function planAddPassage(records, id, fields, ctx, { before = null } = {}) {
  let again = false;
  let memberId = null;
  const plan = planCollectionChange(records, id, (c) => {
    again = holdsPassage(c, fields, records);
    const next = addPassage(c, fields, ctx, records);
    if (next !== c) memberId = next.members[next.members.length - 1].id;
    return placeAdded(c, next, before, records, ctx);
  });
  return { ...plan, again, memberId: plan.changed ? memberId : null };
}

/**
 * A drop's passages as saved passages (E324; BVJ, 2026-12-12: a passage put
 * in a collection is always saved to the Notebook too): each on verses the
 * collection doesn't show yet (`holdsPassage`), once, becomes the saved
 * passage on exactly them, or a new one (`savedPassageFor`). `asItems` is the
 * drop with those saved passages' ids after its records and no passages,
 * `all` the notebook with the new ones in it, `made` the new ones, and
 * `fromPassage` each saved passage's id to the passage dropped.
 */
function dropAsItems(c, dropped, records, stamp) {
  const made = [];
  const fromPassage = new Map();
  for (const p of dropped?.passages ?? []) {
    if (!isObject(p) || !onVerse(p) || holdsPassage(c, p, records)) continue;
    if ([...fromPassage.values()].some((q) => sameVerses(q, p))) continue;
    const { record, made: isNew } = savedPassageFor([...(records ?? []), ...made], p, stamp);
    if (isNew) made.push(record);
    fromPassage.set(record.id, p);
  }
  const all = made.length ? [...(records ?? []), ...made] : records;
  return { all, made, fromPassage, asItems: { recordIds: [...(dropped?.recordIds ?? []), ...fromPassage.keys()], passages: [] } };
}

/**
 * A drop (E302): planCollectionChange's result over `addDropped`, plus
 * `added`, what went in (`newFromDrop`'s shape: a passage dropped is listed
 * among `passages` though it went in as its saved passage, E324), `newIds`,
 * the new members' ids in the collection's order, `saved`, the saved
 * passages the drop made (written in the same plan), and `asked`, how many
 * things the drop held, so the bar can say how many were there already.
 */
export function planDrop(records, id, dropped, before, ctx) {
  const target = (records ?? []).find((r) => r?.id === id && r.kind === "collection") ?? null;
  const saving = Array.isArray(target?.members) ? dropAsItems(target, dropped, records, ctx) : null;
  const all = saving?.all ?? records;
  const asItems = saving?.asItems ?? { recordIds: dropped?.recordIds ?? [], passages: [] };
  let added = { recordIds: [], passages: [] };
  let newIds = [];
  const plan = planCollectionChange(all, id, (c) => {
    const fresh = newFromDrop(c, asItems, all);
    const passage = (rid) => saving?.fromPassage.get(rid);
    added = { recordIds: fresh.recordIds.filter((rid) => !passage(rid)), passages: fresh.recordIds.filter(passage).map(passage) };
    const next = addDropped(c, asItems, before, all, ctx);
    const had = new Set(c.members.map((m) => m?.id));
    newIds = next.members.filter((m) => isObject(m) && !had.has(m.id)).map((m) => m.id);
    return next;
  });
  const asked = new Set(dropped?.recordIds ?? []).size + (dropped?.passages?.length ?? 0);
  if (!plan.changed) return { ...plan, added: { recordIds: [], passages: [] }, newIds: [], saved: [], asked };
  const held = new Set(plan.collection.members.filter(isItem).map((m) => m.recordId));
  const saved = (saving?.made ?? []).filter((r) => held.has(r.id));
  return { ...plan, put: [...saved, ...plan.put], added, newIds, saved, asked };
}

/* ── Saving a passage into collections (E324) ────────────────────────── */

/**
 * The saved passage on exactly `place`'s verses that this code may change, or
 * a new one made from it, its comparison copy kept and no labels: `{ record,
 * made }`. A passage put in a collection is always saved to the Notebook too
 * (BVJ, 2026-12-12: “Maybe it should always add to notebook, so it becomes
 * not a question of 'and/or' but just notebook or both.”).
 */
export function savedPassageFor(records, place, stamp) {
  const there = savedOn(records, place).find(canEdit);
  if (there) return { record: there, made: false };
  const { id, ...ctx } = stamp ?? {};
  const { bookKey, chapter, verse } = place;
  const copy = typeof place.verseCopy === "string" ? { verseCopy: place.verseCopy } : {};
  if (copy.verseCopy != null && typeof place.verseCopyAsOf === "string") copy.verseCopyAsOf = place.verseCopyAsOf;
  const fields = { bookKey, chapter, verse, endVerse: place.endVerse ?? verse, ...copy, labels: [] };
  return { record: createRecord("savedPassage", fields, { ...ctx, ...(id ? { id } : {}) }), made: true };
}

/** Every older `passage` member on these verses taken out; the collection itself when there is none. */
function removePassagesOn(c, fields, ctx) {
  const members = c.members.filter((m) => !(m?.type === "passage" && sameVerses(m, fields)));
  return members.length === c.members.length ? c : withMembers(c, members, ctx);
}

/** What a save says when a collection refuses it (full, or past changing here). */
function saveRefused(records, id, refused) {
  const name = collectionName((records ?? []).find((r) => r?.id === id));
  return collectionTooBig(refused) ? `${name} is full, so nothing was saved.` : `${name} couldn’t be changed, so nothing was saved.`;
}

/**
 * Save's Collections (E324; BVJ, 2026-12-12: “Adding to a collection should
 * not require interacting with the undo bar. It should be part of the menu
 * itself.”): the saved passage `recordId` put in the collections ticked and
 * taken out of those unticked, over `records` as the save leaves them (the
 * saved passage and any label as written), in the save's own write, so one
 * undo takes back all of it.
 *
 * Each of `picks` is `{ collectionId, on, before? }`. On puts it in as an item
 * at the end of My order, or before the row `before` (a seam's, E306), or
 * brings it back where a rule leaves it out. Off takes it out: its item, any
 * older `passage` member on its verses, and, where a rule brings it in, out of
 * the rule (`leaveOut`). A collection already as asked changes nothing; one
 * deleted meanwhile is passed over. Each of `fresh` (`{ name }`) is a new
 * collection holding it. One collection refusing (full) refuses the save. A
 * collection it went into that holds a passage around it says which
 * (`inside`, E194).
 *
 * `recordId` may name a saved footnote instead (E324's part C; BVJ, 2026-12-12:
 * “just like passages”): the same picks, by its item and its labels' rules,
 * with no passage on its verses to count.
 *
 * @returns {{ put: object[], changed: { id: string, where: string, on: boolean, made?: boolean, inside?: string }[],
 *   made: object[], refused: string | null }}
 */
export function planSaveTo(records, recordId, picks, stamp, { fresh = [] } = {}) {
  const none = { put: [], changed: [], made: [], refused: null };
  const record = (records ?? []).find((r) => r?.id === recordId && (r.kind === "savedPassage" || r.kind === "footnotePin")) ?? null;
  if (!record) return none;
  const passage = record.kind === "savedPassage";
  const put = [];
  const changed = [];
  const cache = {};
  for (const pick of picks ?? []) {
    let plan;
    let inside = "";
    try {
      plan = planCollectionChange(records, pick.collectionId, (c) => {
        const how = passage ? passageHeld(c, record, record, records, cache) : holding(c, record, records, cache);
        if (pick.on) {
          if (how.held) return c;
          if (passage) inside = passageInside(c, record, records, recordId, cache);
          const next = how.out ? bringBack(c, recordId, stamp) : addItems(c, [recordId], stamp);
          return placeAdded(c, next, pick.before ?? null, records, stamp);
        }
        if (!how.held) return c;
        const next = passage ? removePassagesOn(c, record, stamp) : c;
        return how.rule ? leaveOut(next, recordId, records, stamp) : removeItem(next, recordId, stamp);
      });
    } catch (err) {
      plan = { refused: err };
    }
    if (plan.refused) return { ...none, refused: saveRefused(records, pick.collectionId, plan.refused) };
    if (!plan.changed) continue;
    put.push(...plan.put);
    changed.push({ id: pick.collectionId, where: collectionName(plan.collection), on: Boolean(pick.on), ...(inside ? { inside } : {}) });
  }
  const made = (fresh ?? []).map((f) => createCollection({ name: f.name, members: [itemMember(recordId)] }, stamp));
  for (const c of made) {
    put.push(...planSave(c).put);
    changed.push({ id: c.id, where: collectionName(c), on: true, made: true });
  }
  return { put, changed, made, refused: null };
}

/**
 * "Save to Notebook" on an older `passage` member (E324): the member gives its
 * place to an item for the saved passage `recordId` on the same verses, under
 * a new id, its old id going on `removed` without moving `editedAt`, as the
 * highlight carry's replacements do (`replaced`, BDR 2026-12-09), so another
 * copy's arrangement still leads. The item keeps the member's `added`, and a
 * text kept with it keeps with the item. Where the collection holds that
 * saved passage as an item already (a merge brought both), the passage member
 * just goes, its kept text going with the item. The collection itself when the
 * member is gone.
 */
export function passageToSaved(c, memberId, recordId, ctx) {
  mustEdit(c);
  const at = c.members.findIndex((m) => m?.id === memberId && m.type === "passage");
  if (at < 0) return c;
  const keeper = c.members.find((m) => isItem(m) && m.recordId === recordId) ?? null;
  const item = keeper ?? itemMember(recordId, { added: c.members[at].added });
  const repoint = (m) => (m?.type === "text" && m.with === memberId ? { ...m, with: item.id } : m);
  if (keeper) return withMembers(c, c.members.filter((_, i) => i !== at).map(repoint), ctx);
  const members = c.members.map((m, i) => (i === at ? item : repoint(m)));
  return editRecord(c, { members }, { ...ctx, replaced: new Map([[item.id, memberId]]) });
}

/**
 * "Save to Notebook" (`passageToSaved`) as one write: the saved passage on
 * the member's verses (made from the member when there is none, its words'
 * copy kept) and the collection, so one undo takes back both.
 * planCollectionChange's result, plus `record`, the saved passage, and
 * `made`, whether the write makes it.
 */
export function planPassageToSaved(records, collectionId, memberId, stamp) {
  const c = (records ?? []).find((r) => r?.id === collectionId && r.kind === "collection") ?? null;
  const member = Array.isArray(c?.members) ? c.members.find((m) => m?.id === memberId && m.type === "passage") : null;
  if (!member) return c ? { collection: c, changed: false, record: null, made: false } : { gone: true };
  const { record, made } = savedPassageFor(records, member, stamp);
  const all = made ? [...records, record] : records;
  const plan = planCollectionChange(all, collectionId, (cur) => passageToSaved(cur, memberId, record.id, stamp));
  if (!plan.changed) return { ...plan, record, made: false };
  return { ...plan, put: made ? [record, ...plan.put] : plan.put, record, made };
}

/**
 * The rules that use a label (any id of it), for asking before it is deleted
 * (D13: "Advent is used by Advent series. Keep its 12 saved passages there?").
 *
 * @returns {{ collection: object, rule: object }[]}
 */
export function rulesUsing(records, labelId) {
  const ids = new Set(labelIds(records ?? [], labelId));
  const out = [];
  for (const c of records ?? []) {
    if (c?.kind !== "collection" || !Array.isArray(c.members)) continue;
    for (const m of c.members) if (isLabelRule(m) && ids.has(m.match.label)) out.push({ collection: c, rule: m });
  }
  return out;
}

/**
 * Every rule using a label turned into its items, across the collections,
 * planned before the label is deleted (while it still matches), to go in the
 * same write as the deletion so one undo restores both. `refused` lists the
 * collections that couldn't take them (the member limit), which keep the rule.
 */
export function planLabelRulesToItems(records, labelId, ctx) {
  const put = [];
  const refused = [];
  const byCollection = new Map();
  for (const { collection, rule } of rulesUsing(records, labelId)) {
    if (!byCollection.has(collection.id)) byCollection.set(collection.id, []);
    byCollection.get(collection.id).push(rule.id);
  }
  for (const [id, ruleIds] of byCollection) {
    const plan = planCollectionChange(records, id, (c) => ruleIds.reduce((next, ruleId) => ruleToItems(next, ruleId, records, ctx), c));
    if (plan.refused) refused.push(id);
    else if (plan.changed) put.push(...plan.put);
  }
  return { put, remove: [], refused };
}

/* ── The highlight carry ─────────────────────────────────────────────── */

/**
 * The collections rewritten when highlights change id (D13's order of work):
 * `moved` maps a highlight deleted by a merge or covered by another colour to
 * the highlight that took its place, and `split` maps a highlight cut in two
 * to the new record holding its second piece. An item naming a moved one is
 * replaced in its place by a new item naming the survivor, its old id going on
 * `removed` without moving `editedAt` (BDR's change, 2026-12-09), or goes when
 * the collection holds the survivor already; the second piece of a split goes in
 * as a new item right after the first's. `joined` maps a highlight a new
 * colour took only part of (trimmed or split) to `{ id, before }`, the new
 * mark, which goes in as a new item beside it (E182; BVJ, 2026-11-19): before
 * it when only its right part is left, else after it, and so between the two
 * pieces of a split. Recolouring part of a collected highlight keeps all of
 * its words in the collection, as covering the whole of it does. A highlight
 * erased outright is a plain deletion and isn't here, so its item stays and a
 * restore brings it back. A rule that left out a highlight cut in two leaves
 * out its second piece too (Q415), so a reader's "Leave it out" outlives the
 * cut; a merge changes no `except`, so the highlight that survives it is in
 * or out as it was. Only collections this code can edit are touched (a newer format keeps
 * its ids), each pruned as every write is, stamped with `ctx`. A new piece is
 * left out where it would pass the limits, and a collection that still
 * wouldn't save is left alone rather than fail the highlight. The apps don't
 * do this (STUDY-DESK-FORMAT.md, kind 12).
 *
 * @param {object[]} records the notebook, read in the highlight's transaction
 * @param {{ moved?: Map<string, string>, split?: Map<string, string>,
 *   joined?: Map<string, { id: string, before: boolean }> }} change
 * @param {{ now?: string, client?: string }} ctx
 * @returns {object[]} the collections changed, as they are to be written
 */
export function carryHighlights(records, { moved = new Map(), split = new Map(), joined = new Map() } = {}, ctx = {}) {
  if (!moved.size && !split.size && !joined.size) return [];
  const out = [];
  for (const c of records ?? []) {
    if (c?.kind !== "collection" || !canEdit(c) || !Array.isArray(c.members)) continue;
    const touched = (m) => isItem(m) && (moved.has(m.recordId) || split.has(m.recordId) || joined.has(m.recordId));
    const leftOutCut = (m) => m?.type === "rule" && Array.isArray(m.except) && m.except.some((id) => split.has(id));
    if (!c.members.some((m) => touched(m) || leftOutCut(m))) continue;
    const held = new Set(c.members.filter((m) => isItem(m) && !moved.has(m.recordId)).map((m) => m.recordId));
    const members = [];
    const pieces = new Set();
    const replaced = new Map();
    const tookOver = new Map(); // an item that went because the survivor is held already → the survivor's id
    // A new item for `id`, unless the collection holds it already; a split's second piece keeps the first's `added`.
    const add = (id, added) => {
      if (!id || held.has(id)) return;
      held.add(id);
      const item = itemMember(id, { added });
      pieces.add(item.id);
      members.push(item);
    };
    for (const m of c.members) {
      if (leftOutCut(m)) {
        const except = [...m.except];
        for (const id of m.except) if (split.has(id) && !except.includes(split.get(id))) except.push(split.get(id));
        members.push({ ...m, except });
        continue;
      }
      if (isItem(m) && moved.has(m.recordId)) {
        const to = moved.get(m.recordId);
        if (held.has(to)) {
          tookOver.set(m.id, to);
          continue;
        }
        held.add(to);
        // Replaced, not re-pointed (BDR, 2026-12-09; BVJ, 2026-12-10): a new
        // member in the old one's place, the old id on `removed`. Members
        // merge by id and the leading copy's wins, so a re-point made on the
        // copy that doesn't lead would be lost, leaving a highlight that's
        // gone. Taking the same place arranges nothing (`replaced`).
        const item = { ...m, id: newId(), recordId: to };
        replaced.set(item.id, m.id);
        members.push(item);
        continue;
      }
      const join = isItem(m) ? joined.get(m.recordId) : undefined;
      if (join?.before) add(join.id);
      members.push(m);
      if (join && !join.before) add(join.id);
      if (isItem(m)) add(split.get(m.recordId), m.added);
    }
    // A text kept with a member that went keeps with what took its place
    // (E320): the new item in its place, or the item holding the survivor.
    const pointTo = new Map([...replaced].map(([to, from]) => [from, to]));
    for (const [from, recordId] of tookOver) {
      const keeper = members.find((m) => isItem(m) && m.recordId === recordId);
      if (keeper) pointTo.set(from, keeper.id);
    }
    if (pointTo.size) {
      members.forEach((m, i) => {
        if (m?.type === "text" && pointTo.has(m.with)) members[i] = { ...m, with: pointTo.get(m.with) };
      });
    }
    const pruned = pruneMembers({ ...c, members }, records).members;
    const without = pruned.filter((m) => !pieces.has(m.id));
    const tries = pruned.length > COLLECTION_LIMITS.members ? [without] : pieces.size ? [pruned, without] : [pruned];
    // A list that ends up as the collection already was isn't a change.
    const same = (list) => list.length === c.members.length && list.every((m, i) => m === c.members[i]);
    const next = tries
      .filter((list) => !same(list))
      .map((list) => editRecord(c, { members: list }, { ...ctx, replaced }))
      .find((r) => validateRecord(r).length === 0);
    if (next) out.push(next);
  }
  return out;
}

/* ── What a collection shows ─────────────────────────────────────────── */

/** The live records by id: everything but trash. */
function liveById(records) {
  const map = new Map();
  for (const r of records ?? []) if (isObject(r) && r.kind !== "trash" && typeof r.id === "string" && !map.has(r.id)) map.set(r.id, r);
  return map;
}

/** Every live label record's id to its label group (`labelGroups`: the label as shown, and every id of it). */
function labelIndex(records) {
  const byId = new Map();
  for (const g of labelGroups((records ?? []).filter((r) => r?.kind !== "trash")).values()) for (const id of g.ids) byId.set(id, g);
  return byId;
}

/**
 * Whether a rule this code knows reaches a record: a saved passage (or, for
 * a saved footnotes' rule, a saved footnote) carrying any id of its label, a
 * highlight of its color, or a note with its marker (an old marker name read
 * as the one it became, `currentMarker`).
 */
function matches(rule, record, labels) {
  switch (rule.match.kind) {
    case "savedPassage":
    case "footnotePin": {
      const group = labels.get(rule.match.label);
      if (!group || record?.kind !== rule.match.kind || !Array.isArray(record.labels)) return false;
      return record.labels.some((id) => group.ids.includes(id));
    }
    case "highlight":
      return record?.kind === "highlight" && record.color === rule.match.color;
    case "note":
      return record?.kind === "note" && currentMarker(record.marker) === rule.match.marker;
    default:
      return false;
  }
}

const bookIndex = (key) => {
  const i = BOOK_ORDER.indexOf(key);
  return i === -1 ? BOOK_ORDER.length : i;
};

/** Whether a record or passage sits on a verse (a note on a glossary entry or an article doesn't). */
const onVerse = (x) => typeof x?.bookKey === "string" && Number.isInteger(x.chapter) && Number.isInteger(x.verse);

/** What a row is sorted by in Bible order. A passage comes before a record on the same verse. */
function placeOf(row) {
  const x = row.type === "passage" ? row.member : row.record;
  return {
    book: bookIndex(x.bookKey),
    chapter: x.chapter,
    verse: x.verse,
    rank: row.type === "passage" ? 0 : 1,
    end: Number.isInteger(x.endVerse) ? x.endVerse : x.verse,
    created: row.type === "passage" ? "" : String(x.created ?? ""),
    id: String(x.id ?? ""),
  };
}

/** Bible order: book, chapter and verse, a passage first, then the last verse, when it was made, and its id. */
function byBible(a, b) {
  const p = placeOf(a);
  const q = placeOf(b);
  return p.book - q.book || p.chapter - q.chapter || p.verse - q.verse || p.rank - q.rank || p.end - q.end || cmp(p.created, q.created) || cmp(p.id, q.id);
}

/**
 * When a row came into the collection (E320): its member's `added`, or for a
 * rule's record not held as an item, when the rule was added or the record
 * made, the later (a record a rule brings in comes in when both are there).
 * Null when nothing says: a member added before the field.
 */
function whenAdded(row) {
  if (row?.member) return isUtcTime(row.member.added) ? row.member.added : null;
  const rule = isUtcTime(row?.rule?.added) ? row.rule.added : null;
  const made = isUtcTime(row?.record?.created) ? row.record.created : null;
  if (rule && made) return Date.parse(rule) >= Date.parse(made) ? rule : made;
  return rule ?? made;
}

/** A rule's record made an item, keeping when it came in (`whenAdded`). */
const ruleItem = (row) => itemMember(row.record.id, { added: whenAdded({ ...row, member: null }) ?? undefined });

/**
 * Newest first (E320): rows that say when they came in, latest first, then
 * those that don't; within either, the one later in the collection first.
 * `rows` are in the collection's order (members, then a rule's records).
 */
function newestFirst(rows) {
  return rows
    .map((row, i) => ({ row, i, t: whenAdded(row) }))
    .sort((a, b) => {
      if (a.t && b.t) return Date.parse(b.t) - Date.parse(a.t) || b.i - a.i;
      if (a.t || b.t) return a.t ? -1 : 1;
      return b.i - a.i;
    })
    .map((x) => x.row);
}

/** Rows with no verse: by when they were made, then id. */
const byMade = (a, b) => cmp(String(a.record.created ?? ""), String(b.record.created ?? "")) || cmp(a.record.id, b.record.id);

/** Rows in Bible order: those on a verse, then those on none. */
function bibleOrder(rows) {
  const placed = rows.filter((r) => (r.type === "passage" ? onVerse(r.member) : onVerse(r.record)));
  const rest = rows.filter((r) => !placed.includes(r));
  return [...placed.sort(byBible), ...rest.sort(byMade)];
}

const sorted = (records) => [...records].sort((a, b) => byBible({ type: "record", record: a }, { type: "record", record: b }));

/**
 * A rule as the page shows it: whether this code knows what it matches
 * (`known`), what that is (`kind`, with `label` as shown, `color`, or
 * `marker`; `label` null when the label is gone for good: it matches
 * nothing, and the page says the label is gone), the records it brings in
 * (live, matched, not left out), and those left out, each in Bible order.
 */
function ruleInfo(member, live, labels) {
  const none = { member, known: false, kind: null, label: null, color: null, marker: null, gone: false, records: [], leftOut: [] };
  if (!isKnownRule(member)) return none;
  const { kind } = member.match;
  const what = { kind, color: kind === "highlight" ? member.match.color : null, marker: kind === "note" ? member.match.marker : null };
  let label = null;
  if (byLabel(kind)) {
    const group = labels.get(member.match.label);
    if (!group) return { ...none, ...what, known: true, gone: true };
    label = group.label;
  }
  const except = new Set(Array.isArray(member.except) ? member.except : []);
  const all = sorted([...live.values()].filter((r) => matches(member, r, labels)));
  return {
    member,
    known: true,
    ...what,
    label,
    gone: false,
    records: all.filter((r) => !except.has(r.id)),
    leftOut: all.filter((r) => except.has(r.id)),
  };
}

/**
 * Every live record a rule for `match` (ruleMember's argument) would bring
 * in, in Bible order: what "Only the 12 labeled Advent now" adds as items, and
 * what a box for a color or a marker counts.
 */
export function ruleRecords(records, match) {
  const labels = labelIndex(records);
  const rule = ruleMember(match, { id: "probe" });
  return sorted([...liveById(records).values()].filter((r) => matches(rule, r, labels)));
}

/**
 * Every live saved passage carrying the label `labelId` (any id of it), in
 * Bible order; or, with `kind` "footnotePin", every saved footnote.
 */
export const labelRecords = (records, labelId, kind = "savedPassage") => ruleRecords(records, { kind, label: labelId });

/**
 * The rules a record may come in by (Q415): its labels' rules for a saved
 * passage or a saved footnote (one per label it carries, by name, of its own
 * kind), its color's for a highlight, its
 * marker's for a note with one (not a plain note's, which marks nothing),
 * each as ruleMember's argument with its words (`ruleWords`). None for
 * anything else.
 *
 * @returns {{ match: object, words: object }[]}
 */
export function rulesFor(record, records) {
  if (byLabel(record?.kind)) {
    const byId = labelIndex(records);
    const seen = new Set();
    const out = [];
    const { kind } = record;
    for (const id of Array.isArray(record.labels) ? record.labels : []) {
      const group = byId.get(id);
      if (!group || seen.has(group)) continue;
      seen.add(group);
      out.push({ match: { kind, label: group.label.id }, words: ruleWords({ kind, label: group.label }) });
    }
    return out.sort((a, b) => a.words.rule.localeCompare(b.words.rule));
  }
  if (record?.kind === "highlight" && COLORS.includes(record.color)) {
    return [{ match: { kind: "highlight", color: record.color }, words: ruleWords({ kind: "highlight", color: record.color }) }];
  }
  const marker = record?.kind === "note" ? currentMarker(record.marker) : null;
  if (MARKERS.includes(marker) && marker !== "note") {
    return [{ match: { kind: "note", marker }, words: ruleWords({ kind: "note", marker }) }];
  }
  return [];
}

/** The type groups of By type, in order, with what each holds. */
const TYPE_GROUPS = Object.freeze([
  { title: "Sheets", holds: (r) => r.type === "record" && r.record.kind === "sheet" },
  { title: "Passages", holds: (r) => r.type === "passage" },
  { title: "Notes", holds: (r) => r.type === "record" && r.record.kind === "note" },
  { title: "Highlights", holds: (r) => r.type === "record" && r.record.kind === "highlight" },
  { title: "Bookmarks", holds: (r) => r.type === "record" && r.record.kind === "bookmark" },
  { title: "Saved passages", holds: (r) => r.type === "record" && r.record.kind === "savedPassage" },
  { title: "Saved footnotes", holds: (r) => r.type === "record" && r.record.kind === "footnotePin" },
]);

const group = (title) => ({ type: "group", key: `group:${title}`, title });

/**
 * What a collection shows, in an order (its own, `collectionOrder`, unless
 * given):
 *
 *   rows    in order, each one of
 *             { type: "group", key, title }              Sheets, and By type's groups
 *             { type: "heading", key, member, text }     My order only
 *             { type: "text", key, member, html }        My order only (E308)
 *             { type: "passage", key, member, kept? }
 *             { type: "record", key, member, record, rule, kept? }
 *           A record's `member` is its item, or null for a rule's record
 *           not held as one (its key is `rule:<id>`); `rule` is the rule that
 *           brings it in, or null. A row's `key` is what moveRow takes.
 *           `kept` is the text rows kept with a passage or an item (E320),
 *           each with `host`, the row's key, in every order: they are no
 *           rows of their own (`flatKept` puts them after their row).
 *   shown   how many passages and records it shows: a list's count
 *   rules   each rule member as `ruleInfo` reads it, in member order, for the
 *           rule's line ("Every saved passage labeled Advent · 12," `ruleWords`)
 *   hidden  `{ headings, texts }`: how many headings and texts (not kept
 *           with anything) My order shows that this order doesn't; none in
 *           My order (`hiddenWords`)
 *
 * Left out: records not live (in the trash, gone, not synced here), records
 * of kinds a collection can't hold, members of types this code doesn't know,
 * a second item for a record already shown, and headings and texts outside
 * My order, but those kept with what shows.
 * The members themselves are kept.
 */
export function collectionRows(collection, records, { order } = {}) {
  const want = COLLECTION_ORDERS.includes(order) ? order : collectionOrder(collection);
  const live = liveById(records);
  const labels = labelIndex(records);
  const members = Array.isArray(collection?.members) ? collection.members : [];

  const rules = members.filter((m) => m?.type === "rule").map((m) => ruleInfo(m, live, labels));
  const ruleOf = new Map();
  for (const info of rules) for (const r of info.records) if (!ruleOf.has(r.id)) ruleOf.set(r.id, info.member);

  // One passage per collection (E324): an older passage member gives way to an
  // item holding the saved passage on the same verses, which a merge can bring.
  const savedItems = members.filter(isItem).map((m) => live.get(m.recordId)).filter((r) => r?.kind === "savedPassage");
  const seen = new Set();
  const own = [];
  for (const m of members) {
    if (!isObject(m) || typeof m.id !== "string") continue;
    if (m.type === "heading" && typeof m.text === "string") own.push({ type: "heading", key: m.id, member: m, text: m.text });
    else if (m.type === "text" && typeof m.html === "string") own.push({ type: "text", key: m.id, member: m, html: m.html });
    else if (m.type === "passage" && onVerse(m)) {
      if (!savedItems.some((r) => sameVerses(r, m))) own.push({ type: "passage", key: m.id, member: m });
    }
    else if (isItem(m)) {
      const r = live.get(m.recordId);
      if (!r || !ITEM_KINDS.includes(r.kind) || seen.has(r.id)) continue;
      seen.add(r.id);
      own.push({ type: "record", key: m.id, member: m, record: r, rule: ruleOf.get(r.id) ?? null });
    }
  }
  // A text kept with a passage or an item shown here goes with that row (E320).
  const hosts = new Map(own.filter((r) => r.member && canKeepTexts(r.member)).map((r) => [r.member.id, r]));
  const loose = [];
  for (const r of own) {
    const host = r.type === "text" && r.member.with !== r.member.id ? hosts.get(r.member.with) : undefined;
    if (host) (host.kept ??= []).push({ ...r, host: host.key });
    else loose.push(r);
  }
  const tail = [];
  for (const info of rules) {
    for (const r of info.records) {
      if (seen.has(r.id)) continue;
      seen.add(r.id);
      tail.push({ type: "record", key: `rule:${r.id}`, member: null, record: r, rule: info.member });
    }
  }

  const entries = [...loose.filter((r) => r.type !== "heading" && r.type !== "text"), ...tail];
  let rows;
  if (want === "mine") {
    rows = [...loose, ...bibleOrder(tail)];
  } else if (want === "newest") {
    rows = newestFirst(entries);
  } else if (want === "type") {
    rows = TYPE_GROUPS.flatMap(({ title, holds }) => {
      const mine = entries.filter(holds);
      if (!mine.length) return [];
      return [group(title), ...(title === "Sheets" ? mine : bibleOrder(mine))];
    });
  } else {
    const sheets = entries.filter((r) => r.type === "record" && r.record.kind === "sheet");
    rows = [...(sheets.length ? [group("Sheets"), ...sheets] : []), ...bibleOrder(entries.filter((r) => !sheets.includes(r)))];
  }
  const hidden =
    want === "mine"
      ? { headings: 0, texts: 0 }
      : { headings: loose.filter((r) => r.type === "heading").length, texts: loose.filter((r) => r.type === "text").length };
  return { order: want, rows, shown: entries.length, rules, hidden };
}

/** Rows with each row's kept texts (E320) right after it, as rows of their own: for a list that draws them so. */
export const flatKept = (rows) => (Array.isArray(rows) ? rows : []).flatMap((r) => (r?.kept?.length ? [r, ...r.kept] : [r]));

/** How many passages and records a collection shows, for a list ("Advent series · 12"). */
export function collectionCount(collection, records) {
  return collectionRows(collection, records, { order: "bible" }).shown;
}

/**
 * The collection's members in My order as the Markdown copy lists them: a
 * heading's text, a text's words (its html; none when empty), a passage, a
 * record (live, of a kind a collection holds, once), and a rule as what it
 * matches (ruleInfo's `kind`, `label`, `color`, `marker`; `gone` when its
 * label was deleted). Nothing else, and a rule's records are not listed one
 * by one.
 *
 * @returns {({ type: "heading", text: string } | { type: "text", html: string } | { type: "passage", member: object }
 *   | { type: "record", record: object }
 *   | { type: "rule", kind: string, label: object | null, color: string | null, marker: string | null, gone: boolean })[]}
 */
export function collectionOutline(collection, records) {
  const live = liveById(records);
  const labels = labelIndex(records);
  const seen = new Set();
  const out = [];
  for (const m of Array.isArray(collection?.members) ? collection.members : []) {
    if (!isObject(m)) continue;
    if (m.type === "heading" && typeof m.text === "string" && m.text.trim()) out.push({ type: "heading", text: m.text });
    else if (m.type === "text" && typeof m.html === "string" && m.html) out.push({ type: "text", html: m.html });
    else if (m.type === "passage" && onVerse(m)) out.push({ type: "passage", member: m });
    else if (isItem(m)) {
      const r = live.get(m.recordId);
      if (!r || !ITEM_KINDS.includes(r.kind) || seen.has(r.id)) continue;
      seen.add(r.id);
      out.push({ type: "record", record: r });
    } else if (isKnownRule(m)) {
      const { kind, label, color, marker, gone } = ruleInfo(m, live, labels);
      out.push({ type: "rule", kind, label, color, marker, gone });
    }
  }
  return out;
}

/* ── Ways in ─────────────────────────────────────────────────────────── */

/**
 * Every collection that can take something: the reader's own (none a newer
 * format made, none already full), changed last first, then by name. "All
 * collections…" lists them all. "Used most recently" is read from `modified`,
 * as Add to sheet's is: an add writes the collection, so no key is kept.
 *
 * @returns {{ id: string, name: string, modified: string | null }[]}
 */
export function addableCollections(records) {
  return (records ?? [])
    .filter((r) => r?.kind === "collection" && canEdit(r) && Array.isArray(r.members) && r.members.length < COLLECTION_LIMITS.members)
    .sort(
      (a, b) =>
        String(b.modified ?? "").localeCompare(String(a.modified ?? "")) ||
        collectionName(a).localeCompare(collectionName(b)) ||
        cmp(a.id, b.id),
    )
    .map((c) => ({ id: c.id, name: collectionName(c), modified: c.modified ?? null }));
}

/** The flyout's collections: `addableCollections`' first `max`. */
export function addMenuCollections(records, max = ADD_MENU_COLLECTIONS) {
  return addableCollections(records)
    .slice(0, max)
    .map(({ id, name }) => ({ id, name }));
}

/** Whether the flyout ends in "All collections…": only when it can't list them all. */
export function needsAllCollections(collections, max = ADD_MENU_COLLECTIONS) {
  return (collections?.length ?? 0) > max;
}

/**
 * The collections that hold a verse, for This verse's Collections line: as a
 * passage covering it, or through a record on it (an item, or a rule's
 * record). A sheet holds no verse here. By name, then id.
 *
 * @param {object[]} records
 * @param {{ bookKey: string, chapter: number, verse: number }} where
 * @returns {{ id: string, name: string }[]}
 */
export function collectionsHolding(records, { bookKey, chapter, verse }) {
  const live = liveById(records);
  const labels = labelIndex(records);
  const covers = (x) =>
    x?.bookKey === bookKey &&
    x.chapter === chapter &&
    Number.isInteger(x.verse) &&
    x.verse <= verse &&
    verse <= (Number.isInteger(x.endVerse) ? x.endVerse : x.verse);
  const out = [];
  for (const c of live.values()) {
    if (c.kind !== "collection" || !Array.isArray(c.members)) continue;
    const holds = c.members.some((m) => {
      if (m?.type === "passage") return covers(m);
      if (isItem(m)) {
        const r = live.get(m.recordId);
        return Boolean(r) && r.kind !== "sheet" && ITEM_KINDS.includes(r.kind) && covers(r);
      }
      return isKnownRule(m) && ruleInfo(m, live, labels).records.some(covers);
    });
    if (holds) out.push({ id: c.id, name: collectionName(c) });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }) || cmp(a.id, b.id));
}
