// src/lib/desk-search-pane.mjs
//
// The rules behind /desk's Search pane (STUDY-DESK.md, "Order of work", 3m):
// where a result goes, which books the pane's book menu offers, how long a
// query must be, and what its "add to a sheet" controls say. Pure and
// unit-tested; the pane that draws it is src/scripts/desk/search-pane.js, which
// takes what a search finds from search-core.js and never copies its parsing.
//
// BVJ's answers (2026-11-01, 3m):
// - the pane stands alone, and its book menu offers "The book I’m reading
//   (John)", which sets the filter to that book and keeps it when the LIT tab
//   moves;
// - a glossary result opens in the pane, an article result in a new tab, and
//   a verse or topic result moves the LIT tab; an intro result opens in a
//   new tab like an article's (a Book Intro pane showed it from E53 to E173);
// - results can go on an open Sheets pane's sheet: the checked ones, from the
//   strip under the verse group's title (E117), or one with a row's +. The
//   chapters by topic and the Greek's verses have the same (E166).

import { BOOKS, BOOK_ORDER, bookKeyToLabel } from "../data/books.js";
import { hasGreek } from "./greek-detect.mjs";
import { checkedVerses } from "./desk-sheet-gather.mjs";

/** The shortest query searched as the tray does (a Greek query has no minimum). */
export const MIN_QUERY_LEN = 3;

/** How many verse rows show before "Show more". */
export const PAGE = 20;

/** The book menu's value for "The book I’m reading". */
export const READING = "@reading";

/**
 * Whether a query is long enough to search: three letters, or any Greek
 * letters while the Greek is searched at all (ὁ, ἐν). The tray's `longEnough`.
 */
export function longEnoughQuery(text, greekOn = false) {
  const q = String(text ?? "").trim();
  return q.length >= MIN_QUERY_LEN || (Boolean(greekOn) && hasGreek(q));
}

/**
 * Where a result's address goes:
 * - `{ type: "passage", bookKey, chapter, verse }`: a chapter of the LIT (verse
 *   null when the address names none, or a topic's whole chapter), which moves
 *   the LIT pane;
 * - `{ type: "glossary", id }`: an entry, which opens in the pane;
 * - `{ type: "tab", href }`: anything else (an article, an introduction, a
 *   page of the site, another site), which opens in a new tab. An
 *   introduction has no pane of its own (E173).
 * A verse range `#v16-18` goes to its first verse.
 */
export function resultTarget(href) {
  const raw = String(href ?? "");
  let url;
  try {
    url = new URL(raw, "https://local.invalid");
  } catch (_) {
    return { type: "tab", href: raw };
  }
  if (url.origin !== "https://local.invalid") return { type: "tab", href: raw };
  const path = url.pathname.replace(/\/+$/, "");
  if (path === "/glossary") {
    let id = "";
    try { id = decodeURIComponent(url.hash.slice(1)); } catch (_) { id = url.hash.slice(1); }
    return id ? { type: "glossary", id } : { type: "tab", href: raw };
  }
  const m = /^\/([0-9a-z]+)-(\d+)$/.exec(path);
  if (m && Object.hasOwn(BOOKS, m[1])) {
    const chapter = Number(m[2]);
    if (chapter >= 1 && chapter <= BOOKS[m[1]]) {
      const v = /^#v(\d+)(?:-\d+)?$/.exec(url.hash);
      return { type: "passage", bookKey: m[1], chapter, verse: v ? Number(v[1]) : null };
    }
  }
  return { type: "tab", href: raw };
}

/**
 * The book menu's options: All books, "The book I’m reading (John)" when there
 * is one, then every book in Bible order. `reading` is a book key or null.
 */
export function bookOptions(reading = null) {
  const out = [{ value: "", label: "All books" }];
  if (reading && Object.hasOwn(BOOKS, reading)) {
    out.push({ value: READING, label: `The book I’m reading (${bookKeyToLabel(reading)})` });
  }
  for (const key of BOOK_ORDER) out.push({ value: key, label: bookKeyToLabel(key) });
  return out;
}

/**
 * The book filter a menu choice sets: "" for all books, the book being read
 * for "The book I’m reading", else the book chosen. A book the corpus doesn't
 * have is no filter. Choosing "The book I’m reading" fixes the book at that
 * moment, so the list holds still when the LIT pane moves.
 */
export function bookFilterFor(choice, reading = null) {
  if (choice === READING) return reading && Object.hasOwn(BOOKS, reading) ? reading : "";
  return typeof choice === "string" && Object.hasOwn(BOOKS, choice) ? choice : "";
}

/** A verse row's reference, as the sheet rules take it. */
export const verseRef = (hit) => ({ bookKey: hit.bookKey, chapter: hit.chapter, verse: hit.verse });

/** The name of a verse row's + button. */
export const addVerseLabel = (hit) => `Add ${bookKeyToLabel(hit.bookKey)} ${hit.chapter}:${hit.verse} to the sheet`;

/** The name of a chapter row's + button (a chapter by topic, which goes whole; E166). */
export const addChapterLabel = (c) => `Add ${bookKeyToLabel(c.bookKey)} ${c.chapter} to the sheet`;

/*
 * The strip's buttons (E117; BVJ, 2026-11-12, option A): what they say for
 * `k` of `total` verses checked, in /search's words (`checkedVerses`,
 * desk-sheet-gather.mjs), so each place teaches the other. With none checked
 * they say "checked verses", never "0 verses", and are disabled with the
 * strip's line as their reason. The chapters by topic take the noun
 * "chapter" (E166), as on /search.
 */

/**
 * The strip's main button while a Sheets pane shows a sheet: "Add 3 verses to
 * “Romans 8 study”". The sheet's name is in curly quotes, any quotes inside
 * it turned single. A long name is cut with "…" by the stylesheet only, so
 * the accessible name stays whole.
 */
export function addCheckedLabel(name, k, total, noun = "verse") {
  const quoted = String(name ?? "").replace(/“/g, "‘").replace(/”/g, "’");
  return `Add ${k > 0 ? checkedVerses(k, total, noun) : `checked ${noun}s`} to “${quoted}”`;
}

/** "New sheet of 3 verses": the main button with no sheet showing, the second beside "Add" otherwise. */
export const newSheetLabel = (k, total, noun = "verse") =>
  `New sheet of ${k > 0 ? checkedVerses(k, total, noun) : `checked ${noun}s`}`;

/** The strip's third button, which opens the pick window of every sheet (E167). */
export const CHOOSE_SHEET = "Choose a sheet…";

/** "Bible order", the verse group's sort, a toggle on its title line (E117). */
export const BIBLE_ORDER = "Bible order";

/** How many of `total` rows show after one more page, and how many remain hidden. */
export function nextPage(shown, total, page = PAGE) {
  const next = Math.min(total, Math.max(0, shown) + page);
  return { shown: next, hidden: total - next };
}

/**
 * What a plain click on a passage result says it did (E34; BVJ, 2026-11-05:
 * a result offers the LIT tab or the passage's page, and the LIT tab choice
 * says which happened). `outcome` is desk-page.js's `showPassage`: "moved"
 * the LIT tab the others follow, or "opened" a new one in the working pane
 * (Featherboa's Phase 9b: nothing is replaced, so nothing else can happen).
 * `label` is the passage, "John 3:16". Empty for anything else. `back` names
 * where the moved tab's “←” goes (E168), given once a visit by the pane, so
 * the reader learns where the button is.
 */
export function passageMoveMessage(outcome, label, back = "") {
  if (outcome === "moved" && back) return `The LIT tab moved to ${label}. To go back to ${back}, press ← on its bar.`;
  if (outcome === "moved") return `The LIT tab moved to ${label}.`;
  if (outcome === "opened") return `A LIT tab opened at ${label}.`;
  return "";
}

/**
 * Each kind's name as the old panes' menus named it, for the words of a pane
 * the desk opened in another's place (E127). Only the Collections pane still
 * asks (collections/collection-pane.js), and nothing draws it on /desk since
 * Phase 9b: Phase 9d draws collections as places. Scripture's tabs are named
 * by desk-page.js.
 */
const KIND_LABELS = Object.freeze({
  lit: "The LIT",
  mine: "Notes",
  verse: "This verse",
  footnotes: "Footnotes",
  greek: "Greek",
  sheet: "Sheets",
  collection: "Collections",
  search: "Search",
});
const kindLabel = (kind) => KIND_LABELS[kind] ?? kind;

/**
 * The undo bar's words for a pane the desk opened in place of another (E127;
 * BVJ, 2026-11-12): "Sheets shown in place of Greek." `extra` is a sentence
 * of what else happened; `at` is the passage a LIT pane opened at.
 */
export function replacedMessage(kind, replacedKind, { at = "", extra = "" } = {}) {
  const what = kind === "lit" && at ? `${kindLabel(kind)} shown at ${at}` : `${kindLabel(kind)} shown`;
  return `${what} in place of ${kindLabel(replacedKind)}.${extra ? ` ${extra}` : ""}`;
}

const NO_WAY = {
  lit: { a: "a LIT pane", open: "open the passage on its page" },
  sheet: { a: "a Sheets pane", open: "open the sheet on its page", page: "Sheets open on their own page." },
  collection: { a: "a Collections pane", open: "open the collection on its page", page: "Collections open on their own page." },
  greek: { a: "a Greek pane", open: "open the word on its page" },
  search: { a: "a Search pane", open: "use the search page" },
  mine: { a: "a Notes pane", open: "open My Notebook" },
};

/**
 * The notice for something the desk couldn't show in a pane: why, and the
 * way on (the notice's link, `noWayLinkLabel`). `reason` "page": it opens on
 * its own page, as a sheet and a collection do until Phase 9d draws them
 * inside Study (desk-page.js's `showSheet`). The Collections pane, parked
 * since Phase 9b, gave the other two: "full" (no pane could make way) and
 * "window" (the window can't hold another).
 */
export function noWayMessage(kind, reason) {
  const w = NO_WAY[kind] ?? { a: "another pane", open: "open it on its page" };
  if (reason === "page") return w.page ?? "It opens on its own page.";
  if (reason === "window") {
    return `There’s no room for ${w.a} in a window this size. Make the window larger or close a pane and try again, or ${w.open}.`;
  }
  return `There’s no room for ${w.a}. Close a pane and try again, or ${w.open}.`;
}

/**
 * The words of that notice's link. `what` is the passage ("John 3:16") for a
 * LIT pane; the others need none.
 */
export function noWayLinkLabel(kind, what = "") {
  if (kind === "lit") return `Open ${what}`;
  if (kind === "sheet") return "Open the sheet";
  if (kind === "collection") return "Open the collection";
  if (kind === "greek") return "Open the Greek word";
  if (kind === "mine") return "Open My Notebook";
  return "Open the search page";
}

/** The name of a result's link to its passage's own page, which opens in a new tab (E34). */
export const pageLinkLabel = (label) => `Open ${label} on its page, in a new tab`;


/**
 * The words of the pane's link to /search (E115): "Open the search page" while
 * no search has run (the box is empty), "See results on the search page" once one has.
 */
export const pageLinkText = (searched) =>
  searched ? "See results on the search page" : "Open the search page";
