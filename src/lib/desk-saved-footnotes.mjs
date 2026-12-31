// src/lib/desk-saved-footnotes.mjs
//
// A footnote's Save (E324's part C; BVJ, 2026-12-12: “Since saving passages
// and saving footnotes functions the same way, footnotes should be able to be
// added to collections and have labels, just like passages.”). A saved
// footnote is a `footnotePin` record (format kind 11), stored as before; it
// now takes labels, as a saved passage does, and a label's rule of its own
// gathers saved footnotes (`{ kind: "footnotePin", label }`; BVJ: “One rule
// per kind”).
//
// Its Save opens the Save window passages use (desk/saved-footnote-form.js;
// BVJ chose “Opens the Save window”): its labels, under each label ticked the
// collections that add every saved footnote with it, and Collections. One
// `store.change` writes the labels made, the saved footnote, the rules, and
// the collections, so one undo takes it all back. Saving asks for nothing
// first: Save with nothing picked saves the footnote.
//
// Pure: no DOM, no store of its own. The plan resolves as a saved passage's
// does (desk-saved-passages.mjs's planSaveAll): `{ plan, problem, record,
// made, labelIds, labelsMade, rules, collections }`.

import { canEdit, createRecord, editRecord } from "./desk-records.mjs";
import { chooseLabels } from "./desk-labels.mjs";
import { planWrite } from "./desk-store-core.mjs";
import { labelChoice, planSaveAlso } from "./desk-saved-passages.mjs";

/** Said when the saved footnote being changed is no longer in the notebook. */
export const FOOTNOTE_GONE = "That footnote isn’t saved any more.";

/** Said when a newer version of the Study Desk wrote it. */
export const FOOTNOTE_NEWER = "That saved footnote was made by a newer version and can’t be changed here.";

const refused = (problem) => ({ plan: null, problem, record: null, made: false });

/**
 * The live saved footnote on exactly this footnote (`fields`: its chapter,
 * verse, words, and `n` among twins), one this code may change, or null: what
 * a Save made in another tab meanwhile, so a second is never made.
 */
export function savedFootnoteOn(records, fields) {
  return (
    (records ?? []).find(
      (r) =>
        r?.kind === "footnotePin" &&
        canEdit(r) &&
        r.bookKey === fields.bookKey &&
        r.chapter === fields.chapter &&
        r.verse === fields.verse &&
        r.footnote === fields.footnote &&
        (r.n ?? 1) === (fields.n ?? 1),
    ) ?? null
  );
}

/**
 * Save a footnote, or change a saved one's labels, in one write. `ask` is:
 *   - `id`: the saved footnote being changed, or null for a new one;
 *   - `fields`: a new one's `{ bookKey, chapter, verse, footnote, n? }`
 *     (desk-footnotes.mjs's pinFields, with its chapter);
 *   - `labels`: the window's label boxes (`labelChoice`).
 * Refused when the one being changed is gone. Nothing changed writes nothing.
 *
 * @param {{ get: (id: string) => Promise<object>, all: () => Promise<object[]> }} reads
 * @param {{ now: string, client?: string, contentVersion?: string, id?: string }} stamp
 */
export async function planFootnoteChoices({ get, all }, ask, stamp) {
  const records = await all();
  let current = null;
  if (ask.id) {
    current = await get(ask.id);
    if (!current || current.kind !== "footnotePin") return refused(FOOTNOTE_GONE);
    if (!canEdit(current)) return refused(FOOTNOTE_NEWER);
  }
  const choice = labelChoice(records, ask.labels, stamp);
  if (!current && ask.fields) current = savedFootnoteOn(records, ask.fields);
  if (!current) {
    if (!ask.fields) return refused(FOOTNOTE_GONE);
    const { bookKey, chapter, verse, footnote, n } = ask.fields;
    const labels = choice.labels ? (chooseLabels([], [...records, ...choice.made], choice.labels) ?? []) : [];
    const { id, ...ctx } = stamp;
    const fields = { bookKey, chapter, verse, footnote, ...(Number.isInteger(n) ? { n } : {}), labels };
    const record = createRecord("footnotePin", fields, { ...ctx, ...(id ? { id } : {}) });
    return { plan: planWrite({ put: [...choice.made, record], remove: [] }), problem: null, record, made: true, labelIds: choice.idOf, labelsMade: choice.made };
  }
  const labels = choice.labels ? chooseLabels(current.labels ?? [], [...records, ...choice.made], choice.labels) : null;
  if (!labels && !choice.made.length) {
    return { plan: null, problem: null, record: current, made: false, labelIds: choice.idOf, labelsMade: [] };
  }
  const record = labels ? editRecord(current, { labels }, stamp) : current;
  const put = [...choice.made, ...(record === current ? [] : [record])];
  return { plan: planWrite({ put, remove: [] }), problem: null, record, made: false, labelIds: choice.idOf, labelsMade: choice.made };
}

/**
 * A footnote's whole Save: planFootnoteChoices, then its labels' rules and
 * its collections (`planSaveAlso`), each of `rules` carrying `kind:
 * "footnotePin"`, in one write.
 */
export async function planFootnoteSave({ get, all }, ask, stamp, also = {}) {
  let read = null;
  const reads = { get, all: async () => (read ??= await all()) };
  const outcome = await planFootnoteChoices(reads, ask, stamp);
  return planSaveAlso(reads, outcome, stamp, also);
}

/**
 * How a footnote is named in the Save window and the undo bar: "Footnote a on
 * John 3:16", from its letter and its reference ("Footnote on John 3:16"
 * without a letter, "Footnote a" without a reference).
 */
export function footnoteName(letter, ref) {
  return `Footnote${letter ? ` ${letter}` : ""}${ref ? ` on ${ref}` : ""}`;
}
