// src/scripts/desk/collections/add-records.js
//
// Records and a label's saved passages put into a collection from a list (D13,
// step 5; STUDY-DESK.md, "Getting things in"). Two windows, both E154's pick
// window (pick-window.js, decision 25: no look of their own):
//
//   openAddRecords  "Add to collection…" on the rows chosen, in the Notebook
//                   (notebook-list.js, Phase 10) and the list of sheets
//                   (my-sheets.js): whatever a collection can hold of them
//                   (ITEM_KINDS). A pick adds them as items; its "New
//                   collection…" row makes a collection holding them. (Notes'
//                   "Add these 12 to a collection…," E176's, went with its
//                   search and label filter at Featherboa's Checkpoint B.)
//   openAddLabel    a label's "Add all saved passages labeled Advent…," in Manage
//                   labels… (manage-labels.js): the same
//                   window with decision 23's two choices above the list, "Only
//                   the 12 labeled Advent now" (items) and "These 12, and any
//                   you label Advent from now on" (a rule member).
//
// And five that start from the collection, its "Add ▾" (E177; collection-view.js):
//
//   openAddSheet    "Sheet…": the reader's sheets (no templates). A pick adds
//                   the sheet as an item.
//   openAddLabels   "Saved passages by label…": the labels on a saved passage, with
//                   decision 23's two choices above the list, in words that
//                   name no label, since none is chosen yet.
//   openAddFootnoteLabels  "Saved footnotes by label…": the same over saved
//                   footnotes' labels (E324's part C), saved footnotes' own rule.
//   openAddColors   "Highlights by color…" and "Notes by marker…" (Q415; BVJ,
//   openAddMarkers  2026-12-01): the same, over the colors in use and the
//                   markers in use (not the plain note's, which marks
//                   nothing), so a rule can add every yellow highlight or
//                   every note with the Question marker.
//
// Every write is one `store.change` over the notebook as that transaction
// reads it (planAddItems, planCollectionChange with addRule), so one Ctrl+Z
// takes it back, and the undo bar says where it went, with "Open the
// collection", in add-passage.js's words for a refusal.

import { collectionTooBig } from "../../../lib/desk-collection-format.mjs";
import {
  addRule,
  addableCollections,
  collectionName,
  itemMember,
  labelRecords,
  planAddItems,
  planCollectionChange,
  ruleAddedWords,
  ruleFor,
  ruleMember,
  ruleRecords,
  ruleWords,
} from "../../../lib/desk-collections.mjs";
import { COLORS, MARKERS } from "../../../lib/desk-records.mjs";
import { markerName } from "../../../lib/desk-notes.mjs";
import { kindName, recordReference } from "../../../lib/desk-store-core.mjs";
import { liveLabels } from "../../../lib/desk-labels.mjs";
import { sheetName, sortSheets } from "../../../lib/desk-sheet-passages.mjs";
import { isOwnTemplate } from "../../../lib/desk-sheets.mjs";
import { undoEntry } from "../history.js";
import { openPickWindow } from "../pick-window.js";
import { showNotice, showUndo } from "../undo-bar.js";
import { dateWords, plural } from "../desk-text.js";
import { collectionLink } from "./add-passage.js";
import { openNewCollection } from "./new-collection.js";

const openLink = collectionLink;

const pickItems = (list) =>
  list.map((c) => ({ id: c.id, name: c.name, detail: c.modified && dateWords(c.modified) ? `Changed ${dateWords(c.modified)}` : "" }));

/**
 * What the bar calls one record that was added: a sheet by its name ("Week 1:
 * The Magnificat"), anything else by its kind and reference ("Note on John
 * 3:16"). Two or more are counted by the caller instead.
 */
export function addedName(record) {
  if (record.kind === "sheet") return sheetName(record);
  const ref = recordReference(record);
  const kind = kindName(record.kind);
  return ref ? `${kind} on ${ref}` : kind;
}

const GONE = "That collection couldn’t be changed. It may have been deleted. Nothing was added.";
const FAILED = "They couldn’t be added. Nothing was changed. Try again in a moment.";

/**
 * Write `planFor(records)` (a collection plan) as one transaction. Resolves to
 * the plan, or `{ failed: true }`, or `{ refused }` for a size limit.
 */
async function write(store, planFor) {
  let plan = null;
  try {
    await store.change(async ({ all }) => {
      plan = planFor(await all());
      return plan.changed ? plan : null;
    });
  } catch (err) {
    if (!collectionTooBig(err)) console.error("Study: the records couldn’t be added to the collection", err);
    return { refused: err };
  }
  return plan ?? { failed: true };
}

/** Say why a write that didn't go through didn't; true when it was one. */
function refusal(plan, shownAs) {
  if (plan.gone) {
    showNotice(GONE);
    return true;
  }
  const name = plan.collection ? collectionName(plan.collection) : shownAs || "That collection";
  if (plan.refused) {
    showNotice(collectionTooBig(plan.refused) ? `${name} is full, so nothing was added.` : FAILED);
    return true;
  }
  if (plan.failed) {
    showNotice(FAILED);
    return true;
  }
  return false;
}

/**
 * Add records to a collection as items, and say so on the undo bar: "12 added
 * to Advent series." Ones it holds already are left, and counted.
 *
 * @returns {Promise<"added" | "again" | "failed">}
 */
export async function addRecordsToCollection({ store, ctx, collectionId, recordIds, name = "", before = null }) {
  const wanted = [...new Set(recordIds)];
  let only = null;
  const plan = await write(store, (records) => {
    only = wanted.length === 1 ? records.find((r) => r?.id === wanted[0]) ?? null : null;
    return planAddItems(records, collectionId, wanted, { now: new Date().toISOString(), ...ctx() }, { before });
  });
  if (refusal(plan, name)) return "failed";
  const where = collectionName(plan.collection);
  if (!plan.changed) {
    showNotice(`${wanted.length === 1 ? "That is" : "Those are"} in ${where} already.`, { link: openLink(collectionId) });
    return "again";
  }
  const skipped = wanted.length - plan.added.length;
  const entry = store.lastEntry();
  const what = only && plan.added.length === 1 ? addedName(only) : String(plan.added.length);
  showUndo(`${what} added to ${where}.${skipped > 0 ? ` ${skipped} ${skipped === 1 ? "was" : "were"} there already.` : ""}`, () => undoEntry(entry), {
    link: openLink(collectionId),
  });
  return "added";
}

/**
 * Add what a rule for `match` reaches (ruleMember's argument: a label's id,
 * `{ kind: "highlight", color }`, or `{ kind: "note", marker }`) to a
 * collection: as items (`rule` false), or as the rule itself, which keeps
 * adding (`rule` true). `words` are ruleWords' for it. The records are read
 * in the write's own transaction, so the count is what it held.
 *
 * @returns {Promise<"added" | "again" | "failed">}
 */
export async function addRuleToCollection({ store, ctx, collectionId, match, words, rule, name = "" }) {
  const stamp = () => ({ now: new Date().toISOString(), ...ctx() });
  let count = 0;
  let again = false;
  let only = null;
  let added = 0;
  const plan = await write(store, (records) => {
    const reached = ruleRecords(records, match);
    count = reached.length;
    const done = rule
      ? planCollectionChange(records, collectionId, (c) => addRule(c, match, records, stamp()))
      : planAddItems(records, collectionId, reached.map((r) => r.id), stamp());
    if (!rule) {
      added = done.added?.length ?? 0;
      only = added === 1 ? reached.find((r) => r.id === done.added[0]) ?? null : null;
    }
    again = !done.changed && !done.gone && !done.refused;
    return done;
  });
  if (refusal(plan, name)) return "failed";
  const where = collectionName(plan.collection);
  if (again) {
    showNotice(rule ? `${where} adds ${words.every} already.` : `Those ${words.kinds.toLowerCase()} are in ${where} already.`, {
      link: openLink(collectionId),
    });
    return "again";
  }
  const entry = store.lastEntry();
  const skipped = count - added;
  showUndo(
    rule
      ? ruleAddedWords(count, words, where)
      : `${only ? addedName(only) : added} added to ${where}.${skipped > 0 ? ` ${skipped} ${skipped === 1 ? "was" : "were"} there already.` : ""}`,
    () => undoEntry(entry),
    { link: openLink(collectionId) },
  );
  return "added";
}

/** The collections a window lists, read when it opens. */
const readCollections = async (store) => addableCollections(await store.byKind("collection"));

/**
 * "Add to collection…" on the rows chosen: the pick window over the records `recordIds`.
 *
 * @param {{ store: object, ctx: () => object, recordIds: string[],
 *   near?: { left: number, top: number } | null, back?: HTMLElement | (() => HTMLElement | null) | null }} options
 */
export async function openAddRecords({ store, ctx, recordIds, near = null, back = null }) {
  const ids = [...new Set(recordIds)];
  const these = ids.length === 1 ? "this one" : `these ${ids.length}`;
  const list = await readCollections(store);
  return openPickWindow({
    heading: "Add to collection",
    title: "Add to collection",
    lead: `Choose the collection for ${these}.`,
    noun: ["collection", "collections"],
    items: pickItems(list),
    near,
    back,
    onPick: (pick) => addRecordsToCollection({ store, ctx, collectionId: pick.id, recordIds: ids, name: pick.name }),
    action: {
      label: "New collection…",
      onPress: () =>
        openNewCollection({
          store,
          ctx,
          near,
          members: ids.map((id) => itemMember(id)),
          lead: `It will start with ${these}.`,
          back,
          onCreated: async (made, entry) => {
            const only = ids.length === 1 ? (await store.all()).find((r) => r?.id === ids[0]) : null;
            showUndo(`${only ? addedName(only) : ids.length} added to ${collectionName(made)}.`, () => undoEntry(entry), { link: openLink(made.id) });
          },
        }),
    },
  });
}

/** What a label's rule gathers, by kind, one and many (E324's part C: saved footnotes take labels too). */
const LABEL_NOUNS = Object.freeze({
  savedPassage: ["saved passage", "saved passages"],
  footnotePin: ["saved footnote", "saved footnotes"],
});

/** A label's rule match: the saved passages' shorthand, its id, or the kind's own. */
const labelMatch = (kind, id) => (kind === "savedPassage" ? id : { kind, label: id });

/**
 * A label's "Add all saved passages labeled Advent…" (or "saved footnotes,"
 * `kind` "footnotePin"): the pick window with decision 23's two choices above
 * the list.
 *
 * @param {{ store: object, ctx: () => object, label: { id: string, name: string }, count: number,
 *   kind?: "savedPassage" | "footnotePin",
 *   near?: { left: number, top: number } | null, back?: HTMLElement | (() => HTMLElement | null) | null }} options
 */
export async function openAddLabel({ store, ctx, label, count, kind = "savedPassage", near = null, back = null }) {
  const list = await readCollections(store);
  const words = ruleWords({ kind, label });
  const match = labelMatch(kind, label.id);
  const [one, many] = LABEL_NOUNS[kind];
  return openPickWindow({
    heading: "Labels",
    title: "Add to collection",
    noun: ["collection", "collections"],
    items: pickItems(list),
    near,
    back,
    choices: {
      label: `Which ${many}`,
      value: "rule",
      options: [
        { value: "now", label: `Only the ${count === 1 ? "one" : count} labeled ${label.name} now` },
        { value: "rule", label: `${count === 1 ? "This one" : `These ${count}`}, and any you label ${label.name} from now on` },
      ],
    },
    onPick: (pick, choice) =>
      addRuleToCollection({ store, ctx, collectionId: pick.id, match, words, rule: choice === "rule", name: pick.name }),
    action: {
      label: "New collection…",
      onPress: async (choice) => {
        const rule = choice === "rule";
        const records = await store.all();
        const members = rule ? [ruleMember(match)] : labelRecords(records, label.id, kind).map((b) => itemMember(b.id));
        openNewCollection({
          store,
          ctx,
          near,
          members,
          // Decision 23's words: BVJ found "now and later" ambiguous.
          lead: rule
            ? `It will hold ${words.every}, and any you label ${label.name} from now on.`
            : `It will start with the ${plural(members.length, one, many)} labeled ${label.name}.`,
          back,
          onCreated: async (collection, entry) => {
            const only = !rule && members.length === 1 ? (await store.all()).find((r) => r?.id === members[0].recordId) : null;
            showUndo(
              rule
                ? ruleAddedWords(count, words, collectionName(collection))
                : `${only ? addedName(only) : members.length} added to ${collectionName(collection)}.`,
              () => undoEntry(entry),
              { link: openLink(collection.id) },
            );
          },
        });
      },
    },
  });
}

/**
 * The sheets a collection's "Sheet…" offers: every sheet the reader has made,
 * no templates, newest change first.
 *
 * @param {object[]} records sheets, or the whole notebook
 */
export const sheetsToAdd = (records) => sortSheets((records ?? []).filter((r) => r?.kind === "sheet" && !isOwnTemplate(r)));

/**
 * The labels "Saved passages by label…" offers (or "Saved footnotes by
 * label…," `kind` "footnotePin"): each label on at least one record of the
 * kind, by name, with how many it is on.
 *
 * @param {object[]} records the notebook
 * @param {"savedPassage" | "footnotePin"} [kind]
 * @returns {{ label: { id: string, name: string }, count: number }[]}
 */
export function labelsToAdd(records, kind = "savedPassage") {
  return liveLabels(records ?? [])
    .map((label) => ({ label, count: labelRecords(records, label.id, kind).length }))
    .filter((x) => x.count > 0);
}

/** "Yellow" for "yellow". */
const capital = (s) => `${s[0].toUpperCase()}${s.slice(1)}`;

/**
 * The colors "Highlights by color…" offers: each with a highlight, in the
 * Highlight menu's order, with how many.
 *
 * @param {object[]} records the notebook
 * @returns {{ id: string, name: string, count: number, match: object, words: object }[]}
 */
export function colorsToAdd(records) {
  return COLORS.map((color) => {
    const match = { kind: "highlight", color };
    return { id: color, name: capital(color), count: ruleRecords(records ?? [], match).length, match, words: ruleWords(match) };
  }).filter((x) => x.count > 0);
}

/**
 * The markers "Notes by marker…" offers: each on a note, in the note
 * editor's order, with how many; never the plain note's, which marks nothing.
 *
 * @param {object[]} records the notebook
 * @returns {{ id: string, name: string, count: number, match: object, words: object }[]}
 */
export function markersToAdd(records) {
  return MARKERS.filter((marker) => marker !== "note")
    .map((marker) => {
      const match = { kind: "note", marker };
      return { id: marker, name: markerName(marker), count: ruleRecords(records ?? [], match).length, match, words: ruleWords(match) };
    })
    .filter((x) => x.count > 0);
}

/** `collection` as the notebook `records` holds it now, else as given. */
const latest = (records, collection) => records.find((r) => r?.id === collection.id && r.kind === "collection") ?? collection;

/** The ids of the records a collection holds as items. */
const heldIds = (collection) =>
  new Set((collection?.members ?? []).filter((m) => m?.type === "item").map((m) => m.recordId));

/**
 * A collection's "Add ▾ › Sheet…" (E177): the pick window over the reader's
 * sheets, each saying when it was last changed, or that the collection holds
 * it already. A pick adds that sheet as an item, as "Add to collection…" on
 * a sheet chosen in the list does. From a seam of My order (E306),
 * `before` is the row it goes before.
 *
 * @param {{ store: object, ctx: () => object, collection: object,
 *   near?: { left: number, top: number } | null, back?: HTMLElement | (() => HTMLElement | null) | null,
 *   before?: string | null }} options
 */
export async function openAddSheet({ store, ctx, collection, near = null, back = null, before = null }) {
  let records = [];
  try {
    records = await store.all();
  } catch (err) {
    console.error("Study: couldn’t read the sheets", err);
  }
  const sheets = sheetsToAdd(records);
  // The collection as it is now, which a view drawn a moment ago may not show yet.
  const now = latest(records, collection);
  const name = collectionName(now);
  const held = heldIds(now);
  return openPickWindow({
    heading: "Add to collection",
    title: "Choose sheet",
    lead: `Choose the sheet to add to ${name}.`,
    noun: ["sheet", "sheets"],
    items: sheets.map((s) => ({
      id: s.id,
      name: sheetName(s),
      detail: held.has(s.id) ? `In ${name} already` : s.modified && dateWords(s.modified) ? `Changed ${dateWords(s.modified)}` : "",
    })),
    near,
    back,
    onPick: (pick) => addRecordsToCollection({ store, ctx, collectionId: collection.id, recordIds: [pick.id], name, before }),
  });
}

/**
 * What a collection's three rule windows say, and what each offers: a label's
 * saved passages, a color's highlights, a marker's notes.
 */
const byLabel = (kind) => {
  const [one, many] = LABEL_NOUNS[kind];
  return {
    read: "labels",
    title: "Choose label",
    lead: (name) => `Choose the label whose ${many} go in ${name}.`,
    noun: ["label", "labels"],
    which: `Which ${many}`,
    now: "Only the ones with that label now",
    later: "Those, and any you give that label from now on",
    count: [one, many],
    offered: (records) =>
      labelsToAdd(records, kind).map(({ label, count }) => ({
        id: label.id,
        name: label.name,
        count,
        match: labelMatch(kind, label.id),
        words: ruleWords({ kind, label }),
      })),
  };
};
const BY = {
  label: byLabel("savedPassage"),
  // Saved footnotes' own rule (E324's part C; BVJ: “One rule per kind”).
  footnoteLabel: byLabel("footnotePin"),
  color: {
    read: "highlights",
    title: "Choose color",
    // Four colors at most, so no box to filter them (E313; BVJ, 2026-12-09).
    filter: false,
    lead: (name) => `Choose the color whose highlights go in ${name}.`,
    noun: ["color", "colors"],
    which: "Which highlights",
    now: "Only the ones in that color now",
    later: "Those, and any you highlight in that color from now on",
    count: ["highlight", "highlights"],
    offered: colorsToAdd,
  },
  marker: {
    read: "notes",
    title: "Choose marker",
    // A handful of markers, as the colors are (E313).
    filter: false,
    lead: (name) => `Choose the marker whose notes go in ${name}.`,
    noun: ["marker", "markers"],
    which: "Which notes",
    now: "Only the ones with that marker now",
    later: "Those, and any you give that marker from now on",
    count: ["note", "notes"],
    offered: markersToAdd,
  },
};

/**
 * A collection's "Add ▾ › Saved passages by label…", "Highlights by color…", or
 * "Notes by marker…" (E177; Q415): the pick window over what is in use, each
 * with its count, and decision 23's two choices above the list. A pick adds
 * those records as items, or a rule that keeps adding, as a label's "Add all
 * saved passages labeled Advent…" does. One the collection has a rule for already
 * says so.
 */
async function openAddBy(by, { store, ctx, collection, near = null, back = null }) {
  const says = BY[by];
  let records = [];
  try {
    records = await store.all();
  } catch (err) {
    console.error(`Study: couldn’t read the ${says.read}`, err);
  }
  const now = latest(records, collection);
  const name = collectionName(now);
  const offered = says.offered(records);
  const byId = new Map(offered.map((x) => [x.id, x]));
  return openPickWindow({
    heading: "Add to collection",
    title: says.title,
    lead: says.lead(name),
    noun: says.noun,
    filterLabel: "Filter by name",
    filter: says.filter ?? true,
    items: offered.map(({ id, name: shown, count, match }) => ({
      id,
      name: shown,
      detail: ruleFor(now, match, records) ? `${plural(count, ...says.count)}, new ones added already` : plural(count, ...says.count),
    })),
    near,
    back,
    choices: {
      label: says.which,
      value: "rule",
      options: [
        { value: "now", label: says.now },
        { value: "rule", label: says.later },
      ],
    },
    onPick: (pick, choice) => {
      const x = byId.get(pick.id);
      if (!x) return "failed";
      return addRuleToCollection({ store, ctx, collectionId: collection.id, match: x.match, words: x.words, rule: choice === "rule", name });
    },
  });
}

/**
 * A collection's "Add ▾ › Saved passages by label…" (E177).
 *
 * @param {{ store: object, ctx: () => object, collection: object,
 *   near?: { left: number, top: number } | null, back?: HTMLElement | (() => HTMLElement | null) | null }} options
 */
export const openAddLabels = (options) => openAddBy("label", options);

/** A collection's "Add ▾ › Saved footnotes by label…" (E324's part C), with openAddLabels' options. */
export const openAddFootnoteLabels = (options) => openAddBy("footnoteLabel", options);

/** A collection's "Add ▾ › Highlights by color…" (Q415), with openAddLabels' options. */
export const openAddColors = (options) => openAddBy("color", options);

/** A collection's "Add ▾ › Notes by marker…" (Q415), with openAddLabels' options. */
export const openAddMarkers = (options) => openAddBy("marker", options);
