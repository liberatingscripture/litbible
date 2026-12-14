// src/lib/desk-saved-passages.mjs
//
// Saved passages (format kind 13, `savedPassage`; STUDY-DESK-FORMAT.md,
// "The kinds," kind 13, and "Saved passages (kind 13) and bookmarks that
// move"; STUDY-DESK-FIXES.md E324). A saved passage is a verse or verses of one chapter the reader saved
// to come back to, which stays where it was saved, with the reader's labels.
// It is what a bookmark that stayed put was until BVJ split the two
// (2026-12-12): “In this change, they would be two completely unrelated
// things.”
//
// The rules here:
//   - Save always saves to the Notebook, and never asks for anything first
//     (BVJ: “It shouldn't require picking a collection to use this”): the
//     menu's Save offers labels (and, from Collections' build, collections)
//     and saves with nothing picked.
//   - Saved passages may overlap (BVJ: “Yes, allow overlap”), but two on
//     exactly the same verses are one too many: Save on verses saved already
//     changes that one, and the menu offers Unsave there (`savedOn` in
//     desk-store-core.mjs).
//   - Its labels are chosen as the bookmark window chose them (Q415): a box
//     for each label, ticked where the record has it, and new names made in
//     the same write. One `store.change` writes the labels made and the saved
//     passage, so one undo takes back both.
//
// Pure: no DOM, no store of its own. A plan resolves to `{ plan, problem,
// record, made }`: `plan` is what to write (null for nothing), `problem` a
// plain sentence when the save was refused, `record` the saved passage as it
// will be (or is), and `made` whether it is new; once the labels are read,
// `labelIds` maps each box's key to its label's id and `labelsMade` holds the
// labels the write makes, for a window that sets collections' rules by label.

import { BOOKS, bookKeyToLabel } from "../data/books.js";
import { verseCount } from "../data/verse-counts.js";
import { canEdit, createRecord, editRecord } from "./desk-records.mjs";
import { chooseLabels, findLabel, labelMap, planCreateLabel } from "./desk-labels.mjs";
import { planSaveTo } from "./desk-collections.mjs";
import { planLabelRules, rulesSaid } from "./desk-label-rules.mjs";
import { planDelete, planWrite, recordReference, savedOn } from "./desk-store-core.mjs";

/** Said when the saved passage being changed is no longer in the notebook. */
export const SAVED_GONE = "That saved passage has been deleted.";

/** Said when a newer version of the Study Desk wrote it. */
export const SAVED_NEWER = "That saved passage was made by a newer version and can’t be changed here.";

/** Said when the verses typed for a saved passage aren't a passage. */
export const NOT_A_PASSAGE = "That isn’t a passage in the New Testament. Try John 3:16–18.";

/** Said when the verses a saved passage is moved to are saved already. */
export function savedAlreadyWords(place) {
  return `${recordReference(place)} is saved already.`;
}

const refused = (problem) => ({ plan: null, problem, record: null, made: false });

/**
 * The verses a saved passage holds, from a reference as the search box reads
 * one (`parseReference` in search-core.js: { bookKey, chapter, verse,
 * rangeEnd }), as `{ place, problem }`. A chapter alone is all of it. A
 * verse past the chapter's last is refused, and a range's end past it is
 * brought back to the last verse.
 */
export function passagePlace(ref) {
  const bookKey = ref?.bookKey;
  if (typeof bookKey !== "string" || !Object.hasOwn(BOOKS, bookKey)) return { place: null, problem: NOT_A_PASSAGE };
  const book = bookKeyToLabel(bookKey);
  const chapter = ref.chapter;
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > BOOKS[bookKey]) {
    const n = BOOKS[bookKey];
    return { place: null, problem: `${book} has ${n} chapter${n === 1 ? "" : "s"}.` };
  }
  const last = verseCount(bookKey, chapter);
  const verse = ref.verse ?? 1;
  if (!Number.isInteger(verse) || verse < 1 || verse > last) {
    return { place: null, problem: `${book} ${chapter} has ${last} verses.` };
  }
  const end = ref.verse == null ? last : Math.min(Number.isInteger(ref.rangeEnd) && ref.rangeEnd > verse ? ref.rangeEnd : verse, last);
  return { place: { bookKey, chapter, verse, endVerse: end }, problem: null };
}

/**
 * The labels a window's boxes choose, inside the write's transaction: the
 * labels typed there made (or taken, when another tab made one of that name
 * meanwhile), and what to tick and untick on the record. A label deleted
 * meanwhile isn't put back on. Each of `labels` is `{ key, id, name, was, on
 * }`: `id` null for a name typed in the window, `was` whether the record had
 * it when the window opened, so only what the reader changed is written, over
 * the labels the record holds then.
 *
 * @returns {{ made: object[], idOf: Map<string, string>, labels: { on: string[], off: string[] } | null }}
 */
export function labelChoice(records, labels, stamp) {
  const made = [];
  const idOf = new Map();
  const on = [];
  const off = [];
  const live = labelMap(records);
  // A label is a record of its own: the stamp's id, if any, is the saved passage's.
  const { id: _id, ...ctx } = stamp ?? {};
  for (const l of labels ?? []) {
    if (l.id) idOf.set(l.key, l.id);
    else if (l.on) {
      const there = findLabel([...records, ...made], l.name);
      const fresh = there ? null : planCreateLabel([...records, ...made], l.name, ctx);
      if (fresh?.ok) made.push(fresh.label);
      const id = there?.id ?? (fresh?.ok ? fresh.label.id : null);
      if (id) idOf.set(l.key, id);
    }
    if (l.on === l.was) continue;
    const id = idOf.get(l.key);
    if (!id) continue;
    if (!l.on) off.push(id);
    else if (!l.id || live.has(id)) on.push(id);
  }
  return { made, idOf, labels: on.length || off.length ? { on, off } : null };
}

const samePassage = (a, b) =>
  a.bookKey === b.bookKey && a.chapter === b.chapter && a.verse === b.verse && (a.endVerse ?? a.verse) === (b.endVerse ?? b.verse);

/**
 * Save a passage, or change a saved one, in one write. `ask` is:
 *   - `id`: the saved passage being changed, or null for a new one;
 *   - `place`: its verses, `{ bookKey, chapter, verse, endVerse }` for a new
 *     one, or for a change a reference as `passagePlace` reads one, sent only
 *     when the reader changed the verses;
 *   - `labels`: the window's label boxes (`labelChoice`).
 * A new one on verses saved already (another tab saved them meanwhile)
 * changes that one instead, so a second is never made. Refused when the one
 * being changed is gone, or would move onto verses saved already. Nothing
 * changed writes nothing.
 *
 * @param {{ get: (id: string) => Promise<object>, all: () => Promise<object[]> }} reads
 * @param {{ now: string, client?: string, contentVersion?: string, id?: string }} stamp
 */
export async function planSaveChoices({ get, all }, ask, stamp) {
  const records = await all();
  let current = null;
  if (ask.id) {
    current = await get(ask.id);
    if (!current || current.kind !== "savedPassage") return refused(SAVED_GONE);
    if (!canEdit(current)) return refused(SAVED_NEWER);
  }
  let place = null;
  if (ask.place != null) {
    if (current) {
      const read = passagePlace(ask.place);
      if (read.problem) return refused(read.problem);
      place = read.place;
    } else place = { bookKey: ask.place.bookKey, chapter: ask.place.chapter, verse: ask.place.verse, endVerse: ask.place.endVerse ?? ask.place.verse };
  }
  if (!current && !place) return refused(NOT_A_PASSAGE);
  const choice = labelChoice(records, ask.labels, stamp);
  if (!current) {
    current = savedOn(records, place).find(canEdit) ?? null;
    if (!current) {
      const labels = choice.labels ? chooseLabels([], [...records, ...choice.made], choice.labels) ?? [] : [];
      const { id, ...ctx } = stamp;
      const record = createRecord("savedPassage", { ...place, labels }, { ...ctx, ...(id ? { id } : {}) });
      return { plan: planWrite({ put: [...choice.made, record], remove: [] }), problem: null, record, made: true, labelIds: choice.idOf, labelsMade: choice.made };
    }
    place = null;
  }
  const fields = {};
  if (place && !samePassage(current, place)) {
    if (savedOn(records, place).some((r) => r.id !== current.id)) return refused(savedAlreadyWords(place));
    Object.assign(fields, place);
    if (stamp?.contentVersion) fields.contentVersion = stamp.contentVersion;
  }
  if (choice.labels) {
    const labels = chooseLabels(current.labels, [...records, ...choice.made], choice.labels);
    if (labels) fields.labels = labels;
  }
  if (!Object.keys(fields).length && !choice.made.length) {
    return { plan: null, problem: null, record: current, made: false, labelIds: choice.idOf, labelsMade: [] };
  }
  const record = Object.keys(fields).length ? editRecord(current, fields, stamp) : current;
  const put = [...choice.made, ...(record === current ? [] : [record])];
  return { plan: planWrite({ put, remove: [] }), problem: null, record, made: false, labelIds: choice.idOf, labelsMade: choice.made };
}

/**
 * Unsave a passage: it and any copy a sync brought onto exactly the same
 * verses go to the trash, each through its trash record. Null when it is
 * gone already. `trash` lists the trash records.
 */
export function planUnsave(records, id, ctx) {
  const record = (records ?? []).find((r) => r?.id === id && r.kind === "savedPassage");
  if (!record) return null;
  const plans = savedOn(records, record).map((r) => planDelete(r, ctx));
  return {
    put: plans.flatMap((p) => p.put),
    remove: plans.flatMap((p) => p.remove),
    trash: plans.map((p) => p.trash),
  };
}

/** `list` with each of `puts` in the place of the record of its id. */
const swapIn = (list, puts) => {
  const ids = new Set(puts.map((r) => r.id));
  return [...list.filter((r) => !ids.has(r?.id)), ...puts];
};

/**
 * Save's whole write (E324): the saved passage and its labels
 * (`planSaveChoices`), the labels' collection rules (`planLabelRules`, each
 * of `rules` a box changed under a label), and the collections ticked and
 * unticked (`planSaveTo`, each of `picks` `{ collectionId, on, before? }`,
 * and `fresh`, new collections by name), each planned over the notebook as
 * the one before leaves it, so one `store.change` writes it all and one undo
 * takes it all back. The menu's Save and the Save window both write through
 * it. Resolves to planSaveChoices's result with `plan` the whole write,
 * `rules` and `collections` the collections changed (for `saveWords`), or a
 * `problem` when anything refused, and then nothing is written.
 */
export async function planSaveAll({ get, all }, ask, stamp, also = {}) {
  let read = null;
  const reads = { get, all: async () => (read ??= await all()) };
  const outcome = await planSaveChoices(reads, ask, stamp);
  return planSaveAlso(reads, outcome, stamp, also);
}

/**
 * What Save writes beside the saved record (`outcome`, planSaveChoices's or a
 * saved footnote's, desk-saved-footnotes.mjs): its labels' rules
 * (`planLabelRules`) and the collections ticked and unticked (`planSaveTo`),
 * planned over the notebook as `outcome` leaves it. `reads.all` must give the
 * same read every time (planSaveAll's).
 */
export async function planSaveAlso(reads, outcome, stamp, { rules = [], picks = [], fresh = [] } = {}) {
  const quiet = { rules: [], collections: [] };
  if (outcome.problem || (!rules.length && !picks.length && !fresh.length)) return { ...outcome, ...quiet };
  let after = swapIn(await reads.all(), [outcome.record, ...outcome.labelsMade]);
  const ruled = rules.length ? planLabelRules(after, rules, outcome.labelIds, stamp) : { put: [], changed: [], refused: null };
  if (ruled.refused) return { ...refused(ruled.refused), ...quiet };
  after = swapIn(after, ruled.put);
  const into = planSaveTo(after, outcome.record.id, picks, stamp, { fresh });
  if (into.refused) return { ...refused(into.refused), ...quiet };
  // A collection both write is into's, which was planned over the rules' change.
  const put = new Map();
  for (const r of [...(outcome.plan?.put ?? []), ...ruled.put, ...into.put]) put.set(r.id, r);
  return {
    ...outcome,
    plan: put.size ? planWrite({ put: [...put.values()], remove: [] }) : null,
    rules: ruled.changed,
    collections: into.changed,
  };
}

/** Names in curly quotes, joined with the Oxford comma, a comma inside its quote: “Advent,” “Lent,” and “Easter”. */
export function quotedList(names) {
  const q = names.map((n) => `“${n}”`);
  if (q.length < 3) return q.join(" and ");
  return `${q.slice(0, -1).map((n) => n.replace(/”$/, ",”")).join(" ")} and ${q.at(-1)}`;
}

/** A sentence ended, its period inside a closing quote. */
const ended = (s) => (s.endsWith("”") ? `${s.slice(0, -1)}.”` : `${s}.`);

/**
 * What the undo bar says after Save (E324): `ref` is the saved passage's
 * reference as saved, `made` whether the save made it, `updated` whether it
 * changed (its verses `moved` or its labels), and `collections` and `rules`
 * the collections changed (planSaveAll's). A new one put in collections is
 * "John 3:16 saved to your Notebook and “Advent.”" (BVJ: “just notebook or
 * both”); the rest add "Added to “Advent” and taken out of “Lent.”" (or,
 * with nothing else said, "John 3:16 added to “Advent.”") and the rules' own
 * sentence. `link` is the one collection a link may open, else null.
 * `updatedAs` is what a saved footnote says for a change to its labels
 * ("Saved footnote a on John 3:16 updated."), `ref` being its "Footnote a on
 * John 3:16".
 *
 * @returns {{ words: string, link: string | null }}
 */
export function saveWords({ ref, made = false, updated = false, moved = false, collections = [], rules = [], updatedAs = null }) {
  const into = collections.filter((c) => c.on).map((c) => c.where);
  const out = collections.filter((c) => !c.on).map((c) => c.where);
  const said = [];
  if (made) said.push(into.length ? ended(`${ref} saved to your Notebook and ${quotedList(into)}`) : `${ref} saved.`);
  else if (updated) said.push(updatedAs ?? (moved ? `Saved passage moved to ${ref}.` : `Saved passage on ${ref} updated.`));
  const moves = [];
  if (into.length && !made) moves.push(`added to ${quotedList(into)}`);
  if (out.length) moves.push(`taken out of ${quotedList(out)}`);
  if (moves.length) {
    const s = moves.join(" and ");
    // After a sentence about the passage, "Added to…"; alone, it names the passage.
    said.push(ended(said.length ? `${s[0].toUpperCase()}${s.slice(1)}` : `${ref} ${s}`));
  }
  // Into one collection holding a passage around it, that passage (E194).
  const around = collections.filter((c) => c.on && c.inside);
  if (into.length === 1 && around.length === 1) said.push(`It’s also inside ${around[0].inside}.`);
  const ruled = rulesSaid(rules);
  if (ruled.words) said.push(ruled.words);
  const ids = new Set([...collections.map((c) => c.id), ...rules.map((r) => r.id)]);
  return { words: said.join(" "), link: ids.size === 1 ? [...ids][0] : null };
}
