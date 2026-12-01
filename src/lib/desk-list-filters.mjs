// src/lib/desk-list-filters.mjs
//
// The filters over a list of what is kept, and what their menus offer (NB-03,
// NB-22): Kind ▾, Color ▾, and Label ▾, each choice with the count it would
// show, how one choice leaves the others, and what a list says when they
// leave nothing. The Notebook place's list (notebook-list.js, through
// desk-notebook-place.mjs, which re-exports all of it) and a chapter's Notes
// (tab-mine.js; BDR's E238, BVJ 2026-12-01, Q414) both filter by these, so
// the two count and narrow alike. Kept apart from desk-notebook-place.mjs so
// the Notebook tab, which every chapter's page loads with the panel, takes
// none of the place's release-note code.
//
// Pure: records and labels in; lists and words out.

import { liveLabels, takesLabels } from "./desk-labels.mjs";
import { BOOKMARK_MOVES, BOOKMARK_STAYS, filterRecords, kindPlural, kindsPresent } from "./desk-notebook.mjs";
import { COLORS } from "./desk-records.mjs";

/**
 * What the list says when it has nothing to show: an empty notebook, or
 * filters that leave nothing. A list with no words field (a chapter's Notes,
 * Q414) says only "a filter."
 */
export function emptyWords(total, { words = true } = {}) {
  if (total) return words ? "Nothing matches. Clear the words or a filter to see more." : "Nothing matches. Clear a filter to see more.";
  return "Nothing kept yet. Select a verse number or any words in the LIT, then choose Note, Highlight, or Bookmark.";
}

/**
 * What a chapter's Notebook tab says when the chapter holds nothing, the
 * panel's and Study's alike: "Nothing kept in John 3 yet." and how to keep
 * something (BVJ, 2026-12-01, Q418: it said "No notes on John 3 yet," but
 * the tab holds more than notes).
 */
export function chapterEmptyWords(label) {
  return `Nothing kept in ${label} yet. Select a verse number or any words, then choose Note, Highlight, or Bookmark.`;
}

/** No filter on: every row. `changed` is "Changed since you marked it" (NB-16). */
export const NO_FILTERS = Object.freeze({ query: "", kind: null, color: null, labelId: null, changed: false });

/** Whether any filter narrows the list. */
export const filtering = (f) => Boolean(f && (f.query?.trim() || f.kind || f.color || f.labelId || f.changed));

/**
 * The rows the filters leave. `changed` is the map `changedMarks` makes; with
 * the "Changed since you marked it" filter on, only the rows in it stay.
 */
export function narrow(records, filters = NO_FILTERS, labels = new Map(), changed = null) {
  const base = filterRecords(records, filters, labels);
  return filters.changed ? base.filter((r) => changed?.has(r.id)) : base;
}

/**
 * The filters after one menu's choice (`key` "kind", "color", or "labelId";
 * `value` null for All). A color means highlights and a label bookmarks, so
 * choosing one leaves a kind that can't hold it, and choosing another kind
 * leaves the color and the label behind, as the old page did.
 */
export function chooseFilter(filters, key, value) {
  const next = { ...filters, [key]: value ?? null };
  const bookmarkish = (k) => k === "bookmark" || k === BOOKMARK_MOVES || k === BOOKMARK_STAYS;
  if (key === "kind" && value) {
    if (value !== "highlight") next.color = null;
    if (!bookmarkish(value)) next.labelId = null;
  }
  if (key === "color" && value && next.kind && next.kind !== "highlight") next.kind = null;
  if (key === "labelId" && value && next.kind && !bookmarkish(next.kind)) next.kind = null;
  return next;
}

/**
 * Kind ▾'s choices (NB-03): All, then each kind the Notebook holds, with the
 * two kinds of bookmark once it holds both, as the old Show menu offered.
 * Each count is of the rows the other filters leave, so it says what the
 * choice would show. The kind in force stays offered where the list holds
 * none of it (a chapter's Notes keeps its filters as the reader reads on,
 * Q414; a last highlight deleted), so its button still names it and All
 * clears it.
 */
export function kindChoices(records, filters = NO_FILTERS, labels = new Map(), changed = null) {
  const pool = narrow(records, { ...filters, kind: null }, labels, changed);
  const count = (value) => narrow(pool, { ...NO_FILTERS, kind: value }, labels).length;
  const kinds = kindsPresent(records).map((k) => ({ value: k.value, label: k.plural }));
  if (filters.kind && !kinds.some((k) => k.value === filters.kind)) kinds.push({ value: filters.kind, label: kindPlural(filters.kind) ?? filters.kind });
  return [{ value: null, label: "All kinds", count: pool.length }, ...kinds.map((k) => ({ ...k, count: count(k.value) }))];
}

/**
 * Color ▾'s choices: All, then each color among the Notebook's highlights,
 * and the one in force, counted as Kind ▾'s are.
 */
export function colorChoices(records, filters = NO_FILTERS, labels = new Map(), changed = null) {
  const pool = narrow(records, { ...filters, color: null }, labels, changed).filter((r) => r.kind === "highlight");
  const used = COLORS.filter((c) => c === filters.color || records.some((r) => r.kind === "highlight" && r.color === c));
  return [
    { value: null, label: "All colors", count: pool.length },
    ...used.map((c) => ({ value: c, label: c[0].toUpperCase() + c.slice(1), count: pool.filter((r) => r.color === c).length })),
  ];
}

/**
 * Label ▾'s choices: All, then each of the reader's labels by name, counting
 * the bookmarks that carry it (labels are for bookmarks, E149; NB-22).
 * `all` is the whole notebook, where the labels are; `records` the rows.
 */
export function labelChoices(all, records, filters = NO_FILTERS, labels = new Map(), changed = null) {
  const pool = narrow(records, { ...filters, labelId: null }, labels, changed).filter(takesLabels);
  return [
    { value: null, label: "All labels", count: pool.length },
    ...liveLabels(all ?? []).map((l) => ({
      value: l.id,
      label: l.name,
      count: narrow(pool, { ...NO_FILTERS, labelId: l.id }, labels).length,
    })),
  ];
}

/**
 * The labels the bookmarks in `records` carry, each by the id its group goes
 * by (`labels` is `labelMap`'s): what a chapter's Label ▾ offers, so it
 * lists no label with nothing here (Q414). A label no record names is not one.
 */
export function labelsHere(records, labels = new Map()) {
  const here = new Set();
  for (const r of records) {
    if (!takesLabels(r)) continue;
    for (const id of r.labels ?? []) {
      const label = labels.get(id);
      if (label) here.add(label.id);
    }
  }
  return here;
}

/** A menu's button words: its name while it chooses nothing, else the choice's ("Notes"). */
export function menuWords(name, choices, value) {
  return (value && choices.find((c) => c.value === value)?.label) || name;
}
