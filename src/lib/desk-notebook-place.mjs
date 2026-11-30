// src/lib/desk-notebook-place.mjs
//
// The Notebook place's list (Featherboa's Phase 10; SITE-FEATHERBOA.md, "The
// Notebook" and "Study and its places"; NB-01 to NB-30, ST-70, ST-74, ST-76):
// what it lists and what heads it ("128 kept, in Bible order"), what Kind ▾,
// Color ▾, and Label ▾ offer with their counts, a row's small line, the rows
// the text has changed under since they were marked ("Text changed Nov 1"),
// what each command for the chosen rows can do, which of them fold into More
// in a narrow pane, and what an old /notebook address's anchor opens.
//
// Pure: records, labels, and the release notes in; words and lists out.
// notebook-list.js draws them. The filters and the groups are
// desk-notebook.mjs's, which the old notebook page used, so the two read a
// notebook the same way.

import { ITEM_KINDS } from "./desk-collections.mjs";
import { liveLabels, takesLabels } from "./desk-labels.mjs";
import { BOOKMARK_MOVES, BOOKMARK_STAYS, KIND_CHOICES, filterRecords, groupRecords, kindsPresent, listable, withoutSheets } from "./desk-notebook.mjs";
import { COLORS, TRASH_DAYS, canEdit } from "./desk-records.mjs";
import { takeOff } from "./desk-store-core.mjs";
import { whatsNewForYou } from "./desk-whats-new.mjs";

/* ── What the Notebook lists ─────────────────────────────────────────── */

/**
 * The records the Notebook lists: the reader's notes, highlights, bookmarks,
 * and pinned footnotes (NB-01). Sheets and collections are places of their
 * own, and labels, places, and the trash are bookkeeping.
 */
export function notebookRecords(records) {
  return withoutSheets(listable(records ?? []));
}

/**
 * The list's sections, in the order they are drawn, each `{ title, records }`:
 * every chapter in Bible order under its name ("John 3"), then notes on
 * glossary entries and on articles, pinned footnotes, and anything else
 * (desk-notebook.mjs's `groupRecords`). desk-notebook.mjs's `pagedEntries`
 * pages them, and the list and its print draw them.
 */
export function notebookSections(records) {
  const g = groupRecords(records);
  return [
    ...g.books.flatMap((b) => b.chapters.map((c) => ({ title: c.label, records: c.records }))),
    { title: "Notes on glossary entries", records: g.glossary },
    { title: "Notes on articles", records: g.articles },
    { title: "Pinned footnotes", records: g.pins },
    { title: "Other items", records: g.other },
  ].filter((s) => s.records.length);
}

/**
 * The rows in the order they are drawn (`notebookSections`, flattened).
 * Choosing rows reaches across this order (desk-choose.mjs).
 */
export function drawnOrder(records) {
  return notebookSections(records).flatMap((s) => s.records);
}

/**
 * What heads the list (NB-06, NB-18): "128 kept, in Bible order," and with a
 * filter on, "12 of 128 kept, in Bible order." An empty notebook says so.
 */
export function keptLine(shown, total) {
  if (!total) return "Nothing kept yet.";
  return shown === total ? `${total} kept, in Bible order` : `${shown} of ${total} kept, in Bible order`;
}

/** What the list says when it has nothing to show: an empty notebook, or filters that leave nothing. */
export function emptyWords(total) {
  return total
    ? "Nothing matches. Clear the words or a filter to see more."
    : "Nothing kept yet. Select a verse number or any words in the LIT, then choose Note, Highlight, or Bookmark.";
}

/* ── The filters ─────────────────────────────────────────────────────── */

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
 * choice would show.
 */
export function kindChoices(records, filters = NO_FILTERS, labels = new Map(), changed = null) {
  const pool = narrow(records, { ...filters, kind: null }, labels, changed);
  const count = (value) => narrow(pool, { ...NO_FILTERS, kind: value }, labels).length;
  return [
    { value: null, label: "All kinds", count: pool.length },
    ...kindsPresent(records).map((k) => ({ value: k.value, label: k.plural, count: count(k.value) })),
  ];
}

/** Color ▾'s choices: All, then each color among the Notebook's highlights, counted as Kind ▾'s are. */
export function colorChoices(records, filters = NO_FILTERS, labels = new Map(), changed = null) {
  const pool = narrow(records, { ...filters, color: null }, labels, changed).filter((r) => r.kind === "highlight");
  const used = COLORS.filter((c) => records.some((r) => r.kind === "highlight" && r.color === c));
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

/** A menu's button words: its name while it chooses nothing, else the choice's ("Notes"). */
export function menuWords(name, choices, value) {
  return (value && choices.find((c) => c.value === value)?.label) || name;
}

/* ── A row's small line ──────────────────────────────────────────────── */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** A day ("2026-11-01") as "Nov 1," with its year when it isn't `year`'s ("Nov 1, 2025"). "" for anything else. */
export function dayWords(day, year) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(day ?? ""));
  if (!m || Number(m[2]) < 1 || Number(m[2]) > 12) return "";
  const words = `${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}`;
  return Number(m[1]) === Number(year) ? words : `${words}, ${m[1]}`;
}

/** The day a record was kept, in the reader's own time zone ("2026-11-01"), or null. */
export function keptDay(record) {
  const t = Date.parse(record?.created ?? "");
  if (!Number.isFinite(t)) return null;
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** A row's kind in words, for its small line: "Note," "Yellow highlight," "Bookmark," "Pinned footnote." */
export function kindWords(record) {
  if (record?.kind === "highlight" && COLORS.includes(record.color)) return `${record.color[0].toUpperCase()}${record.color.slice(1)} highlight`;
  return KIND_CHOICES.find((k) => k.value === record?.kind)?.one.replace(/^./, (c) => c.toUpperCase()) ?? "Item";
}

/* ── Changed since you marked it ─────────────────────────────────────── */

/**
 * The rows the text has changed under since they were marked (NB-16, NB-17):
 * each row's id with the newest publish that touched its verses on or after
 * the day its text was taken (desk-whats-new.mjs's rules, so the dot in the
 * sidebar and these rows can't disagree): `{ day, href, footnote }`, where
 * `footnote` says only a footnote on the verse changed. `entries` are
 * release-notes.json's, newest first.
 *
 * @returns {Map<string, { day: string, href: string, footnote: boolean }>}
 */
export function changedMarks(entries, records) {
  const out = new Map();
  for (const entry of whatsNewForYou(entries, records)) {
    for (const { change, records: touched } of entry.changes) {
      const footnote = change.type !== "text_updated";
      for (const r of touched) {
        const had = out.get(r.id);
        // The newest publish wins; within it, a change to the words outranks one to a footnote.
        if (!had || (had.day === entry.date && had.footnote && !footnote)) out.set(r.id, { day: entry.date, href: entry.href, footnote });
      }
    }
  }
  return out;
}

/** A changed row's link words: "Text changed Nov 1," or "Footnote changed Nov 1." */
export function changedWords(mark, year) {
  return `${mark.footnote ? "Footnote" : "Text"} changed ${dayWords(mark.day, year)}`;
}

/**
 * The notice atop the list (NB-16), or null while nothing has changed under
 * the reader's rows: the filter's name and how many, its button's words, and
 * whether something is new since the reader last looked (the sidebar's dot).
 */
export function changedNotice(count, { on = false, fresh = false } = {}) {
  if (!count) return null;
  return {
    text: `Changed since you marked it: ${count}`,
    fresh: Boolean(fresh) && !on,
    button: on ? "Show all" : "Show",
    label: on ? "Show everything kept" : `Show ${count === 1 ? "1 row" : `${count} rows`} changed since you marked ${count === 1 ? "it" : "them"}`,
  };
}

/* ── The commands for what is chosen ─────────────────────────────────── */

/** The commands at the end of the pane's row while anything is chosen, in order (NB-09). */
export const COMMANDS = Object.freeze([
  { key: "edit", label: "Edit" },
  { key: "label", label: "Label…" },
  { key: "collect", label: "Add to collection…" },
  { key: "delete", label: "Delete…" },
]);

const NEWER = "Saved by a newer version, so it can’t be changed here.";

/**
 * What each command can do with the chosen rows (NB-10): `{ key, label, ok,
 * reason }`, a command that can't act dimmed with its reason ("The kit").
 * Edit acts on one note or bookmark; Label… on bookmarks only (E149); Add to
 * collection… on anything a collection holds; Delete… on anything.
 */
export function commandsFor(chosen) {
  const list = chosen ?? [];
  const one = list.length === 1 ? list[0] : null;
  const reasons = {
    edit: !one
      ? "Edit works on one at a time."
      : one.kind === "highlight"
        ? "A highlight has no words of yours to edit."
        : one.kind === "footnotePin"
          ? "A pinned footnote is the translation’s words."
          : !["note", "bookmark"].includes(one.kind)
            ? "This can’t be edited here."
            : !canEdit(one)
              ? NEWER
              : null,
    label: !list.every(takesLabels)
      ? list.some(takesLabels)
        ? "Labels are for bookmarks. Choose only bookmarks."
        : "Labels are for bookmarks."
      : !list.every(canEdit)
        ? NEWER
        : null,
    collect: !list.every((r) => ITEM_KINDS.includes(r.kind)) ? "A collection can’t hold one of these." : null,
    delete: null,
  };
  return COMMANDS.map((c) => ({ ...c, ok: list.length > 0 && !reasons[c.key], reason: list.length ? reasons[c.key] : null }));
}

/** What the chosen rows are called in a window's words: "note on John 3:16," "3 bookmarks," "4 items." */
export function chosenSubject(list, reference = "") {
  if (list.length === 1) return `${kindWords(list[0]).toLowerCase()}${reference ? ` on ${reference}` : ""}`;
  const kinds = new Set(list.map((r) => r.kind));
  const k = kinds.size === 1 ? KIND_CHOICES.find((c) => c.value === list[0].kind) : null;
  return `${list.length} ${k ? k.many : "items"}`;
}

/**
 * Delete…'s words (NB-28): the question it asks in place, its button, and what
 * the undo bar says after. One kind takes that kind's own verb ("Remove" a
 * highlight or a bookmark, "Unpin" a footnote: `takeOff`); a mix is deleted.
 * Every kind waits in the Trash.
 */
export function deleteWords(list, reference = "") {
  const kinds = new Set(list.map((r) => r.kind));
  const [verb, done] = kinds.size === 1 ? takeOff([...kinds][0]) : ["Delete", "deleted"];
  // "Unpin the footnote," never "Unpin the pinned footnote."
  const subject = verb === "Unpin" ? chosenSubject(list, reference).replace("pinned ", "") : chosenSubject(list, reference);
  return {
    question: `${verb} the ${subject}? ${list.length === 1 ? "It waits" : "They wait"} in the Trash for ${TRASH_DAYS} days.`,
    confirm: verb,
    done: `${subject[0].toUpperCase()}${subject.slice(1)} ${done}.`,
  };
}

/**
 * Which of the pane's row's parts show in `room` pixels (ST-76): when the
 * commands don't fit, the count goes first, then "Add to collection…" and
 * "Label…" move into More. `widths` are each part's (`count`, `edit`,
 * `label`, `collect`, `delete`, `more`) and the `gap` between them. More is
 * always there (Print… is in it). Returns whether the count shows and the
 * commands now in More, in More's order.
 */
export function foldRow(room, widths) {
  const shown = new Set(["count", "edit", "label", "collect", "delete"]);
  const need = () => [...shown].reduce((sum, k) => sum + (widths[k] ?? 0) + (widths.gap ?? 0), widths.more ?? 0);
  for (const k of ["count", "collect", "label"]) {
    if (need() <= room) break;
    shown.delete(k);
  }
  return { count: shown.has("count"), inMore: ["label", "collect"].filter((k) => !shown.has(k)) };
}

/* ── Old addresses ───────────────────────────────────────────────────── */

/**
 * What an old /notebook address's anchor opens in the Notebook place (NB-30):
 * `#backup` the Back up window, `#whats-new` "Changed since you marked it,"
 * `#labels` Manage labels…, and `#q=` the list filtered by its words (search's
 * link into the notebook); any other anchor, or none, the list.
 *
 * @returns {{ open: "backup" | "changed" | "labels" | null, query: string }}
 */
export function notebookAnchor(hash) {
  const h = String(hash ?? "").replace(/^#/, "");
  if (h === "backup") return { open: "backup", query: "" };
  if (h === "whats-new") return { open: "changed", query: "" };
  if (h === "labels") return { open: "labels", query: "" };
  if (h.startsWith("q=")) {
    let query = h.slice(2).replace(/\+/g, " ");
    try {
      query = decodeURIComponent(query);
    } catch {
      /* a stray % stays as typed */
    }
    return { open: null, query: query.trim() };
  }
  return { open: null, query: "" };
}
