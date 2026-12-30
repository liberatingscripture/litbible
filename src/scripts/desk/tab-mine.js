// src/scripts/desk/tab-mine.js
//
// The Notebook tab, the panel's and Study's (BVJ, 2026-12-01: “It holds the
// notebook contents, not just notes”; it was "Notes," and it held bookmarks
// and highlights from the first, BVJ, 2026-10-08; NB-20): what the notebook keeps, and for a note
// its marker glyph and its words at two lines. Under a row's words are its
// labels and collections as chips, and on a line under those what the reader
// can do (row-chips.js; BDR's E254 and E255). A caret opens one note
// for the visit, as one does a pinned footnote cut at three lines (E118: BVJ,
// 2026-11-12, dropped "Open all" and "Close all"). A note on this page's
// chapter takes the reader to its place (BVJ, 2026-10-07: decision 7 under "the margin switch").
//
// A highlight is named by its colour ("Yellow highlight") and shows its
// words (the first 24) wearing the highlight's own tint, the look the page
// and the menus' swatches give it, and, like a note's words, they go to its
// place.
//
// Continue reading has left the tab (Featherboa's Phase 5, "Nothing interrupts
// the reader"): the passage picker's first row and the notebook page hold it.
// A bookmark is a row in the list like a note (E9), with Edit (its verse, its
// labels, and "Move as I read"), Label…, and Remove. One that moves as the reader reads says so, and following
// its link starts it moving (bookmark-follow.js).
//
// A record whose wording has changed under it (change-notice.js) carries a
// flag under its words, "Wording changed · Review" (or "Not in the text ·
// Review" when its verses are gone), which opens the card beside it, and a
// line above the list counts them. A notice is judged only where the
// chapter's text is on the page, so on a chapter page's "Everything" list only
// this chapter's records can carry one.
//
// When a publish since the reader last looked touched their verses, one line
// says so, linking to the notebook page's "What's new for you" (whats-new.js).
//
// Pinned footnotes (pins.js) are their own group under the list, "Pinned
// footnotes," and the count above the list leaves them to it. Each is the
// footnote's card cut short (BDR, 2026-12-01, E236): its letter in its box
// where the chapter's footnotes are at hand, its reference, and the filled
// thumbtack, which unpins, its tooltip saying so; then the footnote as it
// read when pinned, cut at a few lines. The reference leads to it: on its
// own chapter the Footnotes list, scrolled to and focused; anywhere else its
// verse's page. A pin whose footnote was rewritten carries the same flag the
// notes do. The group follows the list's scope.
//
// In the Notebook panel beside a chapter (`inPanel`; Featherboa's Phase 5,
// ST-69) the tab lists the chapter in view, which follows the reader as the
// page reads on, under "This chapter · John 4" and a link to the notebook
// page, "All 128 in the Notebook" ("Notebook" while it holds no more than
// the tab shows, E236); a chapter holding nothing says so in one
// sentence with "Show me how" (the tour; NX-13). On an article or the
// glossary it starts on the notes on this page (N11), with a small choice at
// its top that switches to everything kept; elsewhere it lists everything. An article also offers a note on the whole article here.
// N11 is out of version 1 (note-sources.js, PROSE_NOTES), so for now an
// article and the glossary list everything, with no such offer.
//
// On /desk (3g; BVJ, 2026-10-19) the tab is a pane that follows the LIT
// pane, as This verse does, but by keeping its list as it is and scrolling
// it: as the reader moves through the text, the pane makes sure the records
// on the passage being read are in view (`follow`), without lining them up
// with their verses. Notes never sit beside a pane's text there. A
// record's reference and words move the LIT pane to it (`goHere`).
//
// The list narrows and orders as the Notebook place's does (BDR's E238;
// BVJ, 2026-12-01, Q414, which ends Checkpoint B's "nothing narrows it" for
// these menus): a row of Kind ▾, Color ▾ (with highlights), Label ▾ (with
// labeled bookmarks here), and the order, "Sort by: Book ▾" or "Sort by:
// Newest ▾" (list-menus.js, the place's own menus), over the chapter's marks, its
// pinned footnotes included. They are kept in memory, so they hold as the
// chapter in view changes, and the row shows while the list holds two marks,
// or one with a filter on. The whole notebook's words filter and choosing rows
// to act on them stay the place's (notebook-list.js); labels (M8) are made
// on Study's page of labels (labels-pane.js) and put on a bookmark there, in
// its window, or with its row's "Label…".
//
// This is also what "What I've kept" was (E17, BVJ, 2026-11-02; the notebook
// page's list until Featherboa's Phase 10): a count in words, and the list
// in Bible order under a heading for each chapter (and for notes on
// glossary entries, notes on articles, and anything else) once it spans more
// than one. Those headings are rows of the list, so a row is found by
// `.desk-item`, never by its position.
//
// Under the count, outside the panel, one quiet line (E176; BVJ,
// 2026-11-19): “Notebook,” a link to the Notebook's place (the panel's is in
// its head, “All 128 in the Notebook”). E176's “Add these 12 to a
// collection…” went with the search and the label filter it followed.
//
// On /desk the list follows the LIT pane (E22): the row followed to is the
// first record at or after the reading line (the last before it, with none
// after), scrolled to when out of view and marked `aria-current="location"`
// when it is in the chapter being read. With nothing kept in that chapter a
// line says so, and the list shows the nearest records instead of staying put.

import { icon } from "../../lib/icons.mjs";
import { shortQuote } from "../../lib/desk-notes.mjs";
import { canEdit } from "../../lib/desk-records.mjs";
import { isFollowing } from "../../lib/desk-bookmarks.mjs";
import { labelMap, takesLabels } from "../../lib/desk-labels.mjs";
import {
  BIBLE_ORDER,
  LIST_PAGE_SIZE,
  NEWEST_FIRST,
  chapterKeysOf,
  describeCounts,
  followTarget,
  groupRecords,
  listable,
  moreRowsText,
  newestFirst,
  pageRows,
  pagedEntries,
  withoutSheets,
} from "../../lib/desk-notebook.mjs";
import {
  NO_FILTERS,
  chooseFilter,
  colorChoices,
  emptyWords,
  filtering,
  kindChoices,
  labelChoices,
  labelsHere,
  narrow,
} from "../../lib/desk-list-filters.mjs";
import { passageLabel } from "../../lib/desk-passage.mjs";
import {
  kindName,
  liveRecords,
  recordHref,
  recordReference,
  takeOff,
} from "../../lib/desk-store-core.mjs";
import { currentPanel } from "../lit-panel.js";
import { flagButton, noticesFor, openNotice } from "./change-notice.js";
import { labelsSubject, openLabelsPopover } from "./labels-ui.js";
import { collectionsTag } from "./collections/collections-popover.js";
import { commandLine, holdRowFocus, rowChips } from "./row-chips.js";
import { addKindGlyph, glyph } from "./glyphs.js";
import { fillNoteWords } from "./note-words.js";
import { undoEntry } from "./history.js";
import { SETTINGS_EVENT, getSetting, setSetting } from "./note-settings.js";
import { notebookEmpty } from "../../lib/desk-first-use.mjs";
import { createFirstVisit } from "./first-use.js";
import { ICON_PIN, canRevealFootnote, pinLetters, revealFootnote, unpinRecord } from "./pins.js";
import { footnoteLetter } from "../panel-pieces.js";
import { setTip } from "../tip.js";
import { drawBookmarkLine, followBookmark, followsHere, stopFollowing } from "./bookmark-follow.js";
import { followLinkButton, moveItHereButton } from "./bookmark-stop.js";
import { showUndo } from "./undo-bar.js";
import { OFFER_TYPE, holdOffer, releaseOffer } from "./sheets/sheet-offers.js";
import { dragOffer } from "./drag-offers.js";
import { colorOf, highlightedWords, keepLines, nameOf, readChapterLines } from "./record-words.js";
import { bringIntoList, listTop, scroller } from "./dom.js";
import { drawFilterButton, drawSortButton, listMenuButton, openListMenu, sortChoices } from "./list-menus.js";

// A note's caret in the list: down to show the rest, turned up while open.
const ICON_CARET = icon("down", { size: 16 });

// The words of a highlight shown in the list: about this many.
const HIGHLIGHT_WORDS = 24;

// How long showRecord's border rings a row, and its fade (--dur-settled-out).
const RING_MS = 1400;
const RING_OUT_MS = 120;

// Numbers each tab's ids, since /desk can show several My Notes panes.
let seq = 0;

/**
 * @param {{ store: object | null, storeError: unknown,
 *   scope: { label: string, empty: string | ((p: object | null) => string),
 *     load: (store: object, p: object | null) => Promise<object[]>,
 *     dynamic?: boolean, start?: "chapter" | "everything", onChoose?: (scope: string) => void } | null,
 *   addAction?: { label: string, run: (trigger: Element) => void } | null,
 *   visible: () => boolean, afterRender?: () => void,
 *   onEdit?: (record: object, trigger: Element) => void,
 *   goHere?: { can(record: object): boolean, go(record: object): void } | null,
 *   ctx?: (() => object) | null,
 *   showInText?: { can(record: object): boolean, go(record: object): void } | null,
 *   openNotebook?: (() => void) | null, inPanel?: boolean,
 *   emptyAction?: { label: string, run: () => void, when?: (p: object | null) => boolean } | null,
 *   firstVisit?: { onMark: (trigger: HTMLElement) => void, onSheet: () => void, onTour: () => void } | null }} options
 *   `visible` says whether the tab can be seen, so a hidden one isn't drawn;
 *   `afterRender` lets the panel bring its foot up to date. `ctx` and
 *   `showInText` are what the change notice's card needs (and `ctx`, a
 *   row's “Label…” and “Add to collection…”). `openNotebook` (Study) opens the Notebook's
 *   place in place on a plain press of a link to it, which otherwise goes
 *   there as a link. `inPanel` is the Notebook panel's list of
 *   the chapter in view (`follow` names it), headed "This chapter" with the
 *   whole notebook's count as a link; `emptyAction` is the one button under
 *   the line a chapter holding nothing shows ("Show me how"), where `when`
 *   allows it. `firstVisit` (Study's) is Study's empty state (first-use.js,
 *   `createFirstVisit`), drawn in place of the head and the empty line while
 *   the notebook holds nothing (AC-01 to AC-05).
 * @returns {{ el: HTMLElement, render: (opts?: { focusIndex?: number | null }) => Promise<void>,
 *   follow: (passage: object) => void, showLabel: (labelId: string) => Promise<boolean>,
 *   showRecord: (id: string) => Promise<boolean>, destroy: () => void,
 *   touchesChapters: (keys: Set<string> | null) => boolean }}
 */
export function createMineTab({ store, storeError, scope: pageScope = null, addAction = null, visible, afterRender = () => {}, onEdit = null, goHere = null, ctx = null, showInText = null, openNotebook = null, inPanel = false, emptyAction = null, firstVisit = null, readLines = readChapterLines }) {
  const n = ++seq;
  // The record whose Label… button opened the popover now showing (so a
  // redraw can point the popover at the button that replaces it).
  let labelsRow = null;
  let collectionsRow = null; // likewise for Add to collection…
  const el = document.createElement("div");
  el.className = "desk-mine";
  el.innerHTML = `
    ${inPanel ? `<div class="desk-mine__head">
      <h3 class="desk-mine__title" id="deskMineTitle${n}">This chapter<span aria-hidden="true"> · </span><span class="sr-only">, </span><span class="desk-mine__chapter"></span></h3>
      <a class="kit-inline kit-go desk-mine__all" href="/study/?notebook" hidden></a>
    </div>` : ""}
    ${pageScope && !inPanel ? `<div class="desk-seg desk-mine__scope" role="radiogroup" aria-label="Which of my notes">
      <label class="desk-seg__option">
        <input type="radio" class="desk-seg__input" name="desk-mine-scope" value="chapter" checked />
        <span class="desk-seg__text"></span>
      </label>
      <label class="desk-seg__option">
        <input type="radio" class="desk-seg__input" name="desk-mine-scope" value="everything" />
        <span class="desk-seg__text">Everything</span>
      </label>
    </div>` : ""}
    ${addAction && store ? `<button type="button" class="desk-mine__add"></button>` : ""}
    <div class="desk-nb__filters desk-mine__filters" role="group" aria-label="Filter and sort" hidden></div>
    <p class="desk-mine__whatsnew" hidden><a class="kit-go" href="/study/?notebook#whats-new"></a></p>
    <p class="desk-mine__changed" hidden></p>
    <p class="sr-only" role="status" data-mine-status></p>
    <p class="desk-mine__count" hidden></p>
    <p class="desk-mine__links" data-mine-links hidden><a class="kit-go" href="/study/?notebook">Notebook</a></p>
    <p class="desk-mine__here" hidden></p>
    <ul class="desk-list"></ul>
    <p class="desk-panel__empty" hidden></p>
    ${openNotebook ? `<p class="desk-mine__onward" hidden><a class="kit-go" href="/study/?notebook"></a></p>` : ""}
    ${emptyAction ? `<button type="button" class="kit-btn kit-btn--tinted desk-mine__how" hidden></button>` : ""}
    <section class="desk-mine__pins" aria-labelledby="deskMinePinsTitle${n}" hidden>
      <h3 class="desk-mine__pins-title" id="deskMinePinsTitle${n}">Saved footnotes</h3>
      <ul class="desk-list desk-mine__pin-list"></ul>
    </section>`;
  if (pageScope && !inPanel) el.querySelector(".desk-seg__text").textContent = pageScope.label;
  // The passage /desk's LIT pane is at, or the chapter in view beside the
  // panel (`follow`); null elsewhere.
  let following = null;
  const chapterName = el.querySelector(".desk-mine__chapter");
  const allLink = el.querySelector(".desk-mine__all");
  const howButton = el.querySelector(".desk-mine__how");
  if (howButton) {
    howButton.textContent = emptyAction.label;
    howButton.addEventListener("click", () => emptyAction.run());
  }
  const addButton = el.querySelector(".desk-mine__add");
  if (addButton) {
    addButton.textContent = addAction.label;
    addButton.addEventListener("click", () => addAction.run(addButton));
  }
  // Study's empty state, first in the tab, shown only while the notebook
  // holds nothing (render).
  const headBox = el.querySelector(".desk-mine__head");
  const welcome = firstVisit && store ? createFirstVisit({ store, id: `deskMineFirst${n}`, ...firstVisit }) : null;
  if (welcome) {
    welcome.el.hidden = true;
    el.prepend(welcome.el);
  }

  // The tab's own list, not the pins' (also a .desk-list).
  const list = el.querySelector(":scope > .desk-list");
  const empty = el.querySelector(".desk-panel__empty");
  const pinBox = el.querySelector(".desk-mine__pins");
  const pinList = el.querySelector(".desk-mine__pin-list");
  const changed = el.querySelector(".desk-mine__changed");
  const whatsNew = el.querySelector(".desk-mine__whatsnew");
  const countLine = el.querySelector(".desk-mine__count");
  const hereLine = el.querySelector(".desk-mine__here");

  // A row dragged onto a sheet or into a collection beside the tab (E302):
  // its links drag as links, and hold its record as an offer too
  // (drag-offers.js), which a sheet's page or a collection's list takes.
  // "Add to collection…" stays the way that needs no drag.
  const drawnRecords = new Map(); // the rows' records, by id, as last drawn
  let dragToken = null;
  el.addEventListener("dragstart", (e) => {
    const li = e.target instanceof Element ? e.target.closest(".desk-item[data-id]") : null;
    const r = li && el.contains(li) ? drawnRecords.get(li.dataset.id) : null;
    if (!r || !e.dataTransfer) return;
    const ref = recordReference(r);
    const name = ref ? `${kindName(r.kind)} on ${ref}` : kindName(r.kind);
    if (dragToken) releaseOffer(dragToken);
    dragToken = holdOffer(dragOffer({ store, ctx, recordIds: [r.id], name }));
    e.dataTransfer.effectAllowed = "copyLink";
    e.dataTransfer.setData(OFFER_TYPE, dragToken);
  });
  el.addEventListener("dragend", () => {
    if (dragToken) releaseOffer(dragToken);
    dragToken = null;
  });
  // The line under the count, "Notebook," outside the panel, whose link to
  // the Notebook is in its head ("All 128 in the Notebook").
  const linksLine = el.querySelector("[data-mine-links]");
  const notebookLink = linksLine.querySelector("a");
  // Under a chapter holding nothing, the way on to what is kept elsewhere
  // (E309; BVJ, 2026-12-08, from Fable's review: "From Notebook" in a
  // collection opened onto "Nothing kept in John 7 yet," a dead end).
  const onward = el.querySelector(".desk-mine__onward");
  const onwardLink = onward?.querySelector("a") ?? null;
  if (openNotebook) {
    // In Study the Notebook is a place of the page (Phase 10): a plain press
    // opens it here, as the sidebar's row does, and a modified press or the
    // middle button opens it in a new tab as a link (it was a new tab for
    // every press while it was a page of its own, E176 and ST-69).
    const here = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      openNotebook();
    };
    notebookLink.addEventListener("click", here);
    allLink?.addEventListener("click", here);
    onwardLink?.addEventListener("click", here);
  }
  // Choosing the list's scope says how much it holds through a live region
  // that is always in the page (NB3-5; the Search pane's way, DK-2). Only a
  // change the reader made speaks (`refilter`); the visible count line is not
  // itself live, or opening the tab would read it.
  const statusEl = el.querySelector("[data-mine-status]");
  let speak = false;
  let statusTimer = 0;
  const tell = (text) => {
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      statusEl.textContent = "";
      statusEl.textContent = text;
    }, 600);
  };
  /** Redraw after the reader chose the list's scope, a filter or an order, and say what it holds. */
  const refilter = () => {
    speak = true;
    revealed = LIST_PAGE_SIZE; // a new scope starts at the first page again
    return render();
  };

  // The row over the list (Q414): Kind ▾, Color ▾, Label ▾, and the order,
  // each a menu (list-menus.js). What they choose holds for the visit.
  const filtersBox = el.querySelector(".desk-mine__filters");
  const kindButton = listMenuButton("kind", "Kind", (b) => openFilterMenu("kind", b));
  const colorButton = listMenuButton("color", "Color", (b) => openFilterMenu("color", b));
  const labelButton = listMenuButton("labelId", "Label", (b) => openFilterMenu("labelId", b));
  const sortButton = listMenuButton("sort", "Sort by", (b) => openSortMenu(b));
  filtersBox.append(kindButton, colorButton, labelButton, sortButton);
  let filters = { ...NO_FILTERS };
  let sort = BIBLE_ORDER;
  let menu = null; // the open menu's handle, with its button
  // What the last drawing listed, for the menus' choices and counts.
  let lastMarks = [];
  let lastEvery = [];
  let lastLabels = new Map();
  // The rows of the list; headings sit among them.
  const rowsOf = () => list.querySelectorAll(":scope > .desk-item");
  const rowOf = (id) => list.querySelector(`:scope > .desk-item[data-id="${CSS.escape(id)}"]`);
  const openNotes = new Set(); // notes clicked open in the list, for this visit
  const openPins = new Set(); // pinned footnotes clicked open, likewise
  // The chapter first on a Chapter View chapter; /desk's pane starts on
  // everything unless the reader chose otherwise (`start`, E119).
  let scope = pageScope ? (pageScope.start ?? "chapter") : "everything";
  for (const radio of el.querySelectorAll(".desk-mine__scope input")) {
    radio.checked = radio.value === scope;
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      scope = radio.value;
      pageScope.onChoose?.(scope);
      refilter();
    });
  }

  let shown = []; // the records the list shows now, in its order
  let inBible = []; // the same in Bible order, which /desk's follow reads (Q414)
  let revealed = LIST_PAGE_SIZE; // how many rows the reader has asked to see (LG8-2)
  let lastKeys = null; // the chapters the last list's records sit on, for onDeskChapters
  let followedOnce = false;
  let followKey = null; // the chapter `follow` last heard of
  let hereReady = false; // the first drawing is not announced

  /**
   * /desk: make sure the records on this passage are in view. The row looked
   * for is `followTarget`'s; when it is already in view the list stays put,
   * so a reader moving through the text sees it move only as needed. With
   * nothing kept in the chapter the nearest records are brought up instead,
   * and a line says there is nothing here (`markHere`).
   */
  function follow(p) {
    following = p ?? null;
    // The pane's "This chapter" is the lead LIT tab's: a new chapter
    // there redraws the list (E119). The first call only notes it.
    const key = following?.bookKey ? `${following.bookKey} ${following.chapter ?? ""}` : "";
    const moved = key !== followKey;
    followKey = key;
    // Beside a chapter the list is the chapter in view's, so only a new
    // chapter changes it, and it starts again at its top.
    if (inPanel) {
      drawHead();
      if (!moved) return;
      const box = list.isConnected ? scroller(el) : null;
      if (box) box.scrollTop = 0;
      render();
      return;
    }
    if (moved && pageScope?.dynamic && scope === "chapter") {
      render();
      return;
    }
    markHere();
    if (!p?.bookKey || !list.isConnected) return;
    const hit = followTarget(inBible, p);
    if (hit) reveal(hit.record);
    const row = hit ? rowOf(hit.record.id) : null;
    const box = row ? scroller(el) : null;
    if (!box) return;
    const r = row.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    // Below whatever lies over the list's top (the right pane's title row).
    const top = listTop(box);
    if (r.top >= b.top + top - 8 && r.bottom <= b.bottom) return;
    box.scrollTop = Math.max(0, box.scrollTop + (r.top - b.top) - top);
  }

  /**
   * Mark the row being followed to (E22) when it is in the chapter being
   * read, and say so when nothing in the list is.
   */
  function markHere() {
    // The panel's list is one chapter's already.
    if (inPanel) {
      hereLine.hidden = true;
      return;
    }
    for (const row of list.querySelectorAll('[aria-current="location"]')) row.removeAttribute("aria-current");
    const hit = following?.bookKey ? followTarget(inBible, following) : null;
    if (hit?.here) rowOf(hit.record.id)?.setAttribute("aria-current", "location");
    const label =
      following?.bookKey && following.chapter ? passageLabel({ bookKey: following.bookKey, chapter: following.chapter }) : "";
    const say = Boolean(label) && shown.length > 0 && !hit?.here;
    hereLine.hidden = !say;
    if (say) {
      const line = `Nothing kept in ${label}.`;
      // Said when it changes, as the LIT pane moves to a chapter holding none
      // (NB3-5); the same line drawn again is not.
      if (hereLine.textContent !== line) {
        hereLine.textContent = line;
        if (hereReady) tell(line);
      }
    }
  }

  // What the list has drawn, so "Show N more" adds rows without rebuilding
  // the ones there (LG8-2).
  let paint = null;
  const moreItem = document.createElement("li");
  moreItem.className = "desk-mine__more";
  moreItem.setAttribute("role", "presentation");
  const moreButton = document.createElement("button");
  moreButton.type = "button";
  moreButton.className = "desk-mine__more-button";
  moreItem.append(moreButton);
  moreButton.addEventListener("click", () => {
    if (!paint) return;
    const { next } = pageRows(shown.length, revealed);
    revealed = paint.rows + next;
    const first = drawMore(true);
    // Focus goes to the first row just shown, so a keyboard reader carries on from there.
    first?.querySelector(".desk-item__ref")?.focus({ preventScroll: false });
    tell(`${next} more shown. ${paint.rows} of ${shown.length} listed.`);
  });

  /**
   * Draw the rows up to `revealed` that are not drawn yet, and keep the button
   * at the foot while any are left. Returns the first new row.
   */
  function drawMore(keepOpen) {
    const { shown: rows, left, next } = pageRows(shown.length, revealed);
    const entries = pagedEntries(paint.sections, rows);
    const fresh = entries.slice(paint.entries.length);
    paint.entries = entries;
    paint.rows = rows;
    moreItem.remove();
    const nodes = fresh.map((e) =>
      e.type === "heading" ? headingFor(e.title) : rowFor(e.record, paint.notices.get(e.record.id), paint.labelsById),
    );
    list.append(...nodes);
    if (left > 0) {
      moreButton.textContent = moreRowsText(next);
      moreButton.setAttribute("aria-label", `${moreRowsText(next)} of the ${left} not yet listed`);
      list.append(moreItem);
    }
    if (keepOpen) {
      markHere();
      markCut();
    }
    return nodes.find((n) => n.classList.contains("desk-item")) ?? null;
  }

  /** /desk's follow: make sure the row for `record` is drawn, adding pages as needed. */
  function reveal(record) {
    if (!paint || rowOf(record.id)) return;
    const at = shown.findIndex((r) => r.id === record.id);
    if (at < 0) return;
    revealed = Math.max(revealed, at + 1);
    drawMore(true);
  }

  let renderSeq = 0;
  async function render({ focusIndex = null, focusPin = null } = {}) {
    if (!visible() && focusIndex === null && focusPin === null) return;
    const seq = ++renderSeq;
    if (!store) {
      list.replaceChildren();
      shown = [];
      countLine.hidden = true;
      linksLine.hidden = true;
      hereLine.hidden = true;
      pinBox.hidden = true;
      changed.hidden = true;
      filtersBox.hidden = true;
      if (allLink) allLink.hidden = true;
      if (howButton) howButton.hidden = true;
      empty.hidden = false;
      empty.textContent =
        "This browser isn’t letting the site keep a Notebook. Private windows sometimes don’t. Open the site in a regular window to keep notes.";
      if (storeError) console.error("Study: the notebook didn't open", storeError);
      return;
    }
    const everyRecord = await store.all(); // once a render: a clone of every sheet too (DK-5)
    // Sheets are not notes: they have a list and a page of their own (LV3-3,
    // BVJ 2026-11-07), so nothing below sees them, and every count, filter,
    // label choice and empty line agrees about what this list holds.
    const everything = withoutSheets(
      scope === "chapter" && pageScope ? await pageScope.load(store, following) : liveRecords(everyRecord),
    );
    if (seq !== renderSeq) return; // a newer render has started
    // Study's empty state stands for the head and the empty line while the
    // notebook holds nothing a reader made (AC-05).
    const welcoming = Boolean(welcome) && notebookEmpty(everyRecord);
    // Pins have a group of their own, and a reading place another client kept
    // is not listed (E9: only what the reader marked); nor is a label, which
    // is not a mark at all (`listable`).
    const marks = listable(everything);
    const labelsById = labelMap(everyRecord);
    // A label deleted meanwhile filters nothing.
    if (filters.labelId && !labelsById.has(filters.labelId)) filters = { ...filters, labelId: null };
    lastMarks = marks;
    lastEvery = everyRecord;
    lastLabels = labelsById;
    // What the filters leave (Q414): the list's rows, and its pinned
    // footnotes, in the order chosen.
    const kept = narrow(marks, filters, labelsById);
    const records = kept.filter((r) => r.kind !== "footnotePin");
    const pinsKept = kept.filter((r) => r.kind === "footnotePin");
    const pins = sort === NEWEST_FIRST ? newestFirst(pinsKept) : groupRecords(pinsKept).pins;
    // The panel's head counts the whole notebook, as its link leads there.
    if (inPanel) drawHead(listable(withoutSheets(liveRecords(everyRecord))).length, marks.length);
    if (headBox) headBox.hidden = welcoming;
    if (welcome) {
      welcome.el.hidden = !welcoming;
      if (welcoming) welcome.refresh();
    }

    const notices = store && ctx ? noticesFor([...records, ...pins]) : new Map();
    drawChanged([...records, ...pins], notices);
    drawCount(records);
    drawFilters(marks, everyRecord, labelsById, welcoming);
    linksLine.hidden = inPanel;

    // In Bible order, under a heading for each chapter once there is more
    // than one place to tell apart; newest first, one run of rows (Q414).
    const groups = groupRecords(records);
    const bible = [];
    for (const book of groups.books) {
      for (const chapter of book.chapters) bible.push({ title: chapter.label, records: chapter.records });
    }
    if (groups.glossary.length) bible.push({ title: "Notes on glossary entries", records: groups.glossary });
    if (groups.articles.length) bible.push({ title: "Notes on articles", records: groups.articles });
    if (groups.other.length) bible.push({ title: "Other items", records: groups.other });
    const sections = sort === NEWEST_FIRST ? (records.length ? [{ title: "Newest first", records: newestFirst(records) }] : []) : bible;
    // Only the first page of rows is drawn, then "Show N more" (LG8-2); the
    // count and `shown` still cover the whole list.
    shown = sections.flatMap((section) => section.records);
    inBible = bible.flatMap((section) => section.records);
    lastKeys = chapterKeysOf(marks);
    paint = { sections, notices, labelsById, entries: [], rows: 0 };
    const keepFocus = holdRowFocus(el);
    list.replaceChildren();
    drawMore(false);
    markHere();
    pinBox.hidden = pins.length === 0;
    const letters = pinLetters(pins);
    pinList.replaceChildren(...pins.map((r) => pinRowFor(r, notices.get(r.id), labelsById, letters.get(r.id) ?? null)));
    keepFocus();
    empty.hidden = welcoming || records.length > 0 || pins.length > 0;
    // The filters left nothing of a list that holds something (Q414).
    const narrowedAway = marks.length > 0 && filtering(filters);
    empty.textContent = narrowedAway
      ? emptyWords(marks.length, { words: false })
      : scope === "chapter"
        ? typeof pageScope.empty === "function" ? pageScope.empty(following) : pageScope.empty
        : "Nothing kept yet. On a chapter, select a verse number and choose “Note,” “Highlight,” or “Bookmark.”";
    // What the Notebook holds beyond this chapter, under its empty line.
    if (onward) {
      onward.hidden = empty.hidden || narrowedAway || scope !== "chapter" || lastTotal === 0;
      onwardLink.textContent = lastTotal === 1 ? "1 in the Notebook" : `All ${lastTotal} in the Notebook`;
    }
    // "Show me how" (NX-13): only under the chapter's own empty line.
    if (howButton) {
      howButton.hidden = empty.hidden || narrowedAway || scope !== "chapter" || (emptyAction.when ? !emptyAction.when(following) : false);
    }
    if (speak) {
      speak = false;
      // Pinned footnotes alone have no count line: say theirs.
      tell(!countLine.hidden ? countLine.textContent : pins.length ? `${describeCounts(pins)}.` : empty.hidden ? "" : empty.textContent);
    }
    // A save that redrew the list took the button the open Label… popover
    // belongs to; point it at the one that replaced it, so closing it returns
    // focus there.
    const open = currentPanel();
    for (const [row, cls] of [[labelsRow, "desk-item__labels"], [collectionsRow, "desk-item__collections"]]) {
      if (!open || !row) continue;
      const b = el.querySelector(`[data-id="${CSS.escape(row)}"] .${cls}`);
      if (b && open.kind === (cls === "desk-item__labels" ? "labels" : "collections")) {
        open.trigger = b;
        open.restoreFocus = b;
      }
    }

    markCut();
    drawWhatsNew(everyRecord, seq);

    if (focusIndex !== null) {
      const rows = list.querySelectorAll(".desk-item__delete");
      const target = rows[Math.min(focusIndex, rows.length - 1)];
      (target ?? el.closest(".desk-panel__body") ?? el).focus({ preventScroll: false });
    }
    if (focusPin !== null) {
      const rows = pinList.querySelectorAll(".desk-item__unpin");
      const target = rows[Math.min(focusPin, rows.length - 1)] ?? list.querySelector(".desk-item__delete");
      (target ?? el.closest(".desk-panel__body") ?? el).focus({ preventScroll: false });
    }
    // /desk's first drawing: show the passage being read.
    if (following && !followedOnce) {
      followedOnce = true;
      follow(following);
    }
    hereReady = true;
    afterRender();
  }

  // "12 notes, 4 highlights." for the list; pinned footnotes have their
  // group's heading under it, so the line leaves them out (E236).
  function drawCount(all) {
    countLine.hidden = all.length === 0;
    if (all.length) countLine.textContent = `${describeCounts(all)}.`;
  }

  /**
   * The row of menus (Q414), shown while the list holds two marks, or one
   * with a filter on: Kind ▾ always, Color ▾ with highlights here, Label ▾
   * with labeled bookmarks here, and the order. A menu whose choice is in
   * force shows while it is, so it can be cleared.
   */
  function drawFilters(marks, every, labelsById, welcoming) {
    const show = Boolean(store) && !welcoming && (marks.length > 1 || (marks.length > 0 && filtering(filters)));
    filtersBox.hidden = !show;
    if (!show) return;
    drawFilterButton(kindButton, kindChoices(marks, filters, labelsById), filters.kind);
    colorButton.hidden = !filters.color && !marks.some((r) => r.kind === "highlight");
    if (!colorButton.hidden) drawFilterButton(colorButton, colorChoices(marks, filters, labelsById), filters.color);
    const labels = labelMenu(marks, every, labelsById);
    labelButton.hidden = labels.length < 2;
    if (!labelButton.hidden) drawFilterButton(labelButton, labels, filters.labelId);
    drawSortButton(sortButton, sort);
  }

  /** Label ▾'s choices: the labels on the bookmarks listed, and the one chosen. */
  function labelMenu(marks, every, labelsById) {
    const here = labelsHere(marks, labelsById);
    if (filters.labelId) here.add(filters.labelId);
    return labelChoices(every, marks, filters, labelsById).filter((c) => c.value === null || here.has(c.value));
  }

  /** Close the open menu; true when it was `button`'s, which a second press only closes. */
  function closeMenu(button) {
    if (!menu) return false;
    const same = menu.button === button;
    menu.close(same);
    return same;
  }

  /**
   * After a pick, focus stays on its button, unless the redraw took the button
   * or the row away (clearing the last filter on a chapter of one mark, or the
   * color filter where nothing here is highlighted): then it goes to Kind ▾,
   * else to the list's first row.
   */
  async function afterPick(button) {
    button.focus();
    await refilter();
    if (filtersBox.hidden) {
      (list.querySelector("a.desk-item__ref, .desk-item__delete") ?? pinList.querySelector("a.desk-item__ref, .desk-item__unpin"))?.focus();
    } else if (button.hidden) {
      kindButton.focus();
    }
  }

  /**
   * The list narrowed to one label, as Label ▾ narrows it, for a label's
   * "Show only Advent" in This verse, which has no such menu (E255). What else
   * narrowed the list gives way, so the bookmark it was asked from is in it.
   * Focus goes to Label ▾, which says the label and lets it go again; false
   * where the chapter holds nothing to narrow, so there is no Label ▾.
   */
  async function showLabel(labelId) {
    menu?.close(false);
    filters = { ...NO_FILTERS, labelId };
    // A drawing that began meanwhile (a tab's own first, as it opens) takes
    // this one's place, so it is asked again until it is the newest.
    let before;
    do {
      before = renderSeq;
      await refilter();
    } while (renderSeq > before + 1);
    if (filtersBox.hidden || labelButton.hidden) return false;
    labelButton.focus();
    return true;
  }

  /**
   * A record's row brought into view and ringed for a moment, focus on its
   * reference (a bookmark's mark in the margin). A filter hiding it gives
   * way, as showLabel's do, and a long list draws the pages down to it.
   * False where the list doesn't hold it.
   */
  async function showRecord(id) {
    menu?.close(false);
    // A drawing that began meanwhile (the tab's own, as it opens or moves
    // to the record's chapter) takes this one's place, so it is asked again
    // until it is the newest.
    const settle = async (draw) => {
      let before;
      do {
        before = renderSeq;
        await draw();
      } while (renderSeq > before + 1);
    };
    await settle(render);
    if (!shown.some((r) => r.id === id) && filtering(filters)) {
      filters = { ...NO_FILTERS };
      await settle(refilter);
    }
    const record = shown.find((r) => r.id === id);
    if (!record) return false;
    reveal(record);
    const row = rowOf(id);
    if (!row) return false;
    bringIntoList(row);
    ring(row);
    row.querySelector(".desk-item__ref")?.focus({ preventScroll: true });
    return true;
  }

  // The row showRecord rings: a border for a moment, then gone at the
  // Settled leaving speed. A change of color, not of place, so reduced
  // motion keeps the border and loses only the fade.
  let ringTimers = [];
  function ring(row) {
    for (const t of ringTimers) clearTimeout(t);
    for (const r of list.querySelectorAll(".desk-item--ring")) r.classList.remove("desk-item--ring", "desk-item--ring-out");
    row.classList.add("desk-item--ring");
    ringTimers = [
      setTimeout(() => row.classList.add("desk-item--ring-out"), RING_MS),
      setTimeout(() => row.classList.remove("desk-item--ring", "desk-item--ring-out"), RING_MS + RING_OUT_MS),
    ];
  }

  function openFilterMenu(key, button) {
    if (closeMenu(button)) return;
    const choices =
      key === "kind"
        ? kindChoices(lastMarks, filters, lastLabels)
        : key === "color"
          ? colorChoices(lastMarks, filters, lastLabels)
          : labelMenu(lastMarks, lastEvery, lastLabels);
    const handle = openListMenu({
      button,
      id: `deskMineFilter${n}-${key}`,
      choices,
      value: filters[key] ?? null,
      onPick: (value) => {
        filters = chooseFilter(filters, key, value);
        afterPick(button);
      },
      onClose: (close) => {
        if (menu?.close === close) menu = null;
      },
    });
    menu = { ...handle, button };
  }

  /** The order's menu (Q414): what is filtered stays so, in the new order. */
  function openSortMenu(button) {
    if (closeMenu(button)) return;
    const handle = openListMenu({
      button,
      id: `deskMineSort${n}`,
      choices: sortChoices(),
      value: sort,
      onPick: (value) => {
        if (value && value !== sort) {
          sort = value;
          afterPick(button);
        } else button.focus();
      },
      onClose: (close) => {
        if (menu?.close === close) menu = null;
      },
    });
    menu = { ...handle, button };
  }

  /**
   * The panel's head: "This chapter · John 4," and "All 128 in the Notebook"
   * once the notebook holds anything (`total`, the last count when not
   * given), or "Notebook" while it holds no more than the tab shows
   * (`here`), where a count would only say the list's again (BDR,
   * 2026-12-01, E236: "1 in the Notebook" over one pinned footnote).
   */
  let lastTotal = 0;
  let lastHere = 0;
  function drawHead(total = lastTotal, here = lastHere) {
    if (!inPanel) return;
    lastTotal = total;
    lastHere = here;
    chapterName.textContent = following?.label ?? pageScope?.label ?? "";
    allLink.hidden = !store || total === 0;
    allLink.textContent = total <= here ? "Notebook" : total === 1 ? "1 in the Notebook" : `All ${total} in the Notebook`;
  }

  // A chapter's heading among the rows. Not a list item to a screen reader
  // (the list stays a list of records), but still a heading to move by.
  function headingFor(title) {
    const li = document.createElement("li");
    li.className = "desk-mine__heading";
    li.setAttribute("role", "presentation");
    const h = document.createElement("h3");
    h.className = "desk-mine__heading-text";
    h.textContent = title;
    li.append(h);
    return li;
  }

  /** What a record has, as chips: a bookmark's labels, then the collections it is in (E254, E255). */
  function chipsFor(r, on, labelsById) {
    return rowChips(r, {
      labelsById,
      store,
      ctx,
      records: lastEvery,
      reference: on,
      showOnly: {
        chosen: () => filters.labelId,
        choose: (id) => {
          filters = chooseFilter(filters, "labelId", id);
          return refilter();
        },
      },
      redraw: () => render(),
      fallback: () => (labelButton.hidden ? kindButton : labelButton),
    });
  }

  /** Label…, a saved passage's and a saved footnote's (E149, E324); null for anything else. */
  function labelTag(r, on) {
    if (!store || !ctx || !takesLabels(r) || !canEdit(r)) return null;
    const tag = document.createElement("button");
    tag.type = "button";
    tag.className = "desk-item__tag desk-item__labels";
    tag.textContent = "Label…";
    tag.setAttribute("aria-label", `Label: ${labelsSubject(r, on)}`);
    tag.addEventListener("click", () => {
      labelsRow = r.id;
      // Forget the record once its popover has closed.
      openLabelsPopover({ trigger: tag, store, ctx, recordId: r.id, name: labelsSubject(r, on) }).then(() => {
        const open = currentPanel();
        if (!open) return;
        const done = open.onClose;
        open.onClose = () => {
          done?.();
          labelsRow = null;
        };
      });
    });
    return tag;
  }

  /** Add to collection…, after Label… where a row has one (D13, decision 24). */
  const collectionTag = (r, on) => collectionsTag({ store, ctx, record: r, reference: on, track: (id) => (collectionsRow = id) });

  /** Edit, a note's, a bookmark's (its name and verse, E9), and a saved passage's (its verses and labels, E324). */
  function editTag(r, on) {
    if (!onEdit || !(r.kind === "note" || ((r.kind === "bookmark" || r.kind === "savedPassage") && canEdit(r)))) return null;
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "desk-item__edit";
    edit.textContent = "Edit";
    edit.setAttribute("aria-label", `Edit ${nameOf(r).toLowerCase()}${on ? ` on ${on}` : ""}`);
    edit.addEventListener("click", (e) => {
      e.stopPropagation();
      onEdit(r, edit);
    });
    return edit;
  }

  // One line above the list when a publish since the reader last looked
  // touched their verses (B3), linking to the notebook page's section. Not
  // waited for: the feed is fetched (once per tab) after the list is drawn,
  // and only when something kept sits on a verse.
  async function drawWhatsNew(records, seq) {
    let line = null;
    try {
      line = await (await import("./whats-new.js")).panelLine(store, records); // a chunk of its own (LG-10)
    } catch (err) {
      console.error("Study: what's new couldn't be worked out", err);
    }
    if (seq !== renderSeq) return;
    whatsNew.hidden = !line;
    if (line) {
      const link = whatsNew.querySelector("a");
      link.textContent = line.text;
      link.href = line.href;
    }
    afterRender();
  }

  // One line above the list when the wording has changed under any of it.
  function drawChanged(records, notices) {
    let changedN = 0;
    let moved = 0;
    let gone = 0;
    for (const r of records) {
      const n = notices.get(r.id);
      if (!n) continue;
      if (n.kind === "lost") gone++;
      else if (n.kind === "moved") moved++;
      else changedN++;
    }
    const parts = [];
    if (changedN) parts.push(`The wording has changed under ${changedN} of these.`);
    if (moved) parts.push(`Words have moved under ${moved} of these.`);
    if (gone) parts.push(`${gone} of these ${gone === 1 ? "is" : "are"} not in the text any more.`);
    changed.hidden = parts.length === 0;
    changed.textContent = parts.join(" ");
  }

  /** The card for a row's notice, and where focus goes once the reader has chosen. */
  function openCard(trigger, r, li) {
    const index = Array.from(rowsOf()).indexOf(li);
    openNotice(trigger, r, {
      store,
      ctx,
      showInText,
      restoreFocus: trigger,
      onDone: async (what) => {
        if (what === "show") return;
        if (what === "delete") return render({ focusIndex: index });
        await render();
        const back = () => {
          const row = list.querySelector(`[data-id="${CSS.escape(r.id)}"]`);
          (row?.querySelector("a.desk-item__ref") ?? row?.querySelector(".desk-item__delete"))?.focus({ preventScroll: true });
        };
        back();
        // The notebook's first write of a visit draws the list once more
        // (the store tells the panel it asked the browser to keep it), which
        // would take focus off the row: look again.
        setTimeout(() => {
          if (!document.activeElement || document.activeElement === document.body) back();
        }, 400);
      },
    });
  }

  function rowFor(r, notice = null, labelsById = new Map()) {
    drawnRecords.set(r.id, r);
    const li = document.createElement("li");
    li.className = "desk-item";
    li.dataset.id = r.id;
    const ref = recordReference(r);
    const href = recordHref(r);
    const head = document.createElement(href ? "a" : "span");
    head.className = "desk-item__ref";
    head.textContent = ref || kindName(r.kind);
    if (href) head.href = href;
    // A record on this page (a note on this chapter) is gone to in place,
    // scrolled to and marked, rather than reloading. Otherwise it is an ordinary link.
    const goTo = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      goHere.go(r);
    };
    const revealHere = Boolean(href && goHere?.can(r));
    if (revealHere) head.addEventListener("click", goTo);
    const kind = document.createElement("span");
    kind.className = "desk-item__kind";
    if (r.kind === "bookmark") drawBookmarkLine(kind, r, nameOf(r));
    else {
      kind.textContent = nameOf(r);
      addKindGlyph(kind, r.kind);
    }
    li.append(head, kind);
    if (r.kind === "bookmark" && isFollowing(r)) kind.after(followLinkButton(r, ref), moveItHereButton(r, ref));
    // A bookmark starts following the reader from this link (a modified
    // click opens elsewhere and doesn't). A saved passage's leaves any follow
    // be: the two are unrelated (E324).
    if (href && r.kind === "bookmark") {
      head.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        // On a page that doesn't follow the reader, a link handled in place
        // moves nothing, so it must not start a follow it can't carry out. On
        // /desk (E28) the link was handled in place: `goTo`, added first, has
        // already moved the lead LIT tab to the bookmark, so the follow
        // starts with no link (the page isn't left) and forgets that jump's
        // report; reading on from the bookmark then moves it.
        if (isFollowing(r) && (!revealHere || followsHere())) followBookmark(r, revealHere ? null : head.href);
        else stopFollowing();
      });
    }
    const on = ref;
    if (r.kind === "note") {
      // Led by its marker, at two lines unless hovered, focused, opened by
      // its caret (kept open for this visit), or the list shows notes in
      // full. The note itself goes to its place, as its reference does
      // (BVJ, 2026-10-07).
      const row = document.createElement("div");
      row.className = "desk-item__note-row";
      if (openNotes.has(r.id)) row.classList.add("desk-item__note-row--open");
      // A link in the words can't sit inside a link, so the note's own link
      // is its marker, stretched over the row (desk-stretch); the words'
      // links are lifted above it. The reference above is the same link by
      // name, so the marker's is left to the mouse.
      const note = document.createElement("div");
      note.className = "desk-item__note";
      const mark = glyph(r.marker, "desk-glyph desk-item__glyph");
      if (href) {
        note.classList.add("desk-stretch", "desk-item__note--go");
        const go = document.createElement("a");
        go.className = "desk-item__go";
        go.href = href;
        go.tabIndex = -1;
        go.setAttribute("aria-hidden", "true");
        go.innerHTML = mark;
        if (revealHere) go.addEventListener("click", goTo);
        note.append(go);
      } else {
        note.innerHTML = mark;
      }
      const words = document.createElement("span");
      words.className = "desk-item__words";
      fillNoteWords(words, r.body, "(the marker only)");
      note.append(words);
      const more = document.createElement("button");
      more.type = "button";
      more.className = "desk-item__more";
      more.hidden = true; // shown when the words are cut off (markCut)
      more.innerHTML = ICON_CARET;
      const syncMore = () => {
        const open = openNotes.has(r.id);
        more.setAttribute("aria-expanded", String(open));
        more.setAttribute("aria-label", `${open ? "Show less of" : "Show all of"} the note${on ? ` on ${on}` : ""}`);
      };
      syncMore();
      more.addEventListener("click", () => {
        if (openNotes.has(r.id)) openNotes.delete(r.id);
        else openNotes.add(r.id);
        row.classList.toggle("desk-item__note-row--open", openNotes.has(r.id));
        syncMore();
      });
      row.append(note, more);
      li.append(row);
    } else if (r.kind === "highlight") {
      // Its first words, wearing its own colour, go to its place as a note's
      // do. A highlight of a colour we don't know shows them plain.
      const quote = shortQuote(r.quote?.exact, HIGHLIGHT_WORDS);
      if (quote) {
        const words = document.createElement(href ? "a" : "p");
        words.className = "desk-item__highlight";
        if (href) words.href = href;
        if (revealHere) words.addEventListener("click", goTo);
        words.append(highlightedWords(colorOf(r), quote));
        li.append(words);
        keepLines(words, r, quote, readLines);
      }
    } else {
      const words = r.name ?? r.quote?.exact;
      if (typeof words === "string" && words) {
        const p = document.createElement("p");
        p.className = "desk-item__words";
        p.textContent = words;
        li.append(p);
      }
    }
    // Under its words: what changed in the text, what it has, what can be done.
    if (notice) li.append(flagButton(r, notice, (trigger) => openCard(trigger, r, li)));
    const chips = chipsFor(r, on, labelsById);
    if (chips) li.append(chips);
    const del = document.createElement("button");
    del.type = "button";
    del.className = "desk-item__delete";
    del.textContent = takeOff(r.kind)[0];
    del.setAttribute("aria-label", `${takeOff(r.kind)[0]} ${nameOf(r).toLowerCase()}${on ? ` on ${on}` : ""}`);
    del.addEventListener("click", () => remove(r, li));
    li.append(commandLine(editTag(r, on), labelTag(r, on), collectionTag(r, on), del));
    return li;
  }

  /**
   * A pinned footnote's row, the footnote's card cut short (E236): its
   * letter in its box (`letter`, null where the chapter's footnotes aren't
   * at hand), where it is, and the footnote's Pin, pressed, which unpins;
   * then the footnote as pinned, a flag if it was rewritten, its collections,
   * and Add to collection…. The footnote is the
   * reader's pin, not their words, but it is still put on the page as text,
   * never as HTML.
   */
  function pinRowFor(r, notice = null, labelsById = new Map(), letter = null) {
    drawnRecords.set(r.id, r);
    const li = document.createElement("li");
    li.className = "desk-item desk-item--pin";
    li.dataset.id = r.id;
    const ref = recordReference(r);
    const href = recordHref(r);
    const top = document.createElement("div");
    top.className = "desk-item__pin-head";
    if (letter) top.append(footnoteLetter(letter));
    const head = document.createElement(href ? "a" : "span");
    head.className = "desk-item__ref";
    head.textContent = ref || kindName(r.kind);
    if (href) head.href = href;
    // On its own chapter the Footnotes list is gone to in place; anywhere
    // else this is the ordinary link to the verse.
    if (href && canRevealFootnote(r)) {
      head.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
        if (revealFootnote(r)) e.preventDefault();
      });
    }
    // The footnote's own Pin as its card shows it saved (E67): the filled
    // pin, pressed, named as that Pin is ("Save footnote a," E324), so the pin
    // means saving here too. Its tooltip says what a press does, "Unsave"
    // (E236's "Unpin" until E324); pressed, it unsaves, with the undo bar.
    const unpin = document.createElement("button");
    unpin.type = "button";
    unpin.className = "desk-pin desk-pin--glyph desk-item__unpin";
    unpin.innerHTML = ICON_PIN;
    unpin.setAttribute("aria-pressed", "true");
    unpin.setAttribute("aria-label", `Save footnote${letter ? ` ${letter}` : ""}${ref ? ` on ${ref}` : ""}`);
    setTip(unpin, "Unsave");
    unpin.addEventListener("click", () => unpinRow(r, li));
    top.append(head, unpin);
    const words = document.createElement("p");
    words.className = "desk-item__words desk-item__pin-text";
    words.textContent = r.footnote;
    // Cut at three lines, with the caret a note's words have (E118): shown by
    // markCut only when the text is cut, and opening this one for the visit.
    const row = document.createElement("div");
    row.className = "desk-item__pin-row";
    if (openPins.has(r.id)) row.classList.add("desk-item__pin-row--open");
    const more = document.createElement("button");
    more.type = "button";
    more.className = "desk-item__more";
    more.hidden = true;
    more.innerHTML = ICON_CARET;
    const syncMore = () => {
      const open = openPins.has(r.id);
      more.setAttribute("aria-expanded", String(open));
      more.setAttribute("aria-label", `${open ? "Show less of" : "Show all of"} the pinned footnote${ref ? ` on ${ref}` : ""}`);
    };
    syncMore();
    more.addEventListener("click", () => {
      if (openPins.has(r.id)) openPins.delete(r.id);
      else openPins.add(r.id);
      row.classList.toggle("desk-item__pin-row--open", openPins.has(r.id));
      syncMore();
    });
    row.append(words, more);
    li.append(top, row);
    if (notice) li.append(flagButton(r, notice, (trigger) => openPinCard(trigger, r, li)));
    const chips = chipsFor(r, ref, labelsById);
    if (chips) li.append(chips);
    // Labels, as a saved passage has them (E324's part C), then its collections.
    const commands = commandLine(labelTag(r, ref), collectionTag(r, ref));
    if (commands) li.append(commands);
    return li;
  }

  /** The card for a pin's notice; focus goes back to the row, or the next one if the pin went. */
  function openPinCard(trigger, r, li) {
    const index = Array.from(pinList.children).indexOf(li);
    openNotice(trigger, r, {
      store,
      ctx,
      showInText,
      restoreFocus: trigger,
      onDone: async (what) => {
        if (what === "show") return;
        if (what === "delete") return render({ focusPin: index });
        await render();
        pinList.querySelector(`[data-id="${CSS.escape(r.id)}"] .desk-item__unpin`)?.focus({ preventScroll: true });
      },
    });
  }

  async function unpinRow(r, li) {
    const index = Array.from(pinList.children).indexOf(li);
    const done = await unpinRecord(store, r, {
      afterUndo: async () => {
        await render();
        pinList.querySelector(`[data-id="${CSS.escape(r.id)}"] .desk-item__unpin`)?.focus();
      },
    });
    if (done) await render({ focusPin: index });
  }

  // A caret only where there is more to show: on notes whose words run past
  // two lines and pinned footnotes past three, or that the reader has opened.
  function markCut() {
    requestAnimationFrame(() => {
      // Every read first, then every write: a write between two reads would
      // force a layout of the whole list for each long note (NB8-4).
      const rows = Array.from(el.querySelectorAll(".desk-item__note-row, .desk-item__pin-row"), (row) => {
        const words = row.querySelector(".desk-item__words");
        return {
          caret: row.querySelector(".desk-item__more"),
          open: row.classList.contains("desk-item__note-row--open") || row.classList.contains("desk-item__pin-row--open"),
          cut: words.scrollHeight > words.clientHeight + 1,
        };
      });
      for (const { caret, open, cut } of rows) caret.hidden = !(open || cut);
    });
  }

  async function remove(r, li) {
    const index = Array.from(rowsOf()).indexOf(li);
    const trash = await store.remove(r.id);
    if (!trash) return;
    // The change this made, read before anything else can write: the undo
    // button, like Ctrl+Z, takes back exactly this one (history.js).
    const entry = store.lastEntry();
    await render({ focusIndex: index });
    const ref = recordReference(r);
    showUndo(`${nameOf(r)}${ref ? ` on ${ref}` : ""} ${takeOff(r.kind)[1]}.`, async () => {
      await undoEntry(entry);
      await render();
      list.querySelector(`[data-id="${CSS.escape(r.id)}"] .desk-item__delete`)?.focus();
    });
  }

  document.addEventListener(SETTINGS_EVENT, markCut);

  // Take the tab down, for a Notebook tab on /study that closes (BA31).
  function destroy() {
    document.removeEventListener(SETTINGS_EVENT, markCut);
    window.clearTimeout(statusTimer);
    menu?.close(false);
  }

  /**
   * Whether the chapters in `keys` ("john 3") concern this list: a record's
   * wording is judged only where a LIT pane shows its chapter, so a pane
   * gaining or losing a chapter holding none of the list's records changes
   * nothing here (LG8-2). True before the first drawing.
   */
  function touchesChapters(keys) {
    if (!lastKeys || !keys) return true;
    for (const k of keys) if (lastKeys.has(k)) return true;
    return false;
  }

  return { el, render, follow, showLabel, showRecord, destroy, touchesChapters };
}
