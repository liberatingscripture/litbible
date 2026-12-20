// src/scripts/desk/search-pane.js
//
// Study's Search tab (STUDY-DESK.md, "Order of work", 3m; rewritten in
// Featherboa's Phase 9b2, SITE-FEATHERBOA.md, "Search"): /search's tabs and
// rows, in a tab, with results that move the LIT tab instead of leaving the
// page. It is a third UI beside searchbar.js (the tray) and search.js
// (/search), and like them it calls search-core.js for everything that must
// agree (reference parsing, the verse-index scanner, Pagefind queries,
// bucketing, topics, the Greek) and src/lib/search-rows.mjs for the rows, so a
// verse looks here as it does there ("The same rows everywhere", SE-31). The
// pure rules (where a result goes, the book menu, which tab shows, what is
// kept) are src/lib/desk-search-pane.mjs. Reached only from desk-panes.js, so
// a reader without Study downloads none of it.
//
// What it is: one field; under it English or the Greek, where the Greek is
// searched (src/lib/search-language.mjs), with the book menu, the sort, and
// Select at that line's right end; and one row of tabs with their counts
// (Scripture, Chapters, Glossary, Articles, Introductions, and Notebook), a
// search opening on `openingTab`. The Greek has no tabs: its results are of
// one kind.
// A Greek query (Greek letters, a Strong’s number, a command) is searched in
// the Greek alone, and choosing English clears the field (Q77, E284). "Build
// a search…" is one quiet link in the field's row, shown only while the Greek
// is chosen (GK-34 to GK-39).
//
// BVJ's answers kept from the old pane (2026-11-01 and after):
// - **It stands alone.** The book menu offers "The book I’m reading (John)";
//   choosing it fixes the filter to that book, which stays when the LIT tab
//   moves, so the list holds still.
// - **A glossary result opens in the tab** (the entry cloned from /glossary/,
//   fetched once a visit) with "Back to results" and "Open in the glossary";
//   an article or an introduction opens in a new tab. A verse or topic result
//   moves the LIT tab (`env.showPassage`) with a plain click, and is a real
//   link otherwise, so a modified or middle click opens its page in a new tab
//   (which is why the row has no second "open its page" link, as the old
//   pane's had, E34) and ref-preview.js previews it on hover.
// - **Both ways to read a passage** (E34): the note line says which happened
//   (`passageMoveMessage`). The first move of a visit also says where the LIT
//   tab’s way back is, “← John 3:16” on its bar (E168; `env.backPlace`).
// - **Results go on a sheet** as /search's Select does (SE-27, SE-28, Q79):
//   "Select" at the tab row's right end draws a box on each Scripture,
//   Chapters, and Greek row, and a foot bar reads "3 chosen · Add to
//   sheet… · Cancel". The rules and the one transaction are the same as
//   /search's (desk-sheet-gather.mjs). /search's own Select
//   (sheets/search-sheet.js) is a singleton on the page's fixed ids and cannot
//   take a tab's root, so the tab draws its own from the same rules. A sheet
//   a Sheets pane shows is added to by name (a sheet's own pane, beside
//   it); a new one opens as its place (Q203; `env.showSheet`, Phase 9d),
//   Back returning to the search. A Greek verse matched
//   twice has two rows and one check, since the verse is what goes (E166).
// - **The Greek** (rules 15 and 17 of the desk's CLAUDE.md; only while
//   greekSearchEnabled()): one query never gets both English and Greek. It is
//   searchGreekAuto, said back as the Greek tab says it, with the credit under
//   every Greek group (a license requirement). A Greek result opens its word
//   in a Greek pane and moves the LIT tab there (`env.openGreekHit`).
//
// What it keeps (Phase 9b2): the question and the tab the reader chose, over a
// reload, through `saved` and `onSave` (desk-panes.js writes them with the
// pane). Nothing else of a search is stored. `setQuery` is the way in for the
// Greek's "Find this word" and the header's magnifier.

import { canEdit } from "../../lib/desk-records.mjs";
import { makeInert } from "../../lib/desk-inert.mjs";
import { planSave } from "../../lib/desk-store-core.mjs";
import {
  GREEK_PLACEHOLDER,
  MIN_QUERY_LEN,
  PAGE,
  READING,
  activeTab,
  addToNamedLabel,
  bookFilterFor,
  bookOptions,
  chosenCount,
  longEnoughQuery,
  nextPage,
  normalizeSaved,
  passageMoveMessage,
  pickKindFor,
  preferredLemma,
  resultTarget,
  verseRef,
} from "../../lib/desk-search-pane.mjs";
import { BOOK_ORDER } from "../../data/books.js";
import { introPath, passageLabel } from "../../lib/desk-passage.mjs";
import { addableSheets, planAddPassages } from "../../lib/desk-sheet-add.mjs";
import {
  commonLabel,
  gatherMessage,
  passagesFromChapters,
  passagesFromVerses,
  roomOnSheet,
  searchSheetTitle,
} from "../../lib/desk-sheet-gather.mjs";
import {
  chaptersLineHtml,
  glossaryLineEntries,
  glossaryLineHtml,
  openingTab,
  referenceRowsHtml,
  renderTabs,
  seeAllHref,
  titleRowHtml,
  verseRowsHtml,
  visibleTabs,
} from "../../lib/search-rows.mjs";
import { LANGUAGES, SEARCH_IN, languageSwitch } from "../../lib/search-language.mjs";
import { verseCount } from "../../data/verse-counts.js";
import { passageReference, sheetName } from "../../lib/desk-sheet-passages.mjs";
import { COLLECTION_LIMITS } from "../../lib/desk-collection-format.mjs";
import { NOTEBOOK_GROUP_TITLE } from "../../lib/desk-search.mjs";
import { createSheet, makeModule } from "../../lib/desk-sheets.mjs";
import { creditHtml } from "../../lib/greek-credits.mjs";
import {
  bookKeyToLabel,
  bucketSearchResults,
  buildPfQuery,
  enrichSearchResult,
  escapeHtml,
  fuzzyTopicSuggestions,
  glossaryTermFromResult,
  glossaryTermsFromDom,
  greekListsNotes,
  greekOfferFor,
  greekOfferLine,
  greekSearchEnabled,
  highlightVerseHit,
  isGreekQuery,
  loadDeskSearch,
  loadGreekSearch,
  loadPagefind,
  loadTopicsIndex,
  loadVerseIndex,
  makeStudyJumpHref,
  normalizePhrase,
  parseBookOnly,
  parseReference,
  parseReferenceJump,
  pickAnchorHref,
  rankVerseHits,
  referenceJumpLabel,
  scriptureResultTitle,
  searchVerses,
  topicMatches,
  topicsIndexSubjectItem,
  verseHitHref,
  verseHitLabel,
  VERSES_FAILED,
} from "../search-core.js";
import { addTarget, onAddTarget } from "./sheets/sheet-pane.js";
import { askReveal } from "./sheets/sheet-reveal.js";
import { OFFER_TYPE, holdOffer, releaseOffer } from "./sheets/sheet-offers.js";
import { dragOffer } from "./drag-offers.js";
import { undoEntry } from "./history.js";
import { showUndo } from "./undo-bar.js";
import { buttons, chosenMark, make } from "./dom.js";
import { newTabMark } from "./glyphs.js";
import { dateWords, plural } from "./desk-text.js";
import { openPickWindow } from "./pick-window.js";

const button = buttons("kit-btn kit-btn--plain");

/** A verse hit's key among the checked ones, as desk-sheet-gather.mjs keys a verse (and the rows' `data-pick`). */
const hitKey = (hit) => `${hit.bookKey} ${hit.chapter}:${hit.verse}`;
/** A chapter's key among the checked ones. */
const chapterKey = (c) => `${c.bookKey} ${c.chapter}`;

// The tabs whose rows can be chosen and go on a sheet, as /search's (KINDS in
// sheets/search-sheet.js): the verses (E117), the chapters by topic, each
// going whole, and the Greek's verses (E166). Each keeps its own checks; a new
// kind joins this table.
const PICKS = {
  keyword: { noun: "verse", key: hitKey },
  subject: { noun: "chapter", key: chapterKey, whole: true },
  greek: { noun: "verse", key: hitKey },
};
const PICK_KINDS = Object.keys(PICKS);

/** `list` with one of each by `key`, in order: a Greek verse can hold several matches. */
function onceEach(list, key) {
  const seen = new Set();
  return list.filter((r) => {
    const k = key(r);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** A Greek hit as the sheet rules take a verse. */
const greekRef = (hit) => ({ bookKey: hit.book, chapter: hit.chapter, verse: hit.verse });

const BASE = String(import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");

// The Greek search itself, loaded by the tab's first Greek query, and the
// commands window, loaded when it is asked for (LG-6). Whatever draws a Greek
// result runs after that search, so `gk` is set by then.
let gk = null;
const withGreek = async () => (gk ||= await loadGreekSearch());
let commands = null;
const withCommands = () => import("../greek-commands.js").then((m) => (commands = m));
const DEBOUNCE = 120; // as the tray
const CHOICES = 10; // Greek words offered at a time
const GREEK_AROUND = 3; // words of a Greek row's verse kept either side of the word (E167)

/** `decodeURIComponent` that leaves a malformed escape as it is, so one bad link can't stop an entry drawing. */
function safeDecode(text) {
  try {
    return decodeURIComponent(text);
  } catch (_) {
    return text;
  }
}

/** Open a link in a new tab, as every link that leaves /desk does. */
function awayTab(a) {
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

/**
 * A row that opens its page in a new tab (an article, an introduction; E173)
 * says so on its title's line: Study's own mark and words (E71), which the
 * kit's new-tab rule leaves alone, put before the excerpt, a block the kit's
 * mark would follow onto a line of its own.
 */
function awayRow(a) {
  awayTab(a);
  if (a.querySelector(".desk-newtab")) return a;
  const said = [newTabMark(), make("span", "sr-only", " (opens in a new tab)")];
  const excerpt = a.querySelector(".search-row__excerpt");
  if (excerpt) excerpt.before(...said);
  else a.append(...said);
  return a;
}

/** A click that asks for the link's own behavior: a new tab, a window, a download. */
const modified = (e) => e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

/** A topic result's place in the Bible, for the tab's book order (as /search sorts them). */
function bookOrderOf(href) {
  const t = resultTarget(href);
  if (t.type !== "passage") return [9999, 0];
  const at = BOOK_ORDER.indexOf(t.bookKey);
  return [at < 0 ? 9999 : at, t.chapter];
}

/* ── The glossary, fetched once a visit ──────────────────────────────── */

let glossaryPromise = null;

/** Map(entry id → its <article> on /glossary/). A failed fetch is forgotten, so Try again asks again. */
function loadGlossary() {
  glossaryPromise ||= fetch(`${BASE}glossary/`, { credentials: "same-origin" })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.text();
    })
    .then((html) => {
      const page = new DOMParser().parseFromString(html, "text/html");
      const entries = new Map();
      for (const a of page.querySelectorAll("article.entry[data-entry]")) entries.set(a.getAttribute("data-entry"), a);
      if (!entries.size) throw new Error("no entries");
      return entries;
    });
  glossaryPromise.catch(() => {
    glossaryPromise = null;
  });
  return glossaryPromise;
}

/* ── The tab ──────────────────────────────────────────────────────────── */

// Whether a note line has said where the LIT tab's “←” is (E168): once a
// visit, in whichever Search tab moves the LIT tab first.
let backTold = false;

/**
 * @param {{ paneId: string, env: object, getPlace: () => { bookKey: string },
 *   sheets?: { addTarget: Function, onAddTarget: Function },
 *   saved?: { q?: string, tab?: string|null } | null,
 *   onSave?: ((state: { q: string, tab: string|null }) => void) | null }} options
 *   `env` is desk-page.js's: `store`, `ctx`, `showPassage(passage, { beside })`,
 *   `showSheet(id, paneId)`, `openGreekHit(hit, paneId)` and `backPlace()`,
 *   where the leading LIT tab's “←” goes (E168). `getPlace` is the passage
 *   being read, for "The book I’m reading". `sheets` is where the foot bar
 *   adds by name: the open Sheets panes (`sheet-pane.js`) unless a test hands
 *   in its own `{ addTarget, onAddTarget }`. `saved` is what `onSave` last
 *   said: the question is put in the field and searched, and the tab chosen.
 * @returns {{ el: HTMLElement, focusField: () => void,
 *   setQuery: (q: string, options?: { tab?: string|null, exact?: boolean, prefer?: string|null }) => void,
 *   destroy: () => void }}
 */
export function createSearchPane({ paneId, env, getPlace, sheets = { addTarget, onAddTarget }, saved = null, onSave = null }) {
  const sfx = `-${paneId}`;
  const store = env.store ?? null;
  const greekOn = greekSearchEnabled();
  const tabs = visibleTabs({ desk: true });
  // What `chosen` may be: a tab, or the Greek.
  const tabIds = [...tabs.map((t) => t.id), ...(greekOn ? ["greek"] : [])];
  const el = make("div", "desk-stab");

  // ---- the parts ----

  const form = make("form", "desk-stab__form");
  form.setAttribute("role", "search");
  form.setAttribute("aria-label", "Search the LIT");
  form.noValidate = true;
  const input = make("input", "kit-field desk-stab__input");
  input.type = "search";
  input.id = `deskSearchField${sfx}`;
  input.name = "q";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.setAttribute("aria-label", "Search the LIT");
  const defaultPlaceholder = "Search";
  input.placeholder = defaultPlaceholder;
  // "Build a search…": one quiet link, only while the Greek is chosen.
  const buildBtn = make("button", "kit-inline desk-stab__build", "Build a search…");
  buildBtn.type = "button";
  buildBtn.hidden = true;
  buildBtn.setAttribute("aria-haspopup", "dialog");
  buildBtn.dataset.buildSearch = "";
  form.append(input, buildBtn);

  // English or the Greek, under the field.
  const languageEl = make("div", "search-language");
  languageEl.hidden = !greekOn;
  const languages = make("div", "kit-choices kit-segments");
  languages.setAttribute("role", "radiogroup");
  languages.setAttribute("aria-label", SEARCH_IN);
  for (const { id, label } of LANGUAGES) {
    const radio = make("button", "kit-tab");
    radio.type = "button";
    radio.id = `deskSearchLanguage${sfx}-${id}`;
    radio.dataset.language = id;
    radio.setAttribute("role", "radio");
    radio.append(chosenMark(), make("span", null, label));
    languages.append(radio);
  }
  // "Notebook results" (E11) sits beside English | Greek (E283, BVJ
  // 2026-12-08): the reader's notes are the one thing a Greek search lists
  // beside the Greek, so the choice goes with the choice of language. The
  // book menu comes between them (E284, below).
  const notesSlot = make("span", "desk-stab__notes");
  notesSlot.hidden = true;

  // The sort at the languages' line's right end (the tabs', where the Greek
  // isn't searched, with the book menu), and the row of tabs (SE-09, SE-27).
  const barRow = make("div", "search-bar-row desk-stab__bar");
  const tabsEl = make("div", "kit-tabs search-tabs");
  tabsEl.id = `deskSearchTabs${sfx}`;
  tabsEl.setAttribute("aria-label", "Kinds of result");
  const tools = make("div", "search-tools desk-stab__tools");
  const bookSel = make("select", "kit-field desk-stab__select desk-stab__select--book");
  bookSel.id = `deskSearchBook${sfx}`;
  bookSel.setAttribute("aria-label", "Book");
  const reading = () => getPlace()?.bookKey ?? null;
  for (const o of bookOptions(reading())) {
    const opt = make("option", null, o.label);
    opt.value = o.value;
    bookSel.append(opt);
  }
  const sortSel = make("select", "kit-field search-sort desk-stab__select");
  sortSel.id = `deskSearchSort${sfx}`;
  sortSel.setAttribute("aria-label", "Sort");
  for (const [value, label] of [["relevance", "Relevance"], ["order", "Bible order"]]) {
    const opt = make("option", null, label);
    opt.value = value;
    sortSel.append(opt);
  }
  sortSel.hidden = true;
  // Select is at the status's right end, just over the results (E284).
  const selectBtn = make("button", "kit-btn kit-btn--plain search-tools__select", "Select");
  selectBtn.type = "button";
  selectBtn.setAttribute("aria-pressed", "false");
  selectBtn.hidden = true;
  if (greekOn) {
    languageEl.append(languages, bookSel, notesSlot);
    tools.append(sortSel);
  } else {
    languageEl.append(languages, notesSlot);
    tools.append(bookSel, sortSel);
  }
  if (greekOn) barRow.setAttribute("data-languages", "");
  barRow.append(languageEl, ...(greekOn ? [tools, tabsEl] : [tabsEl, tools]));

  // What English does on a Greek query (clears it, E284; never shown), and
  // the status; one polite region for the tab, always in the tree, so a
  // screen reader hears its text change (DK-2). The visible lines carry the
  // same words and are not live.
  const reasonEl = make("p", "search-status desk-stab__reason");
  reasonEl.id = `deskSearchReason${sfx}`;
  reasonEl.hidden = true;
  const language = languageSwitch(languages, { onPick: pickLanguage, reasonEl });
  const live = make("p", "sr-only");
  live.setAttribute("role", "status");
  const status = make("p", "search-status desk-stab__status");
  const statusRow = make("div", "search-status-row desk-stab__status-row");
  statusRow.append(status, selectBtn);
  const note = make("p", "search-note desk-stab__note");
  note.hidden = true;
  // A single word that is also a Greek one ("pistis") searches as English,
  // and one line under the status offers the Greek (BVJ, 2026-11-04), as on
  // /search: its button turns the search to the Greek. Not live, like /search's.
  const offerEl = make("p", "greek-offer desk-stab__offer");
  offerEl.hidden = true;
  let entryNote = null;

  const top = make("div", "desk-stab__top");
  top.append(form, barRow, reasonEl, statusRow, offerEl, note);

  const main = make("div", "desk-stab__main");
  const refBox = make("div", "search-answers");
  const groupsEl = make("div", "desk-stab__groups");
  groupsEl.setAttribute("role", "tabpanel");
  groupsEl.tabIndex = -1;
  main.append(refBox, groupsEl);

  // Select's foot bar: "3 chosen · Add to sheet… · Cancel" (SE-27).
  const pickbar = make("div", "search-pickbar desk-stab__pickbar");
  pickbar.hidden = true;
  const pickRow = make("div", "search-pickbar__row");
  const pickCount = make("span", "search-pickbar__count");
  pickCount.setAttribute("role", "status");
  const addNamed = make("button", "kit-btn kit-btn--filled search-pickbar__named");
  addNamed.type = "button";
  addNamed.hidden = true;
  const addBtn = make("button", "kit-btn kit-btn--filled search-pickbar__add", "Add to sheet…");
  addBtn.type = "button";
  addBtn.setAttribute("aria-haspopup", "dialog");
  const cancelBtn = make("button", "kit-btn kit-btn--tinted search-pickbar__cancel", "Cancel");
  cancelBtn.type = "button";
  pickRow.append(pickCount, addNamed, addBtn, cancelBtn);
  pickbar.append(pickRow);

  const entryBox = make("div", "desk-stab__entry");
  entryBox.hidden = true;
  el.append(live, top, main, pickbar, entryBox);

  // ---- state ----

  let book = ""; // the book filter: "" or a book key (never "@reading": that sets a book)
  let chosen = null; // the tab the reader chose, "greek" for the Greek, or null for the tab a search opens on
  let english = null; // the tab chosen before the Greek was, for the way back to it
  let seq = 0; // a newer search cancels an older one (as the tray's searchSeq)
  let timer = 0;
  let destroyed = false;
  let last = null; // what the results on screen were drawn from
  let shown = {}; // rows showing per tab, for "Show more"
  let greekState = { lemmaId: null, exact: false, prefer: null }; // the Greek word chosen, "Exact form only", the word a caller prefers
  let greekHits = []; // the hits the Greek rows on screen were drawn from, by index
  let entrySeq = 0;
  let mainScroll = 0;
  let openedFrom = null; // the result that opened the glossary entry, to give focus back
  let busy = false; // a sheet is being written
  let chooser = null; // the "Add to sheet…" window, while open (E167)
  let selecting = false;
  let refocusTab = false;
  const checked = Object.fromEntries(PICK_KINDS.map((kind) => [kind, new Set()]));
  let checkedFor = null; // the query they belong to
  let topics = null; // loadTopicsIndex's, once
  let deskPart = null; // the notebook's search, once loaded
  let notesBox = null;

  // What onSave last heard, so a settled search that changes nothing says nothing.
  let emitted = null;
  const emit = (q) => {
    const key = JSON.stringify([q, chosen]);
    if (key === emitted) return;
    emitted = key;
    onSave?.({ q, tab: chosen });
  };

  // The live region is cleared and filled a frame later, so the same words
  // twice in a row are heard twice. `parts` are the words with some set
  // apart (a Greek word set as Greek, Q239), heard the same way.
  const hear = (text, parts = null) => {
    live.textContent = "";
    if (!text) return;
    requestAnimationFrame(() => {
      if (destroyed) return;
      if (parts?.length) live.replaceChildren(...parts.map((p) => (typeof p === "string" ? p : p.cloneNode(true))));
      else live.textContent = text;
    });
  };
  const say = (text, parts = null) => {
    if (parts?.length) status.replaceChildren(...parts);
    else status.textContent = text;
    hear(text, parts);
  };
  const tell = (text) => {
    const line = entryBox.hidden || !entryNote ? note : entryNote;
    line.textContent = text;
    line.hidden = !text;
    hear(text);
  };

  // A control pressed in the results is rebuilt by the search it starts, so
  // its replacement takes focus once the results are drawn (DK-4).
  let pendingFocus = null;
  const settleFocus = () => {
    if (!pendingFocus) return;
    const key = pendingFocus;
    pendingFocus = null;
    // Only from where focus was dropped: a reader who has gone on typing keeps the field.
    const at = document.activeElement;
    if (at && at !== document.body && !groupsEl.contains(at)) return;
    groupsEl.querySelector(`[data-focus-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
  };
  const runKeeping = (q, key) => {
    pendingFocus = key;
    run(q);
  };

  const searchable = (q) => longEnoughQuery(q, greekSearchEnabled()) || Boolean(parseReference(q) || parseBookOnly(q));
  const query = () => input.value.trim();

  // The notebook's search loads with Study's part; a run waits for it.
  loadDeskSearch()?.then((m) => {
    deskPart = m;
  });

  // ---- the book menu: "The book I’m reading" ----

  /** The reading option's label, from where the LIT tab is now. */
  function refreshReading() {
    const opt = bookSel.querySelector(`option[value="${READING}"]`);
    const key = reading();
    if (!opt || !key) return;
    const label = bookOptions(key)[1]?.label;
    if (label && opt.textContent !== label) opt.textContent = label;
  }
  // When the menu is focused or opened, so a reader sees the book now, not the
  // one at the tab's start.
  for (const type of ["focus", "pointerdown"]) bookSel.addEventListener(type, refreshReading);

  bookSel.addEventListener("change", () => {
    // "The book I’m reading" fixes the book at this moment; the menu then
    // shows that book, so a LIT tab moving on can't leave a stale label.
    book = bookFilterFor(bookSel.value, reading());
    bookSel.value = book;
    rerun();
  });

  sortSel.addEventListener("change", () => {
    shown = {};
    if (last && !last.greekOnly) render();
  });

  // ---- the tabs ----

  /** Draws the row of tabs with their counts, or the Greek, which has none: its results are of one kind. */
  function drawTabs(counts, active, { greekQuery = false } = {}) {
    const greek = active === "greek";
    tabsEl.hidden = greek;
    language.set({ greek, greekOnly: greekQuery });
    if (greek) tabsEl.replaceChildren();
    else renderTabs(tabsEl, { tabs, counts, active, onPick: pickTab, idPrefix: `deskSearchTab${sfx}` });
    groupsEl.setAttribute("role", greek ? "group" : "tabpanel");
    groupsEl.setAttribute("aria-labelledby", greek ? `deskSearchLanguage${sfx}-greek` : `deskSearchTab${sfx}-${active}`);
    // The row is rebuilt by a pick, so the one now selected takes focus back.
    if (refocusTab) {
      refocusTab = false;
      tabsEl.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true });
    }
    syncGreekChrome(active);
  }

  /** The Greek's field: its placeholder, and "Build a search…" beside it. */
  function syncGreekChrome(active) {
    const onGreek = greekSearchEnabled() && active === "greek";
    buildBtn.hidden = !onGreek;
    input.placeholder = onGreek ? GREEK_PLACEHOLDER : defaultPlaceholder;
  }

  function pickTab(id) {
    if (!tabs.some((t) => t.id === id)) return;
    refocusTab = true;
    chosen = id;
    shown = {};
    const q = query();
    emit(last?.q ?? (searchable(q) ? q : ""));
    if (!last || last.greekOnly) rerun();
    else render();
  }

  /**
   * English or the Greek: each is searched on its own, and going back to
   * English is going back to the tab it was on. English over a query that can
   * only be Greek clears the field (E284, BVJ 2026-12-08), and the reader types
   * again there.
   */
  function pickLanguage(id, { clear = false } = {}) {
    const greek = id === "greek";
    if (!greekOn) return;
    if (clear && !greek) {
      input.value = "";
      input.focus({ preventScroll: true });
      if (chosen === "greek") chosen = english;
      shown = {};
      rerun();
      return;
    }
    if (greek === (chosen === "greek")) return;
    if (greek) english = chosen;
    chosen = greek ? "greek" : english;
    shown = {};
    language.set({ greek });
    const q = query();
    emit(last?.q ?? (searchable(q) ? q : ""));
    rerun();
    // The first time the reader picks the Greek, the builder opens itself
    // beside the box, once, without taking focus (BVJ, 2026-10-14).
    if (greek) {
      withCommands()
        .then((m) => { if (!destroyed) m.openGreekCommandsOnce({ field: input, typeSelect: null, link: buildBtn }); })
        .catch((err) => console.error("Study: the search commands couldn’t load", err));
    }
  }

  // ---- asking ----

  function rerun() {
    const q = query();
    clearTimeout(timer);
    if (!q) return empty();
    if (searchable(q)) run(q);
    else tooShort();
  }

  /** What no search on screen leaves behind: the checks, the note, the results. */
  function clearSearch() {
    seq++;
    last = null;
    failedFilter = null;
    shown = {};
    // No search on screen: the checks went with it, as on /search.
    for (const set of Object.values(checked)) set.clear();
    checkedFor = null;
    refBox.replaceChildren();
    groupsEl.replaceChildren();
    setNotes(false);
    tell("");
    offerEl.hidden = true;
  }

  function drawIdle() {
    const active = activeTab({ chosen, opening: "keyword", greekQuery: false, validTabs: tabIds });
    drawTabs({}, active);
    syncSelect(active);
    return active;
  }

  function empty() {
    clearSearch();
    say("");
    const active = drawIdle();
    if (active === "greek") showGreekStart();
    else groupsEl.append(make("p", "desk-stab__empty", "Type a word, a topic, or a reference."));
    emit("");
  }

  function tooShort() {
    clearSearch();
    drawIdle();
    say(`Type ${MIN_QUERY_LEN} or more letters to search.`);
  }

  /** The Greek with nothing searched: examples where the results would be. */
  async function showGreekStart() {
    const my = seq;
    let m = null;
    try { m = await withGreek(); } catch (_) { /* the examples are a courtesy */ }
    if (destroyed || my !== seq || !m) return;
    const box = make("div", "greek-help desk-stab__help");
    box.append(m.exampleList(m.EXAMPLES.slice(0, 3), runExample));
    groupsEl.replaceChildren(box);
  }

  function runExample(text) {
    greekState = { lemmaId: null, exact: false, prefer: null };
    input.value = text;
    input.focus({ preventScroll: true });
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  input.addEventListener("input", () => {
    // A new query starts afresh: no chosen Greek word, no exact form.
    greekState = { lemmaId: null, exact: false, prefer: null };
    clearTimeout(timer);
    const q = query();
    if (!q) return empty();
    if (!searchable(q)) return tooShort();
    timer = window.setTimeout(() => run(q), DEBOUNCE);
  });
  // The browser's own clear (Escape, the field's x) sends `search` and no
  // `input` (LV3-1), which left the last results under an empty field. A
  // `search` with words in the field is Enter, which the submit below handles.
  input.addEventListener("search", () => {
    if (query()) return;
    clearTimeout(timer);
    greekState = { lemmaId: null, exact: false, prefer: null };
    empty();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearTimeout(timer);
    const q = query();
    if (!q) return;
    const jump = parseReferenceJump(q);
    // Enter on a reference moves the LIT tab there (the results still show).
    // The search first, since it clears the note the move leaves.
    if (searchable(q)) run(q);
    if (jump) goTo(jump);
  });

  // After a command search fails, "Build a search…" opens the builder at what
  // failed (its message's filter), as /search's does (Q234); the next run, or
  // a field left with no search, forgets it (run, clearSearch).
  let failedFilter = null;
  buildBtn.addEventListener("click", () => openBuilder(failedFilter));

  function openBuilder(filter = null) {
    withCommands()
      .then((m) => {
        if (destroyed) return; // closed while the commands window was loading (GF8a-12)
        return m.openGreekCommands({ field: input, filter, typeSelect: null });
      })
      .catch((err) => console.error("Study: the search commands couldn’t load", err));
  }

  function goTo(jump) {
    // "Matthew intro" opens the book's introduction on its page in a new tab,
    // as a result for one does (E173), rather than moving the LIT tab to
    // chapter 1. introPath returns null for anything but a book (SEC-1).
    if (jump.kind === "book" && jump.intro) {
      const href = introPath(jump.bookKey);
      if (!href) return;
      window.open(href, "_blank", "noopener,noreferrer");
      tell(`The ${bookKeyToLabel(jump.bookKey)} introduction opened in a new tab.`);
      return;
    }
    showHere(
      jump.kind === "ref"
        ? { bookKey: jump.bookKey, chapter: jump.chapter, verse: jump.verse ?? null }
        : { bookKey: jump.bookKey, chapter: 1, verse: null },
    );
  }

  /**
   * A passage shown in the leading LIT tab, or in one opened beside this
   * pane when there is none, by the desk's own move (`env.showPassage`), and
   * the reader told which happened (E34).
   */
  function showHere(passage) {
    const outcome = env.showPassage(passage, { beside: paneId });
    // The first move of a visit that gives the LIT tab a way back says
    // where its button is (E168); later ones don't repeat it.
    const back = outcome === "moved" && !backTold ? env.backPlace?.() : null;
    if (back) backTold = true;
    tell(passageMoveMessage(outcome, passageLabel(passage), back ? passageLabel(back) : ""));
  }

  // ---- running a search ----

  async function ensureTopics() {
    if (topics) return topics;
    topics = (await loadTopicsIndex(BASE, { cache: "force-cache" })) ?? { topicsList: [], topicsUrlMap: new Map() };
    return topics;
  }

  /** The Greek offer under an English search's status, once the Greek's list has answered (search-core.js). */
  async function syncOffer(q, my) {
    const offer = await greekOfferFor(BASE, q, "all").catch(() => null);
    if (destroyed || my !== seq || !offer) return;
    offerEl.replaceChildren(greekOfferLine(offer, () => pickLanguage("greek")));
    offerEl.hidden = false;
  }

  async function run(q) {
    const my = ++seq;
    failedFilter = null;
    closeEntry({ focus: false });
    tell("");
    offerEl.hidden = true;
    try {
      const jump = parseReferenceJump(q);
      // A typed reference ignores the book filter, as the tray does.
      const filter = jump ? "" : book;
      say("Searching…");
      drawReference(jump);

      if (greekSearchEnabled() && !parseReference(q) && (isGreekQuery(q) || chosen === "greek")) {
        await runGreek(q, my, filter, jump);
        return;
      }
      setNotes(false);
      if (!jump) syncOffer(q, my);

      const qUnquoted = q.replace(/^"+|"+$/g, "").trim();
      const qPhrase = normalizePhrase(qUnquoted);
      const versePromise = loadVerseIndex(BASE);
      const dm = await loadDeskSearch();
      deskPart = dm || deskPart;
      const notebookPromise = deskPart ? deskPart.search(q, { bookKey: filter }).catch(() => null) : null;

      // /search's own topic matching, loose one-word matches and all (E166):
      // `labels` holds each chapter's matched topics, which a row names when
      // they differ from the query and which name a sheet made of them
      // (`commonLabel`).
      const { docs: fromIndex, labels: topicLabels, loose: subjectLoose } = topicMatches(await ensureTopics(), qPhrase, { book: filter });
      if (my !== seq) return;

      // A book filter keeps to scripture: Pagefind is skipped (glossary and
      // article pages carry no book), as the tray does.
      let resolved = [];
      let pagefindFailed = false;
      if (!filter) {
        let pf = null;
        try {
          pf = await loadPagefind(BASE);
        } catch (_) {
          pagefindFailed = true;
        }
        if (my !== seq) return;
        if (pf) {
          const res = await pf.search(buildPfQuery(q).pfQuery);
          if (my !== seq) return;
          resolved = await Promise.all(res.results.map(async (r, i) => enrichSearchResult(await r.data(), i, { qPhrase })));
          if (my !== seq) return;
        }
      }

      const verseIndex = await versePromise;
      if (my !== seq) return;
      const notebook = notebookPromise ? await notebookPromise : null;
      if (my !== seq) return;

      const { hits: verseHits, correction } = verseIndex
        ? searchVerses(verseIndex, q, { bookKey: filter })
        : { hits: [], correction: "" };
      // A verse index that didn't load is not "no verses match" (GF8a-3).
      const versesFailed = !verseIndex;

      const extraSubjectItems = fromIndex.map((it) =>
        topicsIndexSubjectItem({ url: it.url, title: it.url, meta: { title: scriptureResultTitle(it.url, String(it.url || "")) }, anchors: [] }),
      );
      // Merged as /search merges them, which keeps a chapter once when two
      // loose topics both hold it.
      const { glossary, subject, article, intro } = bucketSearchResults(resolved, { extraSubjectItems });

      const subjectItems = subject.map((it) => {
        const href = it?.d?.anchors?.length ? pickAnchorHref(it.d, it.locs) : it.d.url;
        return { title: it.d?.meta?.title || it.d.title || it.d.url, href, labels: topicLabels.get(it.d?.url) ?? [] };
      });
      subjectItems.sort((a, b) => {
        const [ba, ca] = bookOrderOf(a.href);
        const [bb, cb] = bookOrderOf(b.href);
        return ba - bb || ca - cb;
      });

      last = {
        q,
        displayQ: qUnquoted,
        qPhrase,
        jump,
        filter,
        greekOnly: false,
        greekQuery: false,
        notebook: notebook?.total ? notebook : null,
        glossary: glossary.map((it) => ({ title: glossaryTermFromResult(it.d, it.locs, qUnquoted), href: pickAnchorHref(it.d, it.locs) })),
        subject: subjectItems,
        subjectLoose,
        intro: intro.map((it) => ({
          title: scriptureResultTitle(it.d?.url || "", it.d?.meta?.title || "Introduction"),
          href: pickAnchorHref(it.d, it.locs),
          excerpt: it.d?.excerpt ? String(it.d.excerpt) : "",
        })),
        article: article.map((it) => ({ title: it.d?.meta?.title || it.d.title || it.d.url, href: pickAnchorHref(it.d, it.locs) })),
        verses: verseHits,
        correction,
        versesFailed,
        pagefindFailed,
      };
      last.picks = picksOf(last);
      shown = {};
      render();
      emit(q);
    } catch (err) {
      if (my !== seq) return;
      console.error("Study: the search failed", err);
      groupsEl.replaceChildren();
      say("The search didn’t finish. Try again in a moment.");
    }
  }

  // ---- drawing the English results ----

  /** The reference's "Go to …" row (SE-17), in the tab: a plain click moves the LIT tab. */
  function drawReference(jump) {
    refBox.replaceChildren();
    if (!jump) return;
    refBox.innerHTML = referenceRowsHtml(
      {
        label: referenceJumpLabel(jump),
        goHref: makeStudyJumpHref(jump),
        studyHref: null,
        intro: jump.kind === "book" && jump.intro === true,
      },
      { desk: false },
    );
    // An introduction has no pane (E173): its row is a plain new-tab link.
    const go = refBox.querySelector("[data-answer='go']");
    if (go && jump.kind === "book" && jump.intro) awayTab(go);
  }

  function counts() {
    const r = last;
    return {
      keyword: r.verses.length,
      subject: r.subject.length,
      glossary: r.glossary.length,
      article: r.article.length,
      intro: r.intro.length,
      notebook: deskPart ? (r.notebook?.total ?? 0) : 0,
    };
  }

  function render() {
    const r = last;
    if (!r) return;
    if (r.greekOnly) {
      drawGreekTabs();
      return;
    }
    keepChecks(r);
    const n = counts();
    const active = activeTab({ chosen, opening: openingTab(n), greekQuery: false, validTabs: tabIds });
    r.active = active;
    drawTabs(n, active);
    groupsEl.replaceChildren();
    const total = Object.values(n).reduce((a, b) => a + b, 0);

    sortSel.hidden = active !== "keyword";
    if (r.pagefindFailed) tell("The glossary, articles, and introductions couldn’t be searched just now. Search again in a moment to include them.");
    if (r.versesFailed) tell(VERSES_FAILED);

    if (total === 0) {
      drawNothing(r);
      syncSelect(active);
      settleFocus();
      return;
    }

    if (active === "keyword") drawKeyword(r);
    else if (active === "subject") drawTitles("subject", r.subject, "the chapters", subjectRow);
    else if (active === "glossary") drawTitles("glossary", r.glossary, "the glossary", plainRow);
    else if (active === "article") drawTitles("article", r.article, "the articles", plainRow);
    else if (active === "intro") drawTitles("intro", r.intro, "the introductions", introRow);
    else if (active === "notebook") drawNotebook(r);

    const said = n[active] ? `${plural(n[active], "result")}` : "";
    say(active === "keyword" && r.correction && n.keyword ? `Showing results for “${r.correction}.”` : said);
    syncSelect(active);
    settleFocus();
  }

  /** Nothing in any tab: said once, with the glossary's answer and the ways on (SE-21). */
  function drawNothing(r) {
    const parsed = Boolean(r.jump);
    if (parsed) {
      say("");
      return;
    }
    if (r.versesFailed) {
      say(VERSES_FAILED);
      status.append(" ", retryInline(r.q));
      return;
    }
    say(`No results for “${r.displayQ}.”`);
    const box = make("div", "desk-stab__nothing");
    const qNorm = normalizePhrase(r.displayQ);
    const suggest = (words, lead) => {
      const p = make("p", "search-status");
      p.append(lead, " ");
      words.forEach((w, i) => {
        if (i) p.append(" · ");
        const b = make("button", "kit-inline", w);
        b.type = "button";
        b.addEventListener("click", () => {
          input.value = w;
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.focus({ preventScroll: true });
        });
        p.append(b);
      });
      box.append(p);
    };
    if (qNorm.includes(" ")) {
      const words = qNorm.split(/\s+/).filter((w) => w.length >= MIN_QUERY_LEN);
      if (words.length >= 2) suggest(words, "Try:");
    }
    const named = glossaryLineEntries(r.displayQ, glossaryTermsFromDom(), BASE);
    if (named.length) {
      const p = make("p", "search-line");
      p.innerHTML = glossaryLineHtml({ term: named[0].term, href: named[0].href, count: named.length });
      box.append(p);
    }
    if (topics?.topicsList) {
      const suggestions = fuzzyTopicSuggestions(qNorm, topics.topicsList, 3);
      if (suggestions.length) suggest(suggestions, "Did you mean:");
    }
    decorate(box);
    groupsEl.append(box);
  }

  /** A button reading as text that asks for the same search again. */
  function retryInline(q) {
    const b = make("button", "kit-inline", "Try again");
    b.type = "button";
    b.dataset.focusKey = "retry";
    b.addEventListener("click", () => runKeeping(q, "retry"));
    return b;
  }

  function drawEmptyRow(listEl, what, r) {
    listEl.innerHTML = `<li class="search-row search-row--empty">Nothing in ${what} matches “${escapeHtml(r.displayQ)}.”</li>`;
  }

  /** Rows `PAGE` at a time, with "Show more" after the list. `html(slice)` is the rows' markup. */
  function rowsList(tab, items, html) {
    const list = make("ol", "search-rows");
    const count = shown[tab] ?? PAGE;
    list.innerHTML = html(items.slice(0, count));
    decorate(list);
    groupsEl.append(list);
    const { hidden } = nextPage(Math.min(count, items.length), items.length);
    if (hidden > 0) {
      const more = button(`Show ${Math.min(hidden, PAGE)} more`, "kit-btn kit-btn--plain desk-stab__more");
      more.addEventListener("click", () => {
        const first = Math.min(count, items.length);
        shown[tab] = count + PAGE;
        render();
        groupsEl.querySelectorAll("ol.search-rows a.search-row__link")[first]?.focus({ preventScroll: true });
      });
      groupsEl.append(more);
    }
    return list;
  }

  const plainRow = (item) => titleRowHtml({ title: item.title, href: item.href });
  const introRow = (item) => titleRowHtml({ title: item.title, href: item.href, excerptHtml: item.excerpt });

  /** A topic result: "Matthew 18 · debt forgiveness", the topics a loose one-word match found, as /search names them. */
  function subjectRow(item) {
    const also = item.labels.filter((label) => normalizePhrase(label) !== last?.qPhrase);
    const c = chapterOf(item);
    return titleRowHtml({
      title: item.title,
      href: item.href,
      aside: also.join(", "),
      ref: store && c ? { bookKey: c.bookKey, chapter: c.chapter } : null,
      pick: selecting,
    });
  }

  function drawTitles(tab, items, what, row) {
    if (!items.length) {
      const list = make("ol", "search-rows");
      drawEmptyRow(list, what, last);
      groupsEl.append(list);
      return;
    }
    rowsList(tab, items, (slice) => slice.map(row).join(""));
  }

  function drawKeyword(r) {
    // Over the verses, the glossary line and the chapters line, since the
    // glossary still answers first (SE-21, SE-20).
    const lines = make("div", "search-lines");
    const named = glossaryLineEntries(r.displayQ, glossaryTermsFromDom(), BASE);
    const bits = [];
    if (named.length) {
      bits.push(`<p class="search-line">${glossaryLineHtml({ term: named[0].term, href: named[0].href, count: named.length })}</p>`);
    }
    if (r.subject.length) {
      const href = seeAllHref(`${BASE}search/`, { q: r.displayQ, mode: "subject", book: r.filter });
      bits.push(`<p class="search-line">${chaptersLineHtml({ first: r.subject[0].title, count: r.subject.length, query: r.displayQ, loose: r.subjectLoose, href })}</p>`);
    }
    if (bits.length) {
      lines.innerHTML = bits.join("");
      decorate(lines);
      groupsEl.append(lines);
    }
    if (r.versesFailed) {
      const p = make("p", "search-status", "The verses couldn’t be loaded. ");
      p.append(retryInline(r.q));
      groupsEl.append(p);
      return;
    }
    if (!r.verses.length) {
      const list = make("ol", "search-rows");
      drawEmptyRow(list, "the Scripture", r);
      groupsEl.append(list);
      return;
    }
    const bible = sortSel.value === "order";
    const hits = bible ? r.verses : rankVerseHits(r.verses);
    rowsList("keyword", hits, (slice) =>
      verseRowsHtml(
        slice.map((h) => ({
          bookKey: h.bookKey,
          bookLabel: bookKeyToLabel(h.bookKey),
          label: verseHitLabel(h),
          href: verseHitHref(h),
          html: highlightVerseHit(h),
          ref: verseRef(h),
        })),
        { bibleOrder: bible, pick: selecting && Boolean(store) },
      ),
    );
  }

  /** The reader's own notebook matches, as title rows (D2); a passage's moves the LIT tab, as any row does. */
  function drawNotebook(r) {
    if (!r.notebook?.hits?.length) {
      const list = make("ol", "search-rows");
      drawEmptyRow(list, "your Notebook", r);
      groupsEl.append(list);
      return;
    }
    notebookList(r.notebook);
  }

  function notebookList(nb) {
    const list = make("ol", "search-rows");
    const hits = nb.hits;
    const count = shown.notebook ?? PAGE;
    for (const hit of hits.slice(0, count)) {
      const li = make("li", "search-row search-row--title");
      // Dragged onto a sheet or into a collection beside, it is its record (E302).
      if (hit.id) li.dataset.recordId = hit.id;
      const a = make("a", "search-row__link");
      a.href = hit.href || "/study/?notebook";
      const title = make("span", "search-row__title", hit.reference);
      const aside = make("span", "search-row__aside");
      aside.textContent = ` · ${hit.label}`;
      const excerpt = make("span", "search-row__excerpt");
      for (const part of hit.parts ?? []) {
        if (part.mark) excerpt.append(make("mark", null, part.text));
        else excerpt.append(document.createTextNode(part.text));
      }
      a.append(title, aside, excerpt);
      li.append(a);
      list.append(li);
    }
    decorate(list);
    groupsEl.append(list);
    if (hits.length > count) {
      const more = button(`Show ${Math.min(hits.length - count, PAGE)} more`, "kit-btn kit-btn--plain desk-stab__more");
      more.addEventListener("click", () => {
        shown.notebook = count + PAGE;
        render();
      });
      groupsEl.append(more);
    }
  }

  /**
   * Gives each link of rendered rows what the tab needs of it: a passage's
   * the hook ref-preview.js previews on hover, anything that is neither a
   * passage nor an entry here a new tab.
   */
  function decorate(root) {
    for (const a of root.querySelectorAll("a[href]")) {
      if (a.dataset.lineTab !== undefined || a.dataset.answer !== undefined || a.dataset.greekHit !== undefined) continue;
      const t = resultTarget(a.getAttribute("href"));
      if (t.type === "passage") a.classList.add("desk-search__link");
      // A result row says so on its title's line; any other link (the
      // Greek's credit, whose punctuation the kit's mark follows) keeps its words.
      else if (t.type === "tab") (a.classList.contains("search-row__link") ? awayRow : awayTab)(a);
    }
  }

  // ---- links in the results ----

  main.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a || modified(e) || !main.contains(a)) return;
    if (a.dataset.lineTab !== undefined) {
      e.preventDefault();
      pickTab(a.dataset.lineTab);
      return;
    }
    if (a.dataset.answer === "go") {
      if (!last?.jump || (last.jump.kind === "book" && last.jump.intro)) return;
      e.preventDefault();
      goTo(last.jump);
      return;
    }
    if (a.dataset.greekHit !== undefined) {
      e.preventDefault();
      const hit = greekHits[Number(a.dataset.greekHit)];
      if (hit) env.openGreekHit(hit, paneId);
      return;
    }
    const target = resultTarget(a.getAttribute("href"));
    if (target.type === "passage") {
      e.preventDefault();
      showHere({ bookKey: target.bookKey, chapter: target.chapter, verse: target.verse });
    } else if (target.type === "glossary") {
      e.preventDefault();
      openedFrom = a;
      openEntry(target.id);
    }
  });

  // ---- a row dragged onto a sheet or into a collection beside (E302) ----
  //
  // A row is a real link, so the browser drags it as one; the drag also
  // holds an offer (drag-offers.js) that a sheet's page or a collection's
  // list beside the tab takes. A row whose box is checked brings every
  // checked row of its kind, as a chosen row does in a Collection tab;
  // else it goes alone. Select's "Add to sheet…" stays the way that needs
  // no drag.

  /** The passages for verses or (`whole`) chapters, at most a collection's worth. */
  const passagesOf = (kind, refs) => {
    const room = COLLECTION_LIMITS.members;
    if (!PICKS[kind]?.whole) return passagesFromVerses(refs, { room }).passages;
    const chapters = refs.map((c) => ({ ...c, lastVerse: verseCount(c.bookKey, c.chapter) || null }));
    return passagesFromChapters(chapters, { room }).passages;
  };

  /** What a dragged row offers: `{ recordIds, passages }`, or null for a row that is neither. */
  function draggedFrom(li, a) {
    if (li.dataset.recordId) return { recordIds: [li.dataset.recordId], passages: [] };
    const kind = currentKind();
    const box = li.querySelector("input.search-row__pick[data-pick]");
    if (kind && box?.checked && checked[kind]?.has(box.dataset.pick)) {
      return { recordIds: [], passages: passagesOf(kind, checkedRefs(kind)) };
    }
    const hit = a?.dataset.greekHit !== undefined ? greekHits[Number(a.dataset.greekHit)] : null;
    const t = hit ? { type: "passage", ...greekRef(hit) } : resultTarget(a?.getAttribute("href") ?? "");
    if (t.type !== "passage" || !t.bookKey || !t.chapter) return null;
    if (t.verse == null) return { recordIds: [], passages: passagesOf("subject", [{ bookKey: t.bookKey, chapter: t.chapter }]) };
    return { recordIds: [], passages: passagesOf("keyword", [{ bookKey: t.bookKey, chapter: t.chapter, verse: t.verse }]) };
  }

  let dragToken = null;
  main.addEventListener("dragstart", (e) => {
    const li = e.target instanceof Element ? e.target.closest("li.search-row") : null;
    if (!li || !main.contains(li) || !e.dataTransfer) return;
    const what = draggedFrom(li, li.querySelector("a.search-row__link"));
    if (!what || (!what.recordIds.length && !what.passages.length)) return;
    const name = !what.recordIds.length && what.passages.length === 1 ? passageReference(what.passages[0]) : null;
    if (dragToken) releaseOffer(dragToken);
    dragToken = holdOffer(dragOffer({ store, ctx: env.ctx, ...what, name }));
    // Still a link wherever else it is dropped.
    e.dataTransfer.effectAllowed = "copyLink";
    e.dataTransfer.setData(OFFER_TYPE, dragToken);
  });
  main.addEventListener("dragend", () => {
    if (dragToken) releaseOffer(dragToken);
    dragToken = null;
  });

  // ---- a glossary entry, in the tab ----

  function closeEntry({ focus = true } = {}) {
    entrySeq++;
    if (entryBox.hidden) return;
    entryBox.hidden = true;
    entryBox.replaceChildren();
    entryNote = null;
    top.hidden = false;
    main.hidden = false;
    pickbar.hidden = !selecting;
    main.scrollTop = mainScroll;
    if (focus) (openedFrom?.isConnected ? openedFrom : input).focus({ preventScroll: true });
  }

  async function openEntry(id) {
    const n = ++entrySeq;
    if (entryBox.hidden) mainScroll = main.scrollTop;
    main.hidden = true;
    top.hidden = true;
    pickbar.hidden = true;
    entryBox.hidden = false;
    const back = button("Back to results", "kit-btn kit-btn--plain desk-stab__back");
    back.addEventListener("click", () => closeEntry());
    const openLink = awayTab(make("a", "kit-inline desk-stab__open", "Open in the glossary"));
    openLink.href = `${BASE}glossary/#${encodeURIComponent(id)}`;
    const bar = make("div", "desk-stab__entry-bar");
    bar.append(back, openLink);
    entryNote = make("p", "search-note desk-stab__note");
    entryNote.hidden = true;
    entryBox.replaceChildren(bar, entryNote, make("p", "search-status", "Loading the entry…"));
    back.focus({ preventScroll: true });
    // `bar` stays in the page, or focus on Back would be dropped; only what
    // follows the note line is swapped (GF8a-5).
    const below = (node) => {
      while (entryNote.nextSibling) entryNote.nextSibling.remove();
      entryBox.append(node);
    };
    let entries;
    try {
      entries = await loadGlossary();
    } catch (_) {
      if (n !== entrySeq) return;
      const fail = make("div", "desk-stab__failed");
      const retry = button("Try again", "kit-btn kit-btn--tinted");
      retry.addEventListener("click", () => openEntry(id));
      fail.append(make("p", null, "The glossary couldn’t be loaded."), retry);
      below(fail);
      return;
    }
    if (n !== entrySeq) return;
    const source = entries.get(id);
    if (!source) {
      below(make("p", "search-status", "That entry couldn’t be found."));
      return;
    }
    const clone = makeInert(document.importNode(source, true));
    clone.querySelector(".entry-link")?.remove(); // a copy-link button that needs the glossary's script
    for (const hidden of clone.querySelectorAll(".sr-only[aria-hidden]")) hidden.remove(); // search tokens, for Pagefind
    for (const withId of clone.querySelectorAll("[id]")) withId.removeAttribute("id");
    for (const a of clone.querySelectorAll("a[href]")) {
      const href = a.getAttribute("href");
      const t = href.startsWith("#") ? { type: "glossary", id: safeDecode(href.slice(1)) } : resultTarget(href);
      if (t.type === "passage") a.classList.add("desk-search__link");
      else if (t.type === "glossary") a.dataset.entry = t.id;
      else awayTab(a);
    }
    clone.addEventListener("click", (e) => {
      const a = e.target.closest?.("a[href]");
      if (!a || modified(e)) return;
      if (a.dataset.entry !== undefined && entries.has(a.dataset.entry)) {
        e.preventDefault();
        openEntry(a.dataset.entry);
        return;
      }
      const t = resultTarget(a.getAttribute("href"));
      if (t.type === "passage") {
        e.preventDefault();
        showHere({ bookKey: t.bookKey, chapter: t.chapter, verse: t.verse });
      }
    });
    below(clone);
    entryBox.scrollTop = 0;
  }

  // ---- Select, and the sheet ----

  /** A topic result that is a whole chapter, as the sheet rules take it, else null (an introduction). */
  function chapterOf(item) {
    const t = resultTarget(item.href);
    return t.type === "passage" && t.verse == null ? { bookKey: t.bookKey, chapter: t.chapter, labels: item.labels ?? [] } : null;
  }

  /**
   * What each kind's checks are of, once each. The Greek's are set as its
   * rows are drawn (`greekRows`), since a Greek search can answer without a
   * list (the article alone).
   */
  function picksOf(r) {
    return {
      keyword: onceEach(r.verses.map(verseRef), hitKey),
      subject: onceEach(r.subject.map(chapterOf).filter(Boolean), chapterKey),
      greek: [],
    };
  }

  /**
   * Checks belong to a query, and a check on a result the results no longer
   * hold (the book filter, another Greek word) is dropped, so the count never
   * counts what a press wouldn't add (BA132, as /search).
   */
  function keepChecks(r) {
    if (r.q !== checkedFor) {
      for (const set of Object.values(checked)) set.clear();
      checkedFor = r.q;
      return;
    }
    for (const kind of PICK_KINDS) {
      const here = new Set((r.picks?.[kind] ?? []).map(PICKS[kind].key));
      for (const key of checked[kind]) if (!here.has(key)) checked[kind].delete(key);
    }
  }

  /** A kind's checked results, in the order the search found them. */
  const checkedRefs = (kind) => (last?.picks?.[kind] ?? []).filter((r) => checked[kind].has(PICKS[kind].key(r)));

  /**
   * Select and its foot bar, from the tab showing: the button is there when
   * the tab's rows can be chosen, the bar while Select is on, and the boxes
   * are the rows' own.
   */
  function syncSelect(active) {
    const kind = store ? pickKindFor(active) : null;
    const can = Boolean(kind && last?.picks?.[kind]?.length);
    selectBtn.hidden = !can && !selecting;
    selectBtn.setAttribute("aria-pressed", String(selecting));
    pickbar.hidden = !selecting || !entryBox.hidden;
    // Every box of a kind: a Greek verse matched twice has two rows and one check.
    for (const box of el.querySelectorAll(".search-row__pick[data-pick]")) {
      const on = Boolean(kind && checked[kind].has(box.dataset.pick));
      box.checked = on;
      box.closest("li")?.classList.toggle("search-row--picked", on);
    }
    syncFoot(kind);
  }

  function syncFoot(kind) {
    if (!selecting) return;
    const k = kind ? checked[kind].size : 0;
    pickCount.textContent = chosenCount(k);
    const t = store ? sheets.addTarget() : null;
    addNamed.hidden = !t;
    if (t) {
      addNamed.textContent = addToNamedLabel(t.name);
      addNamed.setAttribute("aria-label", addToNamedLabel(t.name));
    }
    for (const b of [addNamed, addBtn]) {
      if (busy || !k) b.setAttribute("aria-disabled", "true");
      else b.removeAttribute("aria-disabled");
    }
    // The second button is the primary only when no sheet is named beside it.
    addBtn.classList.toggle("kit-btn--filled", !t);
    addBtn.classList.toggle("kit-btn--tinted", Boolean(t));
  }
  const offTarget = sheets.onAddTarget(() => syncFoot(currentKind()));

  const currentKind = () => (store ? pickKindFor(last?.active ?? chosen) : null);

  function setSelecting(on) {
    selecting = on;
    selectBtn.setAttribute("aria-pressed", String(on)); // the Greek redraws after an await
    if (!on) for (const set of Object.values(checked)) set.clear();
    if (last) render();
    else syncSelect(drawIdle());
  }

  selectBtn.addEventListener("click", () => {
    setSelecting(!selecting);
    if (selecting) groupsEl.querySelector(".search-row__pick")?.focus({ preventScroll: true });
  });
  cancelBtn.addEventListener("click", () => {
    setSelecting(false);
    selectBtn.focus({ preventScroll: true });
  });

  // A box in a row (Select): the row's key is the box's own `data-pick`.
  main.addEventListener("change", (e) => {
    const box = e.target.closest?.(".search-row__pick[data-pick]");
    if (!box) return;
    const kind = currentKind();
    if (!kind) return;
    if (box.checked) checked[kind].add(box.dataset.pick);
    else checked[kind].delete(box.dataset.pick);
    syncSelect(last?.active ?? chosen);
    hear(chosenCount(checked[kind].size));
  });

  /** A press on an add button that can't act: with none chosen it says so, as /search's does. */
  function refused(b) {
    if (b.getAttribute("aria-disabled") !== "true") return false;
    if (!busy) pickCount.textContent = "Choose a result first.";
    return true;
  }

  addNamed.addEventListener("click", () => {
    if (refused(addNamed)) return;
    const t = sheets.addTarget();
    const kind = currentKind();
    if (t && kind) gather(kind, checkedRefs(kind), t);
  });
  addBtn.addEventListener("click", () => {
    if (refused(addBtn)) return;
    const kind = currentKind();
    if (kind) chooseSheet(kind, addBtn);
  });

  /**
   * "Add to sheet…" (E167; BVJ, 2026-11-19, parity with /search's chooser):
   * every sheet that can take a passage, newest first, in the pick window,
   * with New sheet at its top. A pick adds what is chosen when it is made.
   */
  async function chooseSheet(kind, from) {
    let records = [];
    try {
      records = await store.byKind("sheet");
    } catch (err) {
      console.error("Study: the Search tab couldn’t read the sheets", err);
    }
    if (destroyed || !from.isConnected) return;
    const { noun } = PICKS[kind];
    const at = from.getBoundingClientRect();
    const back = () => (from.isConnected ? from : input);
    const add = (target) => {
      const refs = checkedRefs(kind);
      if (!refs.length) {
        pickCount.textContent = "Choose a result first.";
        return;
      }
      gather(kind, refs, target, { show: true });
    };
    chooser = openPickWindow({
      heading: "Add to sheet",
      title: "Choose sheet",
      lead: `Choose the sheet for the chosen ${noun}s.`,
      noun: ["sheet", "sheets"],
      items: addableSheets(records).map((s) => ({ id: s.id, name: s.name, detail: s.modified && dateWords(s.modified) ? `Changed ${dateWords(s.modified)}` : "" })),
      near: { left: at.left, top: at.top - 4 },
      back,
      action: { label: "New sheet", onPress: () => add(null) },
      onPick: (item) => add({ id: item.id, name: item.name }),
    });
  }

  /**
   * A new sheet's name, as /search names it: the search, a topic's label
   * (`commonLabel`, else Topic: “…”), or the Greek word the verses were found
   * for. Taken when the button is pressed (BA130).
   */
  function sheetTitleFor(kind, picked) {
    const q = last?.q ?? "";
    if (kind === "subject") return searchSheetTitle(q, { kind: "topic", label: commonLabel(picked) });
    if (kind === "greek") return searchSheetTitle(last?.greekWord || q, { kind: "greek" });
    return searchSheetTitle(q);
  }

  /**
   * Make the passages and write them: into a new sheet (`target` null) or the
   * sheet `target` names. A chapter by topic goes whole, to its last verse
   * (the committed counts, which match the LIT wherever it is written).
   */
  async function gather(kind, refs, target, { show = target == null } = {}) {
    if (!store || busy || !refs.length) return;
    const made = target == null;
    const title = sheetTitleFor(kind, refs);
    const { whole } = PICKS[kind];
    const chapters = whole ? refs.map((c) => ({ ...c, lastVerse: verseCount(c.bookKey, c.chapter) || null })) : null;
    const passagesFor = (room) => (whole ? passagesFromChapters(chapters, { room }) : passagesFromVerses(refs, { room }));
    busy = true;
    syncFoot(kind);
    tell("");
    let outcome;
    try {
      // A Sheets pane's new sheet is written first, if it hasn't been (SH6-7).
      if (!made) target.ready?.();
      // Read and written in one transaction: another tab, or a Sheets pane,
      // may have changed the sheet since the button was drawn (BA130).
      outcome = await store.change(async ({ get }) => {
        const now = new Date().toISOString();
        const existing = made ? null : await get(target.id);
        if (!made && (existing?.kind !== "sheet" || !canEdit(existing))) return { gone: true };
        const result = passagesFor(roomOnSheet(existing?.modules?.length ?? 0));
        if (!result.passages.length) return { result };
        if (made) {
          const sheet = createSheet(
            { title, template: "search", modules: result.passages.map((p) => makeModule("passage", p)) },
            { now, ...env.ctx() },
          );
          return { result, sheet, ...planSave(sheet) };
        }
        // Over the editor's own rules: the sheet in today's canonical form, and
        // each passage where `passageInsertIndex` puts it (SH8-3).
        const plan = planAddPassages(existing, result.passages, { now, ...env.ctx() });
        if (plan.gone) return { gone: true };
        if (plan.refused) throw plan.refused;
        // What went on, for the sheet to bring into view (E298).
        const had = new Set((existing.modules ?? []).map((m) => m.id));
        const added = (plan.sheet?.modules ?? []).filter((m) => !had.has(m.id)).map((m) => m.id);
        return { result, ...plan, added };
      });
    } catch (err) {
      console.error("Study: the sheet couldn’t be written", err);
      busy = false;
      if (!destroyed) syncFoot(kind);
      tell("The sheet couldn’t be saved. Nothing was changed. Try again in a moment.");
      return;
    }
    busy = false;
    // A tab closed while the write ran still says what it did and offers Undo:
    // the undo bar is the page's, not the tab's (GF8a-11).
    if (!destroyed) syncFoot(kind);
    if (outcome.gone) {
      if (!destroyed) tell("That sheet couldn’t be changed. It may have been deleted or made by a newer version of the LIT. Start a new sheet instead.");
      return;
    }
    const { result, sheet } = outcome;
    if (!sheet) {
      if (!destroyed) tell("There was no room to add anything to that sheet.");
      return;
    }
    const entry = store.lastEntry();
    let text = gatherMessage({
      made,
      name: sheetName(sheet),
      added: result.passages.length,
      leftOut: result.leftOut,
      unread: result.unknown ?? 0,
      again: outcome.again ?? 0,
    });
    // Its results stay on screen. Since Featherboa's Phase 9d a sheet is a
    // place of its own (Q203): `showSheet` opens it and hands back
    // `undoLayout`, so Undo takes back both. (The old panes' "replaced" and
    // "no room" answers, and their notices, went in Q319.)
    let undoLayout = null;
    // The passages added to a sheet already kept are brought into view where
    // it shows, opened below or beside this tab already (E298; BVJ,
    // 2026-12-08). A new sheet opens at its top, which is them.
    if (!made) askReveal(sheet.id, outcome.added);
    if (show && !destroyed) {
      const way = env.showSheet(sheet.id, paneId);
      if (way?.changed) undoLayout = way.undoLayout;
    }
    // What was chosen is on the sheet: Select ends, as /search's does.
    if (!destroyed) setSelecting(false);
    // The layout first, then the record, so no pane is left pointing at a deleted sheet.
    if (entry) showUndo(text, async () => { undoLayout?.(); await undoEntry(entry); }, { keyless: Boolean(undoLayout) });
    else if (!destroyed) tell(text);
  }

  // ---- the notes switch (a Greek search under no chosen tab or the Greek lists the reader's notes, E11, E283) ----

  function setNotes(show) {
    if (show && deskPart && !notesBox) {
      const sw = deskPart.greekNotesSwitch();
      notesBox = sw.querySelector("input");
      notesSlot.append(sw);
      notesBox.addEventListener("change", () => {
        deskPart.setGreekNotes(notesBox.checked);
        rerun();
      });
    }
    notesSlot.hidden = !(show && deskPart);
    if (notesBox && !notesSlot.hidden) notesBox.checked = deskPart.greekNotesOn();
  }

  // ---- the Greek ----

  const GREEK_HINT = "Type a search, like πίστις.gen or *.aor.impv.";

  async function runGreek(q, my, filter, jump) {
    // Notes are listed under no chosen tab (BA40) and under the Greek chosen (E283).
    const notes = greekListsNotes(chosen);
    const dm = await loadDeskSearch();
    deskPart = dm || deskPart;
    setNotes(notes);
    const notebookPromise =
      deskPart && notes && deskPart.greekNotesOn() ? deskPart.search(q, { bookKey: filter }).catch(() => null) : null;
    const ask = () =>
      withGreek()
        .then((m) => m.searchGreekAuto(BASE, q, { bookKey: filter, lemmaId: greekState.lemmaId, exactForm: greekState.exact }))
        .catch(() => null);
    let res = await ask();
    if (my !== seq) return;
    // Several words match: the one a caller prefers, else the commonest, as the Greek tab does, the rest offered.
    if (res && res.kind !== "commands" && !res.selected && res.lemmas?.length) {
      greekState.lemmaId = preferredLemma(res.lemmas, greekState.prefer).id;
      res = await ask();
      if (my !== seq) return;
    }
    const notebook = notebookPromise ? await notebookPromise : null;
    if (my !== seq) return;
    last = {
      q,
      displayQ: q,
      jump,
      filter,
      greekOnly: true,
      greekQuery: isGreekQuery(q),
      notebook: notebook?.total ? notebook : null,
      greek: res,
      picks: { keyword: [], subject: [], greek: [] },
      // What a sheet of its verses is named for, as on /search (E165): the
      // Greek word shown, or the search as typed for a command or an exact form.
      greekWord: !res || res.kind === "commands" || greekState.exact ? q : (res.selected?.lemma ?? q),
    };
    shown = {};
    await drawGreek(my);
    if (my !== seq) return;
    emit(q);
  }

  /** The Greek rows' redraw from what was fetched (Show more, Select): the answer isn't asked again. */
  function drawGreekTabs() {
    drawGreek(seq);
  }

  async function drawGreek(my) {
    const r = last;
    r.active = "greek";
    drawTabs({}, "greek", { greekQuery: r.greekQuery });
    sortSel.hidden = true;
    groupsEl.replaceChildren();
    const res = r.greek;
    const nb = r.notebook;
    if (nb?.hits?.length) {
      groupsEl.append(make("h3", "search-heading__title desk-stab__group-title", nb.title ?? NOTEBOOK_GROUP_TITLE));
      notebookList(nb);
    }
    const g = make("section", "desk-stab__greek");
    g.dataset.group = "greek";
    let line = "";
    if (!res) {
      line = "The Greek search couldn’t be loaded.";
      g.append(make("p", "greek-readback", line), retryButton(r.q));
    } else if (res.kind === "commands") {
      line = await paintCommands(g, res);
    } else {
      line = await paintWord(g, res, r.q);
    }
    if (my !== seq || destroyed) return;
    // Drop the checks this answer doesn't hold: with no list, all of them.
    keepChecks(r);
    g.append(credit());
    groupsEl.append(g);
    decorate(g);
    const said = withNotebook(typeof line === "string" ? { text: line, parts: line ? [line] : [] } : line?.parts ? line : { text: "", parts: [] }, nb);
    say(said.text, said.parts);
    syncSelect("greek");
    settleFocus();
  }

  /**
   * A status line (`{ text, parts }`) with the Notebook's count after it:
   * "143 Greek occurrences of πίστις • 2 Notebook matches."
   */
  function withNotebook(line, nb) {
    const n = nb?.total ?? 0;
    if (!n) return line;
    const more = plural(n, ...(nb.nouns ?? ["Notebook match", "Notebook matches"]));
    if (!line.text) return { text: more, parts: [more] };
    const parts = [...line.parts];
    if (typeof parts.at(-1) === "string") parts[parts.length - 1] = parts.at(-1).replace(/\.$/, "");
    return { text: `${line.text.replace(/\.$/, "")} • ${more}`, parts: [...parts, ` • ${more}`] };
  }

  function retryButton(q) {
    const b = make("button", "kit-inline", "Try again");
    b.type = "button";
    b.dataset.focusKey = "retry";
    b.addEventListener("click", () => runKeeping(q, "retry"));
    return b;
  }

  /** The credit under every Greek group: a license requirement. */
  function credit() {
    const p = make("p", "greek-credit");
    p.innerHTML = creditHtml(escapeHtml);
    for (const a of p.querySelectorAll("a")) awayTab(a);
    return p;
  }

  function drawHelp(g, { examples = 2 } = {}) {
    if (!examples || !gk) return;
    const box = make("div", "greek-help");
    box.append(gk.exampleList(gk.EXAMPLES.slice(0, examples), runExample));
    g.append(box);
  }

  /** A command query: said back, then its verses. Resolves to the status line. */
  async function paintCommands(g, res) {
    greekHits = [];
    if (res.error) {
      const msg = gk.errorMessage(res.error);
      failedFilter = msg.filter ?? null;
      const p = make("p", "greek-readback");
      const at = msg.suggest ? msg.text.lastIndexOf(`${msg.suggest}?`) : -1;
      if (at < 0) {
        p.textContent = msg.text;
      } else {
        const fix = make("button", "kit-inline", msg.suggest);
        fix.type = "button";
        fix.addEventListener("click", () => {
          input.value = gk.replaceWord(input.value, msg.replace, msg.suggest);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.focus({ preventScroll: true }); // the button is about to be redrawn away (GF8a-9)
        });
        p.append(msg.text.slice(0, at), fix, msg.text.slice(at + msg.suggest.length));
      }
      g.append(p);
      drawHelp(g);
      return msg.text;
    }
    if (res.failed) {
      g.append(make("p", "greek-readback", "The Greek search couldn’t be loaded."), retryButton(last.q));
      return "The Greek search couldn’t be loaded.";
    }
    if (!res.resolved) {
      g.append(make("p", "greek-readback", GREEK_HINT));
      drawHelp(g);
      return "";
    }
    const greek = (x) => `<span lang="grc">${escapeHtml(x)}</span>`;
    const back = make("p", "greek-readback");
    back.innerHTML = `${gk.describeGreekQuery(res.resolved, { greek, text: escapeHtml })} · ${escapeHtml(gk.countLine(res.hits))}`;
    g.append(back);
    if (!res.hits.length) {
      drawHelp(g);
      return "No verses match that search.";
    }
    greekRows(g, res.hits);
    return gk.countLine(res.hits);
  }

  /** One word (or its choices) and its verses. Resolves to the status line. */
  async function paintWord(g, res, q) {
    greekHits = [];
    const lemmas = res.lemmas ?? [];
    if (!res.kind || !lemmas.length) {
      // Nothing matched, or the index never loaded; the two read differently.
      if (!(await gk.loadGreekIndex(BASE))) {
        g.append(make("p", "greek-readback", "The Greek search couldn’t be loaded."), retryButton(q));
        return "The Greek search couldn’t be loaded.";
      }
      g.append(make("p", "greek-readback", "No Greek words match."));
      drawHelp(g);
      return "No Greek words match.";
    }
    const sel = res.selected;
    if (lemmas.length === 1 && sel) {
      const p = make("p", "greek-lemma-one");
      lemmaNodes(p, sel, { count: false });
      g.append(p);
    } else {
      const box = make("div", "greek-lemmas");
      box.setAttribute("role", "group");
      box.setAttribute("aria-label", "Words that match");
      let count = Math.max(CHOICES, lemmas.findIndex((l) => l.id === sel?.id) + 1);
      const draw = () => {
        box.replaceChildren();
        lemmas.slice(0, count).forEach((item) => {
          const b = make("button", "greek-lemma-btn");
          b.type = "button";
          b.setAttribute("aria-pressed", String(item.id === sel?.id));
          lemmaNodes(b, item);
          b.dataset.focusKey = `choice-${item.id}`;
          b.addEventListener("click", () => {
            greekState.lemmaId = item.id;
            runKeeping(q, `choice-${item.id}`);
          });
          box.append(b);
        });
        if (lemmas.length > count) {
          const more = button("Show more words", "kit-btn kit-btn--plain");
          more.addEventListener("click", () => {
            const first = lemmas[count]?.id;
            count += CHOICES;
            draw();
            // The button is gone (or moved on): the first new word takes focus.
            box.querySelector(`[data-focus-key="choice-${CSS.escape(String(first))}"]`)?.focus();
          });
          box.append(more);
        }
      };
      draw();
      g.append(box);
    }
    if (res.otherForms && res.form) {
      const label = make("label", "greek-exact");
      const check = make("input", "kit-check");
      check.type = "checkbox";
      check.checked = greekState.exact;
      check.dataset.focusKey = "exact";
      check.addEventListener("change", () => {
        greekState.exact = check.checked;
        runKeeping(q, "exact");
      });
      label.append(check, " ", make("span", null, "Exact form only"));
      g.append(label);
    }
    if (!res.total) {
      // The search says when the word's verses didn't load (GK3-9).
      if (res.failed) {
        g.append(make("p", "greek-readback", "The verses couldn’t be loaded."), retryButton(q));
        return "The verses couldn’t be loaded.";
      }
      // Nothing loaded wrongly: the exact form, or the book chosen, has none.
      g.append(
        make(
          "p",
          "greek-readback",
          greekState.exact
            ? "This exact form doesn’t occur. Clear “Exact form only” to see every form."
            : "No occurrences in the selected book.",
        ),
      );
      return "";
    }
    if (sel?.lemma.normalize("NFC") === gk.ARTICLE && !greekState.exact) {
      // The article alone is in nearly every verse: it is studied beside a
      // word, so the answer is a line and a search to try, not the list (BA110).
      const p = make("p", "greek-readback");
      const next = make("button", "kit-inline", gk.ARTICLE_EXAMPLE);
      next.type = "button";
      next.lang = "grc";
      next.addEventListener("click", () => runExample(gk.ARTICLE_EXAMPLE));
      p.append(`${gk.articleLine(gk.versesIn(res.hits))} `, next, ".");
      g.append(p);
      return "";
    }
    // The count is the status line's, under the tabs, in /search's words
    // ("143 Greek occurrences of πίστις," the word set as Greek; queue Q239):
    // a readback here as well said it twice.
    greekRows(g, res.hits);
    return countLine(res.total, sel);
  }

  /** The Greek word's count as /search says it, with the word set as Greek: `{ text, parts }`. */
  function countLine(total, sel) {
    const lead = `${total} Greek occurrence${total === 1 ? "" : "s"}`;
    if (!sel?.lemma) return { text: lead, parts: [lead] };
    const word = make("span", null, sel.lemma);
    word.lang = "grc";
    return { text: `${lead} of ${sel.lemma}`, parts: [`${lead} of `, word] };
  }

  /** A lemma's line with its Greek set as Greek: "πίστις · pistis · G4102 · faith · 243 times". */
  function lemmaNodes(into, item, { count = true } = {}) {
    let line = gk.lemmaLine(item);
    if (!count) line = line.replace(/ · \d+ times?$/, "");
    const g = make("span", null, item.lemma);
    g.lang = "grc";
    into.append(g, line.slice(item.lemma.length));
  }

  /**
   * Verses of a Greek search: real links (a new tab's), opening the word in a
   * Greek pane on a plain click, each with a box while Select is on. Rows
   * show `PAGE` at a time.
   */
  function greekRows(g, hits) {
    greekHits = hits;
    if (store && last) {
      last.picks.greek = onceEach(hits.map(greekRef), hitKey);
      keepChecks(last);
    }
    const list = make("ol", "search-rows");
    g.append(list);
    let count = 0;
    let more = null;
    const step = () => {
      const first = count;
      const next = nextPage(count, hits.length, PAGE);
      for (let i = count; i < next.shown; i++) list.append(greekRow(hits[i], i));
      count = next.shown;
      more?.remove();
      more = null;
      if (next.hidden > 0) {
        more = button(`Show ${Math.min(next.hidden, PAGE)} more`, "kit-btn kit-btn--plain desk-stab__more");
        more.addEventListener("click", () => {
          step();
          syncSelect("greek");
          list.children[first]?.querySelector("a")?.focus({ preventScroll: true });
        });
        g.insertBefore(more, g.querySelector(".greek-credit"));
      }
    };
    step();
  }

  function greekRow(hit, i) {
    const li = make("li", "search-row search-row--greek");
    if (selecting && store) {
      const ref = greekRef(hit);
      const box = make("input", "kit-check search-row__pick");
      box.type = "checkbox";
      box.dataset.pick = hitKey(ref);
      box.setAttribute("aria-label", `Choose ${hit.label}`);
      li.append(box);
    }
    const a = make("a", "search-row__link");
    a.href = hit.href;
    a.dataset.greekHit = String(i);
    // The reference is drawn as a scripture link: the row previews its LIT
    // verse on hover (ref-preview.js) and a click opens it, as a footnote's
    // reference does.
    a.classList.add("desk-search__link");
    a.append(make("span", "search-row__ref", hit.label));
    const form = make("span", "desk-stab__greek-form", hit.form ?? "");
    form.lang = "grc";
    const parse = make("span", "desk-stab__greek-parse");
    a.append(" ", form, parse);
    // A line of the verse's Greek around the word, marked (E167; BVJ,
    // 2026-11-19: “just a few words on either side of it”), filled in as
    // the chapter's file arrives.
    const greekLine = make("span", "search-row__text desk-stab__greek-line");
    greekLine.lang = "grc";
    greekLine.hidden = true;
    a.append(greekLine);
    gk.loadGreekChapter(BASE, hit.book, hit.chapter).then((data) => {
      if (!data) return;
      const { html, words } = gk.verseGreek(data, hit.verse, hit.marked ?? [hit.t], escapeHtml, { around: GREEK_AROUND });
      // A command match names the words it matched; one word, its parsing.
      if (hit.marked) form.textContent = gk.formsLine(words);
      if (words.length === 1 && words[0].said) parse.textContent = ` · ${words[0].said}`;
      greekLine.innerHTML = html;
      greekLine.hidden = !html;
    });
    li.append(a);
    return li;
  }

  // ---- the way in from outside ----

  /**
   * Put `q` in the field and search it, afresh: the Greek's "Find this word"
   * (with `tab: "greek"`, so "Build a search…" reads the field) and the
   * header's magnifier. `exact` and `prefer` are the Greek's: the exact form
   * only, and the lemma written `prefer` when several words match.
   */
  function setQuery(q, { tab = null, exact = false, prefer = null } = {}) {
    closeEntry({ focus: false });
    clearTimeout(timer);
    chosen = tab && tabIds.includes(tab) ? tab : null;
    greekState = { lemmaId: null, exact: Boolean(exact), prefer: prefer ?? null };
    input.value = String(q ?? "");
    shown = {};
    rerun();
  }

  // ---- go ----

  const start = normalizeSaved(saved, tabIds);
  emitted = JSON.stringify([start.q, start.tab]);
  chosen = start.tab;
  if (start.q) {
    input.value = start.q;
    rerun();
  } else {
    empty();
  }

  return {
    el,
    focusField() {
      closeEntry({ focus: false }); // an open entry hides the field
      input.focus();
      input.select();
    },
    setQuery,
    destroy() {
      destroyed = true;
      seq++;
      entrySeq++;
      clearTimeout(timer);
      offTarget();
      if (chooser?.isOpen()) chooser.close("pane");
      if (commands?.greekCommandsOpenFor(input)) commands.closeGreekCommands("pane");
    },
  };
}

