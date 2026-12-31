// src/lib/desk-collection-format.mjs
//
// The collection record (kind 12) as STUDY-DESK-FORMAT.md, "Collections (kind
// 12)", defines it: the limits, the member types, the orders, and the check a
// collection must pass before it is saved (validateCollection). Pure: no DOM,
// no storage, no clock. Making and changing a collection, and showing one, is
// desk-collections.mjs.
//
// Decisions behind it (STUDY-DESK.md, D13, and its order of work; BVJ,
// 2026-11-18):
//   - Kept as the sheet's format is (desk-sheet-format.mjs): a member of a type
//     this code doesn't know, a rule whose `match` names a kind or a field it
//     doesn't know, and an `order` it doesn't know are all kept and never
//     refused (principle 6). Only what this code reads is checked.
//   - Limits: 1,000 members and 512 KB as JSON, a sheet's size. The format
//     first proposed 256 KB, but a passage carries its verses' words
//     (`verseCopy`), so a thousand one-verse passages need about 400 KB.
//   - A passage is whole verses (BVJ, 2026-11-18): this code never writes a
//     `quote` on one. A passage that arrives with one keeps it untouched, as a
//     field this code doesn't read, and is shown as whole verses.

import { passageVerseProblems, sanitizeSheetHtml } from "./desk-sheet-format.mjs";

/**
 * What a rule may match, and the field naming which (D13; STUDY-DESK-FORMAT.md,
 * kind 12): every saved passage carrying a label (every bookmark until E324,
 * 2026-12-12; an old bookmark rule reads as a saved passage's, migrateRecord),
 * since BVJ's answer to Q415 (2026-12-01) every highlight of a color and
 * every note with a marker, and since E324's part C (BVJ, 2026-12-12: “One
 * rule per kind”) every saved footnote carrying a label. A kind or a value
 * this code doesn't know is kept and matches nothing.
 */
export const RULE_MATCHES = Object.freeze({ savedPassage: "label", footnotePin: "label", highlight: "color", note: "marker" });

/**
 * The version of the collection section of the format this code writes. 2
 * since collections merge member by member (BVJ, 2026-12-04): a client that
 * knows only 1 shows a collection of 2 and doesn't edit it, so it can't take
 * members out without putting their ids on `removed`, or arrange without
 * moving `editedAt`.
 */
export const COLLECTION_FORMAT = 2;

/**
 * How many member ids `removed` keeps, the oldest dropped first: the member
 * limit, so a copy that missed a whole collection's worth of removals is the
 * only one that can bring one back. About 39 KB at most, inside the 512 KB.
 */
export const REMOVED_LIMIT = 1000;

/** `bytes` is the collection as JSON; the text limits count characters (code points). */
export const COLLECTION_LIMITS = Object.freeze({
  bytes: 524288,
  members: 1000,
  name: 200,
  description: 1000,
  heading: 200,
  text: 10000,
});

export const MEMBER_TYPES = Object.freeze(["item", "passage", "rule", "heading", "text"]);

/** The words a text member too long to keep is refused with. */
export const TEXT_TOO_LONG = `a text is at most ${COLLECTION_LIMITS.text.toLocaleString("en-US")} characters`;

/**
 * A text member's words in the form the format keeps (E308; BVJ, 2026-12-08):
 * the sheet's formatted text (sanitizeSheetHtml) narrowed to paragraphs, line
 * breaks, bold, italics and underline, with no attributes. A heading, a list
 * item or a quotation becomes a paragraph, and a link, a style, a strikeout or
 * a raised letter keeps only its words. Blank lines at its start and end go
 * (an editor leaves one), and words of only spaces are none. Idempotent; ""
 * for nothing.
 *
 * @param {unknown} html
 * @returns {string}
 */
export function collectionTextHtml(html) {
  const clean = sanitizeSheetHtml(html);
  if (!clean) return "";
  const narrowed = clean
    .replace(/<\/?(?:ul|ol|blockquote)>/g, "")
    .replace(/<hr>/g, "")
    .replace(/<(?:h2|h3|li|p)(?: [^>]*)?>/g, "<p>")
    .replace(/<\/(?:h2|h3|li)>/g, "</p>")
    .replace(/<\/?(?:a|span|s|sup|sub)(?: [^>]*)?>/g, "");
  const out = sanitizeSheetHtml(narrowed).replace(/^(?:<p>(?:<br>)+<\/p>)+|(?:<p>(?:<br>)+<\/p>)+$/g, "");
  return collectionTextWords(out).trim() ? out : "";
}

/** The plain words of a text member's html: its paragraphs and line breaks as line breaks. */
export function collectionTextWords(html) {
  return String(html ?? "")
    .replace(/<br>/g, "\n")
    .replace(/<\/p>(?=.)/g, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

/**
 * How the reader has chosen to see a collection: Bible order (what an absent
 * `order` means), by type (grouped as Sheets, Passages, Notes, Highlights,
 * Bookmarks, Saved passages, and Saved footnotes, each in Bible order), the reader's own
 * order (what a new collection starts in since E320), or newest first, by
 * when each thing was added (`added`; E320, BDR's ask of 2026-12-10). Only
 * "mine" shows the members as `members` lists them, headings and texts with
 * them; the other three are worked out for display and never rewrite them.
 */
export const COLLECTION_ORDERS = Object.freeze(["bible", "type", "mine", "newest"]);

/** A collection's order as this code shows it: an absent or unknown one is Bible order (and kept as it is). */
export function collectionOrder(collection) {
  return COLLECTION_ORDERS.includes(collection?.order) ? collection.order : "bible";
}

/** The size limit's words, which `collectionTooBig` recognizes. */
export const TOO_BIG = `a collection is at most ${COLLECTION_LIMITS.bytes / 1024} KB`;
/** The member limit's words, which `collectionTooBig` recognizes too. */
export const TOO_MANY = `a collection holds at most ${COLLECTION_LIMITS.members} members`;

/** Whether an error is a collection's size or member limit refusing a change. */
export function collectionTooBig(error) {
  const message = String(error?.message ?? "");
  return message.includes(TOO_BIG) || message.includes(TOO_MANY);
}

/** The length of a string in characters (code points), as a reader counts them. */
const chars = (s) => Array.from(s).length;
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const nonEmpty = (v) => typeof v === "string" && v.length > 0;
/** Whether a value is an ISO 8601 UTC time, ending `Z`, as the format's times are. */
export const isUtcTime = (v) => typeof v === "string" && /Z$/.test(v) && !Number.isNaN(Date.parse(v));

/* ── Kept together (E320) ────────────────────────────────────────────── */
//
// A text may be kept with a passage or an item (its `with`, the member's id;
// E320, BVJ, 2026-12-10): it shows right under that member in every order,
// and moves with it in My order. In `members` it stands right after its
// member, after any text kept with it before, so a client that doesn't know
// `with` still shows it under its member in My order. Every change the
// website writes keeps them so (collectionStamps); a `with` naming no
// passage or item of the collection reads as none.

/** Whether a member can have texts kept with it: a passage or an item. */
export const canKeepTexts = (m) => isObject(m) && nonEmpty(m.id) && (m.type === "item" || m.type === "passage");

/**
 * The members with each kept text moved to right after its member, in the
 * order the texts stood; the very list given when it is so already.
 */
export function keepTogether(members) {
  if (!Array.isArray(members)) return members;
  const hosts = new Set(members.filter(canKeepTexts).map((m) => m.id));
  const kept = new Map();
  for (const m of members) {
    if (!isObject(m) || m.type !== "text" || !hosts.has(m.with) || m.with === m.id) continue;
    if (!kept.has(m.with)) kept.set(m.with, []);
    kept.get(m.with).push(m);
  }
  if (!kept.size) return members;
  const moving = new Set([...kept.values()].flat());
  const out = [];
  for (const m of members) {
    if (moving.has(m)) continue;
    out.push(m);
    if (isObject(m) && kept.has(m.id)) out.push(...kept.get(m.id));
  }
  return out.every((m, i) => m === members[i]) ? members : out;
}

/**
 * The members with `added` (when the member was put in the collection; E320)
 * on every one of a type this code knows that is new in this change and has
 * none: a member put back keeps the time it had. The very list given when
 * none needs it.
 */
function stampAdded(before, after, at) {
  if (!Array.isArray(after)) return after;
  const had = new Set(memberIds(before));
  let changed = false;
  const out = after.map((m) => {
    if (!isObject(m) || !nonEmpty(m.id) || had.has(m.id) || !MEMBER_TYPES.includes(m.type) || isUtcTime(m.added)) return m;
    changed = true;
    return { ...m, added: at };
  });
  return changed ? out : after;
}

/* ── What a change leaves for the merge (collectionFormat 2) ─────────── */
//
// Two copies of a collection merge member by member (STUDY-DESK-FORMAT.md,
// kind 12, "When two copies meet"; BVJ, 2026-12-04): every member of both,
// less the ids either copy lists in `removed`, with everything else from the
// copy whose `editedAt` is later. So every change records two things: the
// ids of the members it took out, and whether it changed the collection
// itself (its description, order, arrangement, headings, or texts) rather
// than only what it holds. The name has a clock of its own, `namedAt`
// (BDR's ask 5 of 2026-12-09; BVJ, 2026-12-10), so a rename on a phone never
// counts as arranging and an arrangement never as renaming. editRecord calls collectionStamps for every
// change to a collection; nothing else needs to.

/** The ids of a list of members, in order, leaving out a member with none. */
export const memberIds = (members) => (Array.isArray(members) ? members.filter(isObject).map((m) => m.id).filter(nonEmpty) : []);

/**
 * `list` with the ids of `more` after it, each id once, cut to REMOVED_LIMIT
 * by dropping the oldest (those first in the list).
 */
export function addRemoved(list, more) {
  const out = (Array.isArray(list) ? list : []).filter(nonEmpty);
  const seen = new Set(out);
  for (const id of more ?? []) {
    if (!nonEmpty(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out.length > REMOVED_LIMIT ? out.slice(out.length - REMOVED_LIMIT) : out;
}

/** A field compared as JSON, an absent one and `null` alike. */
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/**
 * Whether going from `prev` to `next` changed the collection itself, which
 * moves its `editedAt`: its description, order or `arranged` (the name has
 * its own clock, `namedAt`); a heading
 * or a text added, taken out or reworded (when two copies meet, a member both
 * hold is the leading copy's, so rewording a text must lead); or its
 * arrangement, which is the order of the
 * members both hold, and a member put anywhere but after all of them (a
 * highlight's new piece beside it, a record brought back to its place). A
 * member added at the end, a member taken out, and a rule's `except` are what
 * it holds, and move nothing.
 *
 * `replaced` maps the id of a new member to the id of the member whose place
 * it took in the same change (the highlight carry: a member naming a
 * highlight that changed id is replaced, not re-pointed; BDR, 2026-12-09).
 * Such a member is read as the one it replaced, so taking the same place
 * arranges nothing, while the old id still goes on `removed`
 * (collectionStamps compares the real ids).
 */
export function collectionEdited(prev, next, { replaced } = {}) {
  for (const f of ["description", "order", "arranged"]) {
    if (!same(prev?.[f], next?.[f])) return true;
  }
  // A text's words and the member it is kept with (E320); a kept text whose
  // member was replaced in this change reads as kept with the one replaced.
  const headings = (c, map) =>
    (Array.isArray(c?.members) ? c.members : [])
      .filter((m) => isObject(m) && (m.type === "heading" || m.type === "text"))
      .map((m) => (m.type === "heading" ? [m.id, m.text] : [m.id, m.html, (map?.get(m.with) ?? m.with) ?? null]));
  if (!same(headings(prev), headings(next, replaced))) return true;
  const before = memberIds(prev?.members);
  const after = memberIds(next?.members).map((id) => replaced?.get(id) ?? id);
  const had = new Set(before);
  const has = new Set(after);
  const kept = (ids, other) => ids.filter((id) => other.has(id));
  if (!same(kept(before, has), kept(after, had))) return true;
  // A new member before one it already held is an arrangement too.
  const firstNew = after.findIndex((id) => !had.has(id));
  return firstNew >= 0 && after.slice(firstNew).some((id) => had.has(id));
}

/**
 * The fields a change to a collection writes besides `modified` (editRecord
 * spreads them in): `collectionFormat` as this code writes it; `removed` with
 * the ids of the members the change took out (left absent while there are
 * none); and `editedAt`, the change's own time when it changed the collection
 * itself (`collectionEdited`), else the time it had, which is its `modified`
 * for a collection written before the field; and `namedAt`, the change's time
 * when it renamed the collection, else the time it had (`namedTime`), so a
 * collection written before the field gains it on its next change, read as
 * it was read before: the website writes it on every change, or an
 * arrangement made here, moving `editedAt`, would read as a newer name.
 * And `members`, when the change needs them reshaped (E320): `added` on each
 * new member with none, and each kept text right after its member
 * (`keepTogether`), the reshaped list being what `editedAt` is judged on.
 *
 * @param {object} prev the collection before the change
 * @param {object} next the collection after it, before these fields
 * @param {string} at the change's `modified`
 * @param {{ replaced?: Map<string, string> }} [opts] new members that took
 *   another's place, by id (collectionEdited)
 */
export function collectionStamps(prev, next, at, { replaced } = {}) {
  const members = keepTogether(stampAdded(prev?.members, next?.members, at));
  const shaped = members === next?.members ? next : { ...next, members };
  const has = new Set(memberIds(shaped?.members));
  const gone = memberIds(prev?.members).filter((id) => !has.has(id));
  const out = { collectionFormat: COLLECTION_FORMAT };
  if (members !== next?.members) out.members = members;
  if (gone.length || Array.isArray(next?.removed)) out.removed = addRemoved(next?.removed, gone);
  out.editedAt = collectionEdited(prev, shaped, { replaced }) ? at : editedTime(prev);
  out.namedAt = same(prev?.name, next?.name) ? namedTime(prev) : at;
  return out;
}

/** When a collection itself last changed: its `editedAt`, or for one written before the field, its `modified`. */
export function editedTime(c) {
  return typeof c?.editedAt === "string" && !Number.isNaN(Date.parse(c.editedAt)) ? c.editedAt : c?.modified;
}

/** When a collection's name was last set: its `namedAt`, or for one written before the field, `editedTime`. */
export function namedTime(c) {
  return typeof c?.namedAt === "string" && !Number.isNaN(Date.parse(c.namedAt)) ? c.namedAt : editedTime(c);
}

/* ── Checking a collection ───────────────────────────────────────────── */

/** A place's three ids, each an id, null or absent (E201). */
const placeId = (v) => v == null || nonEmpty(v);
const placesOk = (at) =>
  isObject(at) && Object.values(at).every((p) => isObject(p) && placeId(p.memberId) && placeId(p.after) && placeId(p.before));

function jsonBytes(r) {
  try {
    return new TextEncoder().encode(JSON.stringify(r)).length;
  } catch {
    return Infinity;
  }
}

/**
 * Problems with a collection's own fields and members, as plain sentences;
 * empty when there are none. validateRecord calls it for a collection once
 * the fields every record carries have passed. A member of a type this code
 * doesn't know is checked only for its `id` and `type`, and a rule's `match`
 * only when it names a kind this code knows (principle 6).
 *
 * @param {object} r a record of kind "collection"
 * @returns {string[]}
 */
export function validateCollection(r) {
  const problems = [];
  const need = (ok, msg) => ok || problems.push(msg);

  need(Number.isInteger(r?.collectionFormat) && r.collectionFormat >= 1, "collectionFormat is not a positive integer");
  // Too big is reason enough to refuse it, so its members aren't checked one
  // by one to find more (as a sheet's aren't, BA67).
  if (jsonBytes(r) > COLLECTION_LIMITS.bytes) {
    problems.push(TOO_BIG);
    return problems;
  }
  need(
    nonEmpty(r?.name) && chars(r.name) <= COLLECTION_LIMITS.name,
    `name is not text of 1 to ${COLLECTION_LIMITS.name} characters`,
  );
  need(
    r?.description == null || (typeof r.description === "string" && chars(r.description) <= COLLECTION_LIMITS.description),
    `description is not text of at most ${COLLECTION_LIMITS.description} characters`,
  );
  // An order this code doesn't know is kept, and shown as Bible order.
  need(r?.order == null || typeof r.order === "string", "order is not text");
  need(r?.arranged == null || typeof r.arranged === "boolean", "arranged is not true or false");
  // collectionFormat 2's two fields for the merge. A list past REMOVED_LIMIT is
  // kept as it is (the merge cuts it), so only its form is checked.
  need(r?.removed == null || (Array.isArray(r.removed) && r.removed.every(nonEmpty)), "removed is not a list of IDs");
  need(
    r?.editedAt == null || (typeof r.editedAt === "string" && /Z$/.test(r.editedAt) && !Number.isNaN(Date.parse(r.editedAt))),
    "editedAt is not an ISO 8601 UTC time",
  );
  need(
    r?.namedAt == null || (typeof r.namedAt === "string" && /Z$/.test(r.namedAt) && !Number.isNaN(Date.parse(r.namedAt))),
    "namedAt is not an ISO 8601 UTC time",
  );

  if (!Array.isArray(r?.members)) {
    problems.push("members is not a list");
    return problems;
  }
  if (r.members.length > COLLECTION_LIMITS.members) problems.push(TOO_MANY);

  const ids = new Set();
  r.members.forEach((m, i) => {
    const at = `Member ${i + 1}`;
    if (!isObject(m)) return problems.push(`${at} is not an object`);
    if (!nonEmpty(m.id)) problems.push(`${at} has no id`);
    else if (ids.has(m.id)) problems.push(`${at} repeats the id of another member`);
    else ids.add(m.id);
    if (!nonEmpty(m.type)) return problems.push(`${at} has no type`);
    if (!MEMBER_TYPES.includes(m.type)) return;

    const here = `${at} (${m.type})`;
    const check = (ok, msg) => ok || problems.push(`${here}: ${msg}`);
    check(m.added == null || isUtcTime(m.added), "added is not an ISO 8601 UTC time");
    switch (m.type) {
      case "item":
        check(nonEmpty(m.recordId), "recordId is empty");
        break;
      case "passage":
        // Whole verses: a `quote` that arrives on one is kept and not read.
        problems.push(...passageVerseProblems(m, here));
        break;
      case "rule":
        if (!isObject(m.match)) {
          check(false, "match is not an object");
          break;
        }
        // A match of a kind this code doesn't know is kept, and matches nothing here.
        if (typeof m.match.kind === "string" && Object.hasOwn(RULE_MATCHES, m.match.kind)) {
          const field = RULE_MATCHES[m.match.kind];
          check(nonEmpty(m.match[field]), `match.${field} is empty`);
          check(Array.isArray(m.except) && m.except.every((id) => typeof id === "string"), "except is not a list of IDs");
          check(m.exceptAt == null || placesOk(m.exceptAt), "exceptAt is not a map of places");
        }
        break;
      case "heading":
        check(typeof m.text === "string" && chars(m.text) <= COLLECTION_LIMITS.heading, `text is not text of at most ${COLLECTION_LIMITS.heading} characters`);
        break;
      case "text":
        check(typeof m.html === "string" && chars(m.html) <= COLLECTION_LIMITS.text, `html is not text of at most ${COLLECTION_LIMITS.text} characters`);
        check(typeof m.html !== "string" || collectionTextHtml(m.html) === m.html, "html is not in a text member's form");
        // A `with` naming no passage or item here reads as none (E320).
        check(m.with == null || nonEmpty(m.with), "with is not a member's id");
        break;
      default:
        break;
    }
  });
  return problems;
}
