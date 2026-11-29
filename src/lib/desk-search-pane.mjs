// src/lib/desk-search-pane.mjs
//
// The rules behind Study's Search tab (STUDY-DESK.md, "Order of work", 3m;
// rewritten in Featherboa's Phase 9b2 to be /search's tabs and rows): where a
// result goes, which books the book menu offers, how long a query must be,
// which tab a search shows, what the tab keeps over a reload, and the words of
// Select's foot bar. Pure and unit-tested; the tab that draws it is
// src/scripts/desk/search-pane.js, which takes what a search finds from
// search-core.js and never copies its parsing.
//
// BVJ's answers (2026-11-01, 3m):
// - the tab stands alone, and its book menu offers "The book I’m reading
//   (John)", which sets the filter to that book and keeps it when the LIT tab
//   moves;
// - a glossary result opens in the tab, an article result in a new tab, and
//   a verse or topic result moves the LIT tab; an intro result opens in a
//   new tab like an article's (a Book Intro pane showed it from E53 to E173);
// - results can go on a sheet, from Select's foot bar as on /search (SE-27,
//   SE-28; E117 and E166 drew the per-group strips that bar replaced).

import { BOOKS, BOOK_ORDER, bookKeyToLabel } from "../data/books.js";
import { hasGreek } from "./greek-detect.mjs";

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
 * - `{ type: "glossary", id }`: an entry, which opens in the tab;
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

/** How many of `total` rows show after one more page, and how many remain hidden. */
export function nextPage(shown, total, page = PAGE) {
  const next = Math.min(total, Math.max(0, shown) + page);
  return { shown: next, hidden: total - next };
}

/** Why a Greek query leaves the other tabs unavailable (Q77), as /search says it. */
export const GREEK_ONLY_REASON = "Greek letters, Strong’s numbers, and search commands are searched in the Greek only.";

/** The field's placeholder while the Greek tab is chosen, as /search's. */
export const GREEK_PLACEHOLDER = "Try πίστις.gen or *.aor.impv";

/**
 * What the tab keeps over a reload (Phase 9b2): the question and the tab the
 * reader chose. `tab` is null for none chosen (the tab a search opens on is
 * the search's to pick), and for an id that isn't among `validTabs` (a tab the
 * page no longer shows, as the Greek's with the preview off).
 *
 * @param {{ q?: unknown, tab?: unknown } | null | undefined} saved
 * @param {string[]} validTabs  tab ids the page shows
 */
export function normalizeSaved(saved, validTabs) {
  const q = typeof saved?.q === "string" ? saved.q.trim() : "";
  const tab = typeof saved?.tab === "string" && validTabs.includes(saved.tab) ? saved.tab : null;
  return { q, tab };
}

/**
 * The tab a search shows. A Greek query is searched in the Greek alone, so it
 * shows the Greek whatever was chosen (Q77). Otherwise the reader's choice, if
 * it is a tab the page shows, else `opening`, the tab a search opens on (never
 * the Greek).
 *
 * @param {{ chosen: string|null, opening: string, greekQuery: boolean, validTabs: string[] }} state
 */
export function activeTab({ chosen, opening, greekQuery, validTabs }) {
  if (greekQuery && validTabs.includes("greek")) return "greek";
  if (chosen && validTabs.includes(chosen)) return chosen;
  return opening;
}

/** Which of Select's kinds a tab's rows are of, or null for a tab whose rows can't be chosen. */
export function pickKindFor(tab) {
  return tab === "keyword" || tab === "subject" || tab === "greek" ? tab : null;
}

/**
 * The Greek word a search prefers: the lemma written `prefer` (the Greek's
 * "Find this word"), else the commonest. Null for no words.
 */
export function preferredLemma(lemmas, prefer = null) {
  if (!lemmas?.length) return null;
  const want = typeof prefer === "string" ? prefer.normalize("NFC") : null;
  return (want && lemmas.find((l) => String(l.lemma).normalize("NFC") === want)) || lemmas[0];
}

/** The foot bar's count: "3 chosen" (Select, SE-27). */
export const chosenCount = (k) => `${k} chosen`;

/** The foot bar's main button when a Sheets pane shows a sheet: "Add to “Romans 8 study”". */
export function addToNamedLabel(name) {
  const quoted = String(name ?? "").replace(/“/g, "‘").replace(/”/g, "’");
  return `Add to “${quoted}”`;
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
 * asks (collections/collection-pane.js), and since Phase 9d it never needs
 * to: a sheet in a collection opens as its own place, in no pane's place
 * (desk-page.js's `showSheet`). Phase 11 takes this out with the pane's
 * redraw. Scripture's tabs are named by desk-page.js.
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
 * its own page; "full": no pane could make way; "window": the window can't
 * hold another. Since Phase 9d no caller gives a reason (a sheet and a
 * collection are places, desk-page.js's `showSheet`); the Collections pane
 * keeps the branch until Phase 11 redraws it.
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
