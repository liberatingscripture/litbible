// src/lib/desk-notebook-place.mjs
//
// The Notebook place's list (Featherboa's Phase 10; SITE-FEATHERBOA.md, "The
// Notebook" and "Study and its places"; NB-01 to NB-30, ST-70, ST-74, ST-76):
// what it lists and what heads it ("128 kept, sorted by Book"), what Kind ▾,
// Color ▾, and Label ▾ offer with their counts, its two orders (Q414), a row's words from the LIT, its kind and day, the rows
// the text has changed under since they were marked ("Text changed Nov 1"),
// what each command for the chosen rows can do, which of them fold into More
// in a narrow pane, and what an old /notebook address's anchor opens.
//
// Pure: records, labels, and the release notes in; words and lists out.
// notebook-list.js draws them. The groups are desk-notebook.mjs's, which the
// old notebook page used, so the two read a notebook the same way, and the
// filters desk-list-filters.mjs's, which a chapter's Notes shares (Q414) and
// this file re-exports.

import { ITEM_KINDS } from "./desk-collections.mjs";
import { takesLabels } from "./desk-labels.mjs";
import { BIBLE_ORDER, KIND_CHOICES, NEWEST_FIRST, groupRecords, listable, newestFirst, sortOf, withoutSheets } from "./desk-notebook.mjs";
import { COLORS, TRASH_DAYS, canEdit } from "./desk-records.mjs";
import { takeOff } from "./desk-store-core.mjs";
import { whatsNewForYou } from "./desk-whats-new.mjs";

/* ── What the Notebook lists ─────────────────────────────────────────── */

/**
 * The records the Notebook lists: the reader's notes, highlights, bookmarks,
 * saved passages, and saved footnotes (NB-01; E324). Sheets and collections are places of their
 * own, and labels, places, and the trash are bookkeeping.
 */
export function notebookRecords(records) {
  return withoutSheets(listable(records ?? []));
}

/**
 * The list's sections, in the order they are drawn, each `{ title, records }`:
 * every chapter in Bible order under its name ("John 3"), its saved footnotes
 * among the rest at their verses (BVJ, 2026-12-28: they had a section of their
 * own at the end), then notes on glossary entries and on articles, a saved
 * footnote that names no chapter, and anything else
 * (desk-notebook.mjs's `groupRecords`). desk-notebook.mjs's `pagedEntries`
 * pages them, and the list and its print draw them. Newest first (`sort`,
 * Q414) is one section, every row by when it was kept, drawn with no name
 * over it (`headed`).
 */
export function notebookSections(records, sort = BIBLE_ORDER) {
  if (sort === NEWEST_FIRST) return records.length ? [{ title: "Newest first", records: newestFirst(records) }] : [];
  const g = groupRecords(records, { pinsInPlace: true });
  return [
    ...g.books.flatMap((b) => b.chapters.map((c) => ({ title: c.label, records: c.records }))),
    { title: "Notes on glossary entries", records: g.glossary },
    { title: "Notes on articles", records: g.articles },
    { title: "Saved footnotes", records: g.pins },
    { title: "Other items", records: g.other },
  ].filter((s) => s.records.length);
}

/**
 * The rows in the order they are drawn (`notebookSections`, flattened).
 * Choosing rows reaches across this order (desk-choose.mjs).
 */
export function drawnOrder(records, sort = BIBLE_ORDER) {
  return notebookSections(records, sort).flatMap((s) => s.records);
}

/** Whether a list in `sort` names its chapters over their rows: in Bible order only. */
export const headed = (sort) => sort !== NEWEST_FIRST;

/**
 * What heads the list (NB-06, NB-18): "128 kept, sorted by Book," and with a
 * filter on, "12 of 128 kept, sorted by Book"; newest first, "128 kept,
 * sorted by Newest" (Q414, E323). An empty notebook says so.
 */
export function keptLine(shown, total, sort = BIBLE_ORDER) {
  if (!total) return "Nothing kept yet.";
  const how = sortOf(sort).line;
  return shown === total ? `${total} kept, ${how}` : `${shown} of ${total} kept, ${how}`;
}

// The filters and their menus' choices are desk-list-filters.mjs's (Q414), and still this file's to import.
export {
  NO_FILTERS,
  chooseFilter,
  colorChoices,
  emptyWords,
  filtering,
  kindChoices,
  labelChoices,
  labelsHere,
  menuWords,
  narrow,
} from "./desk-list-filters.mjs";

/* ── A row's words from the LIT ──────────────────────────────────────── */

// More than two lines of the list hold at its widest, in any face: a row
// shows two, and its name to a screen reader is no longer than what it shows.
const PASSAGE_CHARS = 240;

/**
 * A saved passage's words for its row: its verses run together, cut at a word
 * past what two lines can hold. `verses` is a chapter's, the first at 0 (""
 * for a verse the LIT leaves out), or null where they couldn't be read: "".
 */
export function passageWords(verses, verse, endVerse = verse) {
  if (!Array.isArray(verses) || !Number.isInteger(verse) || verse < 1) return "";
  const last = Math.max(verse, Number.isInteger(endVerse) ? endVerse : verse);
  const words = verses
    .slice(verse - 1, last)
    .filter((v) => typeof v === "string" && v.trim())
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  if (words.length <= PASSAGE_CHARS) return words;
  const cut = words.slice(0, PASSAGE_CHARS + 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), 1)).replace(/[\s,;:—–-]+$/, "")}…`;
}

/**
 * The words a note is about, in quotation marks, for the line under it; ""
 * for a note on whole verses, whose reference says what it is about. The
 * LIT's own marks inside become single ones; one at an end that the words cut
 * off from its pair, or a pair around them all, gives way to these.
 */
export function quotedWords(exact) {
  let words = typeof exact === "string" ? exact.replace(/\s+/g, " ").trim() : "";
  if (!words) return "";
  const opens = words.split("“").length - 1;
  const closes = words.split("”").length - 1;
  const around = opens === 1 && closes === 1 && words.startsWith("“") && words.endsWith("”");
  if (around || (words.startsWith("“") && opens > closes)) words = words.slice(1);
  if (around || (words.endsWith("”") && closes > opens)) words = words.slice(0, -1);
  return `“${words.replaceAll("“", "‘").replaceAll("”", "’")}”`;
}

/* ── A row's kind and day ────────────────────────────────────────────── */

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

/** A row's kind in words, for its first line: "Note," "Yellow highlight," "Bookmark," "Saved passage," "Saved footnote." */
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
  { key: "sheet", label: "Add to sheet…" },
  { key: "delete", label: "Delete…" },
]);

const NEWER = "Saved by a newer version, so it can’t be changed here.";

/**
 * What each command can do with the chosen rows (NB-10): `{ key, label, ok,
 * reason }`, a command that can't act dimmed with its reason ("The kit").
 * Edit acts on one note, bookmark, or saved passage; Label… on saved passages
 * and saved footnotes only (E149, E324); Add to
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
          ? "A saved footnote is the translation’s words."
          : !["note", "bookmark", "savedPassage"].includes(one.kind)
            ? "This can’t be edited here."
            : !canEdit(one)
              ? NEWER
              : null,
    label: !list.every(takesLabels)
      ? list.some(takesLabels)
        ? "Labels are for saved passages and footnotes. Choose only those."
        : "Labels are for saved passages and footnotes."
      : !list.every(canEdit)
        ? NEWER
        : null,
    collect: !list.every((r) => ITEM_KINDS.includes(r.kind)) ? "A collection can’t hold one of these." : null,
    sheet: !list.every((r) => ITEM_KINDS.includes(r.kind)) ? "One of these can’t go on a sheet." : null,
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
 * highlight or a bookmark, "Unsave" a saved passage or footnote: `takeOff`); a
 * mix is deleted.
 * Every kind waits in the Trash.
 */
export function deleteWords(list, reference = "") {
  const kinds = new Set(list.map((r) => r.kind));
  const [verb, done] = kinds.size === 1 ? takeOff([...kinds][0]) : ["Delete", "deleted"];
  // "Unsave the footnote," never "Unsave the saved footnote." A saved
  // passage keeps its word: "Unsave the 2 saved passages?"
  const footnotes = kinds.size === 1 && kinds.has("footnotePin");
  const subject = footnotes ? chosenSubject(list, reference).replace("saved ", "") : chosenSubject(list, reference);
  return {
    question: `${verb} the ${subject}? ${list.length === 1 ? "It waits" : "They wait"} in the Trash for ${TRASH_DAYS} days.`,
    confirm: verb,
    done: `${subject[0].toUpperCase()}${subject.slice(1)} ${done}.`,
  };
}

/**
 * Which of the pane's row's parts show in `room` pixels (ST-76): when the
 * commands don't fit, the count goes first, then "Add to sheet…," "Add to
 * collection…," and "Label…" move into More. `widths` are each part's
 * (`count`, `edit`, `label`, `collect`, `sheet`, `delete`, `more`) and the
 * `gap` between them. More is
 * always there (Print… is in it). Returns whether the count shows and the
 * commands now in More, in More's order.
 */
export function foldRow(room, widths) {
  const shown = new Set(["count", "edit", "label", "collect", "sheet", "delete"]);
  const need = () => [...shown].reduce((sum, k) => sum + (widths[k] ?? 0) + (widths.gap ?? 0), widths.more ?? 0);
  for (const k of ["count", "sheet", "collect", "label"]) {
    if (need() <= room) break;
    shown.delete(k);
  }
  return { count: shown.has("count"), inMore: ["label", "collect", "sheet"].filter((k) => !shown.has(k)) };
}

/* ── Old addresses ───────────────────────────────────────────────────── */

/**
 * What an old /notebook address's anchor opens in the Notebook place (NB-30):
 * `#backup` the Back up window, `#whats-new` "Changed since you marked it,"
 * `#labels` the page of labels (E338), and `#q=` the list filtered by its words (search's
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
