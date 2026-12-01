// src/scripts/desk/tab-mine.js
//
// The Notebook panel's "Notes" tab (BVJ, 2026-10-08: it holds bookmarks
// and highlights too; NB-20): what the notebook keeps, with Delete, and for a note
// its marker glyph, its words at two lines and Edit. A caret opens one note
// for the visit, as one does a pinned footnote cut at three lines (E118: BVJ,
// 2026-11-12, dropped "Open all" and "Close all"). A note on this page's
// chapter takes the reader to its place (BVJ, 2026-10-07: decision 7 under "the margin switch").
//
// A highlight is named by its colour ("Yellow highlight") and shows its
// words (the first 24) wearing the highlight's own tint and underline, the
// look the page and the menus' swatches give it, and, like a note's words,
// they go to its place. Lists group by colour (decided 2026-10-09): when the
// list holds a highlight, a row of choices above it narrows the list to one
// colour, and "All" brings everything back. That choice is kept for the
// visit only, and goes back to All when its colour leaves the list.
//
// Continue reading has left the tab (Featherboa's Phase 5, "Nothing interrupts
// the reader"): the passage picker's first row and the notebook page hold it.
// A bookmark is a row in the list like a note (E9): its name, Edit (the name,
// and "Move as I read"), and Delete. One that moves as the reader reads says so, and following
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
// footnotes": each with its reference, the footnote as it read when pinned,
// cut at a few lines, Unpin, and a way to it: on its own chapter the
// Footnotes list, scrolled to and focused; anywhere else its verse's page.
// A pin whose footnote was rewritten carries the same flag the notes do.
// The group follows the list's scope and hides while a highlight colour is
// chosen, since that choice is about highlights.
//
// In the Notebook panel beside a chapter (`inPanel`; Featherboa's Phase 5,
// ST-69) the tab lists the chapter in view, which follows the reader as the
// page reads on, under "This chapter · John 4" and a link to the notebook
// page, "All 128 in the Notebook"; a chapter holding nothing says so in one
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
// Labels (M8) narrow the list the way colours do: when any label is on a
// record in the list, a row of choices above it narrows it to one label. They
// are made with the Notebook's Manage labels… (its place in Study) and put on
// a bookmark there or with its "Labels…" button.
//
// This is also what "What I've kept" was (E17, BVJ, 2026-11-02; the notebook
// page's list until Featherboa's Phase 10): a search over words, a
// reference and labels, a "Show" choice of kind, a count in words, and the
// list in Bible order under a heading for each chapter (and for notes on
// glossary entries, notes on articles, and anything else) once it spans more
// than one. Those headings are rows of the list, so a row is found by
// `.desk-item`, never by its position.
//
// Under the count, one quiet line (E176; BVJ, 2026-11-19): “My Notebook,” a link
// to the notebook page (in a new tab in Study, as its title menu's was until
// Phase 9c; the panel's is in its head instead), and, while the search or a label narrows
// the list, “Add these 12 to a collection…” before it, as My Notebook's list
// has (D13, step 5).
//
// On /desk the list follows the LIT pane (E22): the row followed to is the
// first record at or after the reading line (the last before it, with none
// after), scrolled to when out of view and marked `aria-current="location"`
// when it is in the chapter being read. With nothing kept in that chapter a
// line says so, and the list shows the nearest records instead of staying put.

import { icon } from "../../lib/icons.mjs";
import { shortQuote } from "../../lib/desk-notes.mjs";
import { COLORS, canEdit } from "../../lib/desk-records.mjs";
import { isFollowing } from "../../lib/desk-bookmarks.mjs";
import { labelMap, liveLabels, shownLabels, takesLabels } from "../../lib/desk-labels.mjs";
import {
  LIST_PAGE_SIZE,
  chapterKeysOf,
  describeCounts,
  filterRecords,
  followTarget,
  groupRecords,
  kindsPresent,
  listable,
  moreRowsText,
  pageRows,
  pagedEntries,
  withoutSheets,
} from "../../lib/desk-notebook.mjs";
import { ITEM_KINDS } from "../../lib/desk-collections.mjs";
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
import { openAddRecords } from "./collections/add-records.js";
import { addKindGlyph, glyph } from "./glyphs.js";
import { fillNoteWords } from "./note-words.js";
import { undoEntry } from "./history.js";
import { SETTINGS_EVENT, getSetting, setSetting } from "./note-settings.js";
import { notebookEmpty } from "../../lib/desk-first-use.mjs";
import { createFirstVisit } from "./first-use.js";
import { canRevealFootnote, revealFootnote, unpinRecord } from "./pins.js";
import { drawBookmarkLine, followBookmark, followsHere, stopFollowing } from "./bookmark-follow.js";
import { followLinkButton, moveItHereButton } from "./bookmark-stop.js";
import { showUndo } from "./undo-bar.js";
import { colorOf, highlightedWords, keepLines, nameOf, readChapterLines } from "./record-words.js";
import { scroller } from "./dom.js";

// A note's caret in the list: down to show the rest, turned up while open.
const ICON_CARET = icon("down", { size: 16 });

// The words of a highlight shown in the list: about this many.
const HIGHLIGHT_WORDS = 24;
// How long typing in "Search my notebook" waits for the next key before the list is redrawn.
const QUERY_DELAY_MS = 150;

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
 *   `showInText` are what the change notice's card needs (and `ctx`, “Add
 *   these 12 to a collection…”). `openNotebook` (Study) opens the Notebook's
 *   place in place on a plain press of a link to it, which otherwise goes
 *   there as a link. `inPanel` is the Notebook panel's list of
 *   the chapter in view (`follow` names it), headed "This chapter" with the
 *   whole notebook's count as a link; `emptyAction` is the one button under
 *   the line a chapter holding nothing shows ("Show me how"), where `when`
 *   allows it. `firstVisit` (Study's) is Study's empty state (first-use.js,
 *   `createFirstVisit`), drawn in place of the head and the empty line while
 *   the notebook holds nothing (AC-01 to AC-05).
 * @returns {{ el: HTMLElement, render: (opts?: { focusIndex?: number | null }) => Promise<void>,
 *   follow: (passage: object) => void, destroy: () => void }}
 */
export function createMineTab({ store, storeError, scope: pageScope = null, addAction = null, visible, afterRender = () => {}, onEdit = null, goHere = null, ctx = null, showInText = null, openNotebook = null, inPanel = false, emptyAction = null, firstVisit = null, readLines = readChapterLines }) {
  const n = ++seq;
  // Which colour the list is narrowed to (null: everything), and the label
  // (an id; null: everything). Each tab's own, so two My Notes panes on /desk
  // narrow apart (BA31); a tab lasts the visit.
  let colorFilter = null;
  let labelFilter = null;
  // The search words and the kind chosen in "Show" (a record kind; null for
  // everything), likewise this tab's own.
  let query = "";
  let kindFilter = null;
  // Whether anything narrows the list now, and the record whose Labels… button
  // opened the popover now showing (so a redraw can point the popover at the
  // button that replaces it).
  let narrowed = false;
  let labelsRow = null;
  let collectionsRow = null; // likewise for Collections…
  const el = document.createElement("div");
  el.className = "desk-mine";
  el.innerHTML = `
    ${inPanel ? `<div class="desk-mine__head">
      <h3 class="desk-mine__title" id="deskMineTitle${n}">This chapter<span aria-hidden="true"> · </span><span class="sr-only">, </span><span class="desk-mine__chapter"></span></h3>
      <a class="kit-inline desk-mine__all" href="/study/?notebook" hidden></a>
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
    <div class="desk-mine__filters" role="search" aria-label="Filter my notebook" hidden>
      <div class="desk-mine__field desk-mine__field--grow">
        <label for="deskMineQuery${n}">Search my notebook</label>
        <input type="search" id="deskMineQuery${n}" autocomplete="off" placeholder="Words, a reference, a label" />
      </div>
      <div class="desk-mine__field">
        <label for="deskMineKind${n}">Show</label>
        <select id="deskMineKind${n}"></select>
      </div>
    </div>
    <div class="desk-mine__colors" role="group" aria-label="Show highlights of one color" hidden></div>
    <div class="desk-mine__labels" role="group" aria-label="Show items with one label" hidden></div>
    <p class="desk-mine__whatsnew" hidden><a href="/study/?notebook#whats-new"></a></p>
    <p class="desk-mine__changed" hidden></p>
    <p class="sr-only" role="status" data-mine-status></p>
    <p class="desk-mine__count" hidden></p>
    <p class="desk-mine__links" data-mine-links hidden><button type="button" class="desk-item__stop" aria-haspopup="dialog" hidden></button><span aria-hidden="true" hidden> · </span><a href="/study/?notebook">Notebook</a></p>
    <p class="desk-mine__here" hidden></p>
    <ul class="desk-list"></ul>
    <p class="desk-panel__empty" hidden></p>
    ${emptyAction ? `<button type="button" class="kit-btn kit-btn--tinted desk-mine__how" hidden></button>` : ""}
    <section class="desk-mine__pins" aria-labelledby="deskMinePinsTitle${n}" hidden>
      <h3 class="desk-mine__pins-title" id="deskMinePinsTitle${n}">Pinned footnotes</h3>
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
  const colors = el.querySelector(".desk-mine__colors");
  const labelRow = el.querySelector(".desk-mine__labels");
  const changed = el.querySelector(".desk-mine__changed");
  const whatsNew = el.querySelector(".desk-mine__whatsnew");
  const filterBox = el.querySelector(".desk-mine__filters");
  const queryBox = el.querySelector(`#deskMineQuery${n}`);
  const kindSelect = el.querySelector(`#deskMineKind${n}`);
  const countLine = el.querySelector(".desk-mine__count");
  const hereLine = el.querySelector(".desk-mine__here");
  const linksLine = el.querySelector("[data-mine-links]");
  const addThese = linksLine.querySelector("button");
  const linksGap = linksLine.querySelector("span");
  const notebookLink = linksLine.querySelector("a");
  // The panel's link to the Notebook is in its head ("All 128 in the Notebook").
  if (inPanel) notebookLink.hidden = true;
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
  }
  // The records the list shows now that a collection can hold, for “Add these 12 to a collection…”.
  let addable = [];
  addThese.addEventListener("click", () => {
    const at = addThese.getBoundingClientRect();
    openAddRecords({ store, ctx, recordIds: addable, near: { left: at.left, top: at.bottom + 8 }, back: () => addThese });
  });
  // Narrowing the list says how much is left through a live region that is
  // always in the page (NB3-5; the Search pane's way, DK-2). Only a change the
  // reader made speaks (`refilter`), and a burst of typing speaks once; the
  // visible count line is not itself live, or opening the tab would read it.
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
  /** Redraw after the reader changed what narrows the list, and say what is left. */
  const refilter = () => {
    speak = true;
    revealed = LIST_PAGE_SIZE; // a new filter or query starts at the first page again
    render();
  };
  // The rows of the list; headings sit among them.
  const rowsOf = () => list.querySelectorAll(":scope > .desk-item");
  const rowOf = (id) => list.querySelector(`:scope > .desk-item[data-id="${CSS.escape(id)}"]`);
  // Typing fires `input`; the browser's own clear (Escape, or the field's x)
  // fires `search` and `change` and no `input` (LV3-1), which left the list
  // filtered by words the field no longer held. Each draws only when the
  // words actually changed, so `change` on blur costs nothing.
  // Typing waits a moment for the next key before the list is redrawn, as a long
  // notebook would be rebuilt on every character otherwise (NB8-4).
  let queryTimer = 0;
  const takeQuery = () => {
    window.clearTimeout(queryTimer);
    queryTimer = 0;
    if (query === queryBox.value) return;
    query = queryBox.value;
    refilter();
  };
  queryBox.addEventListener("input", () => {
    window.clearTimeout(queryTimer);
    queryTimer = window.setTimeout(takeQuery, QUERY_DELAY_MS);
  });
  for (const type of ["search", "change"]) queryBox.addEventListener(type, takeQuery);
  kindSelect.addEventListener("change", () => {
    kindFilter = kindSelect.value || null;
    // A colour only means something among highlights.
    if (kindFilter && kindFilter !== "highlight") colorFilter = null;
    refilter();
  });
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
    // The pane's "This chapter" is the leading LIT pane's: a new chapter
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
    const hit = followTarget(shown, p);
    if (hit) reveal(hit.record);
    const row = hit ? rowOf(hit.record.id) : null;
    const box = row ? scroller(el) : null;
    if (!box) return;
    const r = row.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (r.top >= b.top && r.bottom <= b.bottom) return;
    box.scrollTop = Math.max(0, box.scrollTop + (r.top - b.top) - 8);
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
    const hit = following?.bookKey ? followTarget(shown, following) : null;
    if (hit?.here) rowOf(hit.record.id)?.setAttribute("aria-current", "location");
    const label =
      following?.bookKey && following.chapter ? passageLabel({ bookKey: following.bookKey, chapter: following.chapter }) : "";
    const say = Boolean(label) && shown.length > 0 && !hit?.here;
    hereLine.hidden = !say;
    if (say) {
      const line = `${narrowed ? "Nothing shown" : "Nothing kept"} in ${label}.`;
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
      filterBox.hidden = true;
      countLine.hidden = true;
      linksLine.hidden = true;
      hereLine.hidden = true;
      pinBox.hidden = true;
      colors.hidden = true;
      labelRow.hidden = true;
      changed.hidden = true;
      if (allLink) allLink.hidden = true;
      if (howButton) howButton.hidden = true;
      empty.hidden = false;
      empty.textContent =
        "This browser isn’t letting the site keep a notebook. Private windows sometimes don’t. Open the site in a regular window to keep notes.";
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
    const kept = marks.filter((r) => r.kind !== "footnotePin");
    const allPins = marks.filter((r) => r.kind === "footnotePin");
    // The panel's head counts the whole notebook, as its link leads there.
    if (inPanel) drawHead(listable(withoutSheets(liveRecords(everyRecord))).length);
    if (headBox) headBox.hidden = welcoming;
    if (welcome) {
      welcome.el.hidden = !welcoming;
      if (welcoming) welcome.refresh();
    }

    // The colours this list holds. A choice of colour that has left it (the
    // last of its highlights deleted, or the list changed to another scope)
    // goes back to All rather than leaving an empty list under a choice.
    const present = COLORS.filter((c) => kept.some((r) => colorOf(r) === c));
    if (colorFilter && !present.includes(colorFilter)) colorFilter = null;
    drawColors(present);
    // The labels on something in this list; a choice that has left it goes
    // back to All, as the colour does.
    const labels = liveLabels(everyRecord);
    if (seq !== renderSeq) return;
    const shownAs = labelMap(everyRecord);
    const inUse = labels.filter((l) => everything.some((r) => takesLabels(r) && (r.labels ?? []).some((id) => shownAs.get(id)?.id === l.id)));
    if (labelFilter && !inUse.some((l) => l.id === labelFilter)) labelFilter = null;
    drawLabels(inUse);
    const kinds = kindsPresent(marks);
    if (kindFilter && !kinds.some((k) => k.value === kindFilter)) kindFilter = null;
    drawFilters(kinds, marks.length > 0);

    narrowed = Boolean(query.trim() || kindFilter || colorFilter || labelFilter);
    const labelsById = labelMap(everyRecord);
    const matched = filterRecords(marks, { query, kind: kindFilter, color: colorFilter, labelId: labelFilter }, labelsById);
    const records = matched.filter((r) => r.kind !== "footnotePin");
    const pins = matched.filter((r) => r.kind === "footnotePin");
    const notices = store && ctx ? noticesFor([...records, ...pins]) : new Map();
    drawChanged([...records, ...pins], notices);
    drawCount(marks, matched);
    drawLinks(matched);

    // In Bible order, under a heading for each chapter once there is more
    // than one place to tell apart.
    const groups = groupRecords(records);
    const sections = [];
    for (const book of groups.books) {
      for (const chapter of book.chapters) sections.push({ title: chapter.label, records: chapter.records });
    }
    if (groups.glossary.length) sections.push({ title: "Notes on glossary entries", records: groups.glossary });
    if (groups.articles.length) sections.push({ title: "Notes on articles", records: groups.articles });
    if (groups.other.length) sections.push({ title: "Other items", records: groups.other });
    // Only the first page of rows is drawn, then "Show N more" (LG8-2); the
    // counts, filters and `shown` still cover the whole list.
    shown = sections.flatMap((section) => section.records);
    lastKeys = chapterKeysOf([...records, ...pins]);
    paint = { sections, notices, labelsById, entries: [], rows: 0 };
    list.replaceChildren();
    drawMore(false);
    markHere();
    pinBox.hidden = pins.length === 0;
    pinList.replaceChildren(...pins.map((r) => pinRowFor(r, notices.get(r.id), labelsById)));
    empty.hidden = welcoming || records.length > 0 || pins.length > 0;
    empty.textContent =
      query.trim() || kindFilter
        ? "Nothing matches. Clear the search or a filter to see more."
        : labelFilter
          ? "Nothing here has that label."
          : colorFilter
            ? `No ${colorFilter} highlights here.`
            : scope === "chapter"
              ? typeof pageScope.empty === "function" ? pageScope.empty(following) : pageScope.empty
              : "Nothing kept yet. On a chapter, select a verse number and choose “Note,” “Highlight,” or “Bookmark.”";
    // "Show me how" (NX-13): only under the chapter's own empty line, never
    // under a search or a filter that matched nothing.
    if (howButton) {
      howButton.hidden =
        empty.hidden || narrowed || scope !== "chapter" || (emptyAction.when ? !emptyAction.when(following) : false);
    }
    if (speak) {
      speak = false;
      tell(countLine.hidden ? (empty.hidden ? "" : empty.textContent) : countLine.textContent);
    }
    // A save that redrew the list took the button the open Labels… popover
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
      const rows = pinList.querySelectorAll(".desk-item__delete");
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

  // The choices above the list: "All" and one toggle per colour present,
  // shown only when the list holds a highlight. Redrawn with the list, so the
  // button that was pressed gets focus back.
  function drawColors(present) {
    const focused = colors.contains(document.activeElement) ? document.activeElement.dataset.choice : null;
    colors.hidden = present.length === 0;
    colors.replaceChildren(
      ...(present.length ? ["all", ...present] : []).map((choice) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "desk-swatch";
        b.dataset.choice = choice;
        b.setAttribute("aria-pressed", String(choice === (colorFilter ?? "all")));
        if (choice === "all") {
          b.textContent = "All";
        } else {
          b.dataset.color = choice;
          b.setAttribute("aria-label", `Only ${choice} highlights`);
          b.innerHTML = `<span class="desk-swatch__sample" aria-hidden="true">ab</span>`;
        }
        // Pressing the colour that is already chosen lets go of it.
        b.addEventListener("click", () => {
          colorFilter = choice === "all" || choice === colorFilter ? null : choice;
          refilter();
        });
        return b;
      }),
    );
    if (focused) colors.querySelector(`[data-choice="${focused}"]`)?.focus({ preventScroll: true });
  }

  // The same for labels: "All labels" and one button per label on something
  // in the list, shown only when there is one. Redrawn with the list, so the
  // button that was pressed gets focus back.
  function drawLabels(inUse) {
    const focused = labelRow.contains(document.activeElement) ? document.activeElement.dataset.choice : null;
    labelRow.hidden = inUse.length === 0;
    labelRow.replaceChildren(
      ...(inUse.length ? [{ id: "all", name: "All labels" }, ...inUse] : []).map((l) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "desk-mine__label";
        b.dataset.choice = l.id;
        b.setAttribute("aria-pressed", String(l.id === (labelFilter ?? "all")));
        b.textContent = l.name;
        // Pressing the label that is already chosen lets go of it.
        b.addEventListener("click", () => {
          labelFilter = l.id === "all" || l.id === labelFilter ? null : l.id;
          refilter();
        });
        return b;
      }),
    );
    if (focused) labelRow.querySelector(`[data-choice="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
  }

  // The search and "Show" above the list, hidden while nothing is kept. The
  // search box is never rebuilt, so a redraw under a reader typing in it
  // leaves what they have typed and where the caret is.
  function drawFilters(kinds, any) {
    filterBox.hidden = !any;
    const values = ["", ...kinds.map((k) => k.value)];
    if (values.join("|") !== [...kindSelect.options].map((o) => o.value).join("|")) {
      kindSelect.replaceChildren(new Option("Everything", ""), ...kinds.map((k) => new Option(k.plural, k.value)));
    }
    kindSelect.value = kindFilter ?? "";
  }

  // "12 notes, 4 highlights." for the list, or what the narrowing leaves of it.
  function drawCount(all, matched) {
    countLine.hidden = all.length === 0;
    if (!all.length) return;
    countLine.textContent = narrowed
      ? `${describeCounts(matched) === "Nothing kept yet." ? "Nothing matches" : `Showing ${describeCounts(matched)}`} (of ${all.length} kept).`
      : `${describeCounts(all)}.`;
  }

  // The line under the count: “Notebook” always, and “Add these 12 to a collection…” while the
  // search or a label narrows the list, counting what the list shows that a collection can hold
  // (the rule the notebook page's list kept until Phase 10).
  function drawLinks(matched) {
    addable = ctx && (query.trim() || labelFilter) ? matched.filter((r) => ITEM_KINDS.includes(r.kind)).map((r) => r.id) : [];
    addThese.hidden = addable.length === 0;
    if (addable.length) addThese.textContent = `Add ${addable.length === 1 ? "this one" : `these ${addable.length}`} to a collection…`;
    linksGap.hidden = addThese.hidden || notebookLink.hidden;
    linksLine.hidden = inPanel && addThese.hidden;
  }

  /**
   * The panel's head: "This chapter · John 4," and "All 128 in the Notebook"
   * once the notebook holds anything (`total`, the last count when not given).
   */
  let lastTotal = 0;
  function drawHead(total = lastTotal) {
    if (!inPanel) return;
    lastTotal = total;
    chapterName.textContent = following?.label ?? pageScope?.label ?? "";
    allLink.hidden = !store || total === 0;
    allLink.textContent = total === 1 ? "1 in the Notebook" : `All ${total} in the Notebook`;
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

  // The labels on a record, and the button that opens them (the notebook
  // page's row has the same pair): a bookmark's only (E149).
  function labelsFor(li, r, on, labelsById) {
    const chips = shownLabels(r, labelsById);
    if (chips.length) {
      const ul = document.createElement("ul");
      ul.className = "desk-chips";
      ul.setAttribute("aria-label", "Labels");
      for (const l of chips) {
        const chip = document.createElement("li");
        chip.className = "desk-chip";
        chip.textContent = l.name;
        ul.append(chip);
      }
      li.append(ul);
    }
    if (!store || !ctx || !takesLabels(r) || !canEdit(r)) {
      collectionsFor(li, r, on);
      return;
    }
    const tag = document.createElement("button");
    tag.type = "button";
    tag.className = "desk-item__tag desk-item__labels";
    tag.textContent = "Labels…";
    tag.setAttribute("aria-label", `Labels for ${labelsSubject(r, on)}`);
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
    li.append(tag);
    collectionsFor(li, r, on);
  }

  // Collections…, after Labels… where a row has one (D13, decision 24).
  function collectionsFor(li, r, on) {
    const tag = collectionsTag({ store, ctx, record: r, reference: on, track: (id) => (collectionsRow = id) });
    if (tag) li.append(tag);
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
    // A bookmark that moves as the reader reads starts doing so from this link
    // (a modified click opens elsewhere and doesn't); one that stays put stops
    // whatever was moving, since the reader has gone to it instead.
    if (href && r.kind === "bookmark") {
      head.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        // On a page that doesn't follow the reader, a link handled in place
        // moves nothing, so it must not start a follow it can't carry out. On
        // /desk (E28) the link was handled in place: `goTo`, added first, has
        // already moved the leading LIT pane to the bookmark, so the follow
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
      if (onEdit) {
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "desk-item__edit";
        edit.textContent = "Edit";
        edit.setAttribute("aria-label", `Edit note${on ? ` on ${on}` : ""}`);
        edit.addEventListener("click", (e) => {
          e.stopPropagation();
          onEdit(r, edit);
        });
        li.append(edit);
      }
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
      const words = r.label ?? r.name ?? r.quote?.exact;
      if (typeof words === "string" && words) {
        const p = document.createElement("p");
        p.className = "desk-item__words";
        p.textContent = words;
        // A bookmark's name sits right under its reference, above the line that
        // says whether it moves (BVJ, 2026-11-04).
        if (r.kind === "bookmark") {
          p.className = "desk-item__bookmark-name";
          li.insertBefore(p, kind);
        } else {
          li.append(p);
        }
      }
    }
    // A bookmark's name, and whether it moves as the reader reads (E9).
    if (r.kind === "bookmark" && onEdit && canEdit(r)) {
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "desk-item__edit";
      edit.textContent = "Edit";
      edit.setAttribute("aria-label", `Edit bookmark${on ? ` on ${on}` : ""}`);
      edit.addEventListener("click", (e) => {
        e.stopPropagation();
        onEdit(r, edit);
      });
      li.append(edit);
    }
    labelsFor(li, r, on, labelsById);
    if (notice) li.append(flagButton(r, notice, (trigger) => openCard(trigger, r, li)));
    const del = document.createElement("button");
    del.type = "button";
    del.className = "desk-item__delete";
    del.textContent = takeOff(r.kind)[0];
    del.setAttribute("aria-label", `${takeOff(r.kind)[0]} ${nameOf(r).toLowerCase()}${on ? ` on ${on}` : ""}`);
    del.addEventListener("click", () => remove(r, li));
    li.append(del);
    return li;
  }

  /**
   * A pinned footnote's row: where it is, the footnote as pinned, a flag if
   * it was rewritten, and Unpin. The footnote is the reader's pin, not their
   * words, but it is still put on the page as text, never as HTML.
   */
  function pinRowFor(r, notice = null, labelsById = new Map()) {
    const li = document.createElement("li");
    li.className = "desk-item desk-item--pin";
    li.dataset.id = r.id;
    const ref = recordReference(r);
    const href = recordHref(r);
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
    const kind = document.createElement("span");
    kind.className = "desk-item__kind";
    kind.textContent = kindName(r.kind);
    addKindGlyph(kind, r.kind);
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
    li.append(head, kind, row);
    labelsFor(li, r, ref, labelsById);
    if (notice) li.append(flagButton(r, notice, (trigger) => openPinCard(trigger, r, li)));
    const unpin = document.createElement("button");
    unpin.type = "button";
    unpin.className = "desk-item__delete";
    unpin.textContent = "Unpin";
    unpin.setAttribute("aria-label", `Unpin footnote${ref ? ` on ${ref}` : ""}`);
    unpin.addEventListener("click", () => unpinRow(r, li));
    li.append(unpin);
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
        pinList.querySelector(`[data-id="${CSS.escape(r.id)}"] .desk-item__delete`)?.focus({ preventScroll: true });
      },
    });
  }

  async function unpinRow(r, li) {
    const index = Array.from(pinList.children).indexOf(li);
    const done = await unpinRecord(store, r, {
      afterUndo: async () => {
        await render();
        pinList.querySelector(`[data-id="${CSS.escape(r.id)}"] .desk-item__delete`)?.focus();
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

  // Take the tab down, for a My Notes pane on /desk that closes (BA31).
  function destroy() {
    document.removeEventListener(SETTINGS_EVENT, markCut);
    window.clearTimeout(queryTimer);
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

  return { el, render, follow, destroy, touchesChapters };
}
