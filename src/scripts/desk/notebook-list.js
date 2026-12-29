// src/scripts/desk/notebook-list.js
//
// The Notebook place's list (Featherboa's Phase 10; SITE-FEATHERBOA.md, "The
// Notebook" and "Study and its places"; NB-01 to NB-31, ST-70, ST-74, ST-76),
// drawn in the place's own pane (place-pane.js). What it shows and every word
// it says are desk-notebook-place.mjs's; this only draws and listens.
//
// - **The pane's row**: "128 kept, sorted by Book" (or "12 of 128 kept…"
//   while a filter narrows it), then, while rows are chosen, "3 chosen" and
//   the five commands, Edit, Label…, Add to collection…, Add to sheet…
//   (E336), and Delete…, each unavailable with its reason where it can't act;
//   More at the end, with Choose all and Print…. While one row is chosen, "·
//   Ctrl or Shift adds more" follows the count (Q437). Too narrow for them
//   all, those words go first, then the count, then Add to sheet…, Add to
//   collection…, and Label… move into More (ST-76, `foldRow`).
// - **The filter row**: a field that filters by words, Kind ▾, Color ▾ (with
//   highlights) and Label ▾, each a menu of choices with their counts, and
//   the order, "Sort by: Book ▾" or "Sort by: Newest ▾" (BDR's E238, Q414,
//   E323). Label ▾ ends in "Manage labels…" (manage-labels.js), its one line
//   while there is no label yet. The menus are list-menus.js's, which a
//   chapter's Notes shares.
// - **"Changed since you marked it: 3 · Show"**, while publishes have touched
//   the reader's verses since each was marked (NB-16): Show narrows the list
//   to them and counts as looking, which takes the sidebar's dot away. Each
//   such row says "Text changed Nov 1," a link to that release note (NB-17).
// - **The rows**, a listbox of options under each chapter's name, in Bible
//   order, or newest first with no names over them (`headed`). A row's mark
//   stands at its left (BVJ, 2026-12-28); its first line is the reference, the
//   labels and collections it has, and at the right its kind and the day it
//   was kept; under that its words: the reader's, a highlight's, or, quieter,
//   the LIT's (a saved passage's verses, two lines, read as the row nears the
//   view, `readNear`; a saved footnote; what a note is about). Rows page by
//   200 (LG8-2).
//
// **Choosing** (NB-08, desk-choose.mjs): a click chooses a row alone and
// takes the LIT tab beside to its verse (ST-74; desk-page.js's `showPassage`
// opens the second pane where one shows), and a click on a chosen row lets go
// of it. While anything is chosen every row has a tick box, which adds it or
// takes it away, and once several are chosen a click anywhere on a row does
// (BVJ, 2026-12-28; E335, `clickAdds`). Ctrl or ⌘ adds or takes away, and
// Shift reaches from the row last chosen. From the keyboard the arrows,
// Home, and End move, Space adds or takes away, Shift with an arrow or Space
// reaches, Enter chooses alone, Ctrl+A chooses every row, and Escape lets go.
// A link in a row (a reference in a note's words, "Text changed") is out of
// the Tab order, as an option holds no control; More's "Open release
// note" is the keyboard's way to it.
//
// A delete asks in place (ask-in-place.js), is one undoable change for every
// row chosen, and offers the undo bar. Printing prints the list as filtered,
// every row of it, through a copy only paper sees (`printLook`).

import { icon, iconNode } from "../../lib/icons.mjs";
import { NOTHING, addsMoreWords, chooseAll, chooseRow, chosenWords, clickAdds, focusAfter, isDeleteKey, keepChosen } from "../../lib/desk-choose.mjs";
import { labelMap, liveLabels } from "../../lib/desk-labels.mjs";
import { BIBLE_ORDER, LIST_PAGE_SIZE, moreRowsText, pageRows, pagedEntries, sortOf } from "../../lib/desk-notebook.mjs";
import {
  COMMANDS,
  NO_FILTERS,
  changedMarks,
  changedNotice,
  changedWords,
  chooseFilter,
  chosenSubject,
  colorChoices,
  commandsFor,
  dayWords,
  deleteWords,
  emptyWords,
  foldRow,
  headed,
  keptDay,
  keptLine,
  kindChoices,
  kindWords,
  labelChoices,
  narrow,
  notebookAnchor,
  notebookRecords,
  notebookSections,
  quotedWords,
} from "../../lib/desk-notebook-place.mjs";
import { MOVE_KIND, NO_CHAPTER_KINDS, planDelete, planWrite, recordReference } from "../../lib/desk-store-core.mjs";
import { SEEN_KEY, hasVerseMarks, seenMark, seenValue } from "../../lib/desk-whats-new-view.mjs";
import { whatsNewForYou } from "../../lib/desk-whats-new.mjs";
import { setTip } from "../tip.js";
import { openAskInPlace, placeAsk } from "./ask-in-place.js";
import { openBackup } from "./backup-window.js";
import { drawBookmarkLine, drawBookmarkMark } from "./bookmark-follow.js";
import { openRecordForm } from "./record-form.js";
import { shownName } from "../../lib/desk-bookmark-names.mjs";
import { openButtonMenu } from "./button-menu.js";
import { openAddRecords } from "./collections/add-records.js";
import { make } from "./dom.js";
import { glyph, newTabMark } from "./glyphs.js";
import { undoEntry } from "./history.js";
import { openLabelsPopover } from "./labels-ui.js";
import { drawFilterButton, drawSortButton, listMenuButton, openListMenu, sortChoices } from "./list-menus.js";
import { openManageLabels } from "./manage-labels.js";
import { fillNoteWords } from "./note-words.js";
import { printLook } from "./print-look.js";
import { colorOf, highlightedWords, keepLines, readChapterLines } from "./record-words.js";
import { loadReleaseNotes } from "./release-feed.js";
import { rowChips } from "./row-chips.js";
import { openAddRecordsToSheet } from "./sheets/offer-to-sheet.js";
import { showUndo, undoModifier } from "./undo-bar.js";
import { readPassage } from "./verse-words.js";

const NO_NOTEBOOK =
  "This browser isn’t letting the site keep a Notebook. Private windows sometimes don’t. Open the site in a regular window to keep notes.";
const DELETE_FAILED = "That couldn’t be saved in this browser, so nothing was deleted. Try again.";

// How long typing in the field waits for the next key before the list is redrawn (GF8b-8).
const QUERY_DELAY_MS = 150;

// How far outside the pane a saved passage's row is when its verses are read, so they are there when it comes into view.
const NEAR = "600px 0px";

// How long a print waits for the saved passages' verses before it goes on without the rest.
const PRINT_WAIT_MS = 4000;

// How long a row asked for from beside stays ringed, and its fade: the Notebook tab's (tab-mine.js).
const RING_MS = 1400;
const RING_OUT_MS = 120;

// The commands that open a window, which More can hold where the row has no room for them.
const OPENS_WINDOW = new Set(["label", "collect", "sheet"]);

let seq = 0; // keeps two lists' ids apart

/**
 * @param {{ env: object, announce?: (message: string) => void, readLines?: Function, readVerses?: Function }} options
 *   `env` is desk-page.js's (store, storeError, ctx, showPassage); `readLines`
 *   reads a chapter's lines for a highlight's words, and `readVerses` a saved
 *   passage's words (a test hands its own).
 * @returns {{ el: HTMLElement, focus: () => void, setPassage: (p: object | null) => void,
 *   open: (hash: string) => void, refresh: () => Promise<void>, showLabel: (labelId: string) => void,
 *   showRecord: (id: string) => Promise<boolean>, destroy: () => void }}
 */
export function createNotebookList({ env, announce = () => {}, readLines = readChapterLines, readVerses = readPassage }) {
  const n = ++seq;
  const { store, ctx } = env;
  const root = make("div", "desk-nb");
  const head = make("div", "desk-nb__head");
  const count = make("p", "desk-nb__count");
  count.id = `deskNbCount${n}`;
  count.tabIndex = -1;
  head.append(count);
  root.append(head);

  if (!store) {
    count.textContent = NO_NOTEBOOK;
    if (env.storeError) console.error("Study: the notebook didn't open", env.storeError);
    return { el: root, focus: () => count.focus(), setPassage() {}, open() {}, refresh: async () => {}, destroy() {} };
  }

  // The count is said as it changes ("3 chosen"); the row's words are its name.
  count.setAttribute("aria-live", "polite");
  const adds = make("span", "desk-nb__adds", addsMoreWords(undoModifier()));
  adds.setAttribute("aria-hidden", "true");
  adds.hidden = true;

  /* ── The pane's row: the commands for what is chosen, then More ── */
  const commandsBox = make("div", "desk-nb__commands");
  commandsBox.hidden = true;
  const reasons = make("div", "sr-only");
  const commandButtons = new Map();
  for (const c of COMMANDS) {
    const b = make("button", `kit-btn ${c.key === "delete" ? "kit-btn--danger" : "kit-btn--plain"} desk-nb__command`, c.label);
    b.type = "button";
    b.dataset.command = c.key;
    if (OPENS_WINDOW.has(c.key)) b.setAttribute("aria-haspopup", "dialog");
    const why = make("span", null, "");
    why.id = `deskNbWhy${n}-${c.key}`;
    reasons.append(why);
    b.addEventListener("click", () => run(c.key, b));
    commandButtons.set(c.key, b);
    commandsBox.append(b);
  }
  const more = make("button", "kit-btn kit-btn--plain desk-nb__more");
  more.type = "button";
  more.innerHTML = icon("more", { size: 18 });
  more.setAttribute("aria-label", "More");
  more.setAttribute("aria-haspopup", "menu");
  more.setAttribute("aria-expanded", "false");
  setTip(more, "More");
  head.append(adds, commandsBox, more, reasons);

  /* ── Delete… asks here, just above the first row chosen (E275) ── */
  const askSlot = make("div", "desk-nb__ask");
  askSlot.hidden = true;
  // Its own place, for when no chosen row is drawn: over the filter row.
  const askHome = (slot) => filtersBox.before(slot);

  /* ── The filter row ── */
  const filtersBox = make("div", "desk-nb__filters");
  filtersBox.setAttribute("role", "search");
  filtersBox.setAttribute("aria-label", "Filter the Notebook");
  const field = make("input", "kit-field desk-nb__field");
  field.type = "search";
  field.id = `deskNbQuery${n}`;
  field.placeholder = "Filter by words";
  field.autocomplete = "off";
  field.setAttribute("aria-label", "Filter by words");
  const menuButton = (key, name) => listMenuButton(key, name, (b) => openFilterMenu(key, b));
  const kindButton = menuButton("kind", "Kind");
  const colorButton = menuButton("color", "Color");
  const labelButton = menuButton("labelId", "Label");
  // The order (Q414): Bible order under each chapter's name, or newest first.
  const sortButton = listMenuButton("sort", "Sort by", (b) => openSortMenu(b));
  filtersBox.append(field, kindButton, colorButton, labelButton, sortButton);
  const manageLabels = () => openManageLabels({ store, ctx, trigger: labelButton, announce });

  /* ── "Changed since you marked it" ── */
  const notice = make("p", "desk-nb__notice");
  notice.hidden = true;
  const noticeDot = make("span", "desk-nb__dot");
  noticeDot.append(make("span", "sr-only", "New: "));
  const noticeText = make("span", "desk-nb__notice-text");
  const noticeButton = make("button", "kit-btn kit-btn--inline desk-nb__show");
  noticeButton.type = "button";
  notice.append(noticeDot, noticeText, " ", noticeButton);

  /* ── The rows ── */
  const list = make("div", "desk-nb__list");
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-multiselectable", "true");
  const empty = make("p", "desk-nb__empty");
  empty.hidden = true;
  const moreRows = make("button", "kit-btn kit-btn--plain desk-nb__more-rows");
  moreRows.type = "button";
  moreRows.hidden = true;

  root.append(askSlot, filtersBox, notice, list, empty, moreRows);

  /* ── State ── */
  let records = []; // the notebook as last read
  let all = []; // what the Notebook lists
  let byId = new Map();
  let labelsById = new Map();
  let shown = []; // what the filters leave
  let order = []; // their ids, as drawn
  let changed = new Map();
  let entries = null; // the release notes, once read
  let fresh = false; // something changed since the reader last looked
  let filters = { ...NO_FILTERS };
  let sort = BIBLE_ORDER; // the rows' order, for the visit (Q414)
  let choice = NOTHING;
  let focusId = null; // the row the keyboard is on
  let revealed = LIST_PAGE_SIZE;
  let folded = []; // commands More holds for want of room
  let passage = null; // the passage the LIT tab beside shows
  let menu = null; // the open menu's handle
  let asking = false;
  let readSeq = 0;
  let gone = false;
  let headingSeq = 0;
  let near = null; // watches for the saved passages' rows whose verses aren't read yet
  const versesRead = new Map(); // a saved passage's verses → their words, so a redraw shows them at once
  const year = () => new Date().getFullYear();

  const chosenRecords = () => choice.chosen.map((id) => byId.get(id)).filter(Boolean);
  const rowOf = (id) => (id ? list.querySelector(`[data-id="${CSS.escape(id)}"]`) : null);
  const rows = () => [...list.querySelectorAll('[role="option"]')];

  /* ── Reading ── */
  async function refresh() {
    const mine = ++readSeq;
    let read;
    try {
      read = await store.all();
    } catch (err) {
      // What is drawn stays; the next change heard reads again.
      console.error("Study: the notebook didn't read", err);
      return;
    }
    if (gone || mine !== readSeq) return;
    records = read;
    all = notebookRecords(records);
    byId = new Map(all.map((r) => [r.id, r]));
    labelsById = labelMap(records);
    if (entries) changed = changedMarks(entries, all);
    draw();
    await readChanges(mine);
  }

  /** The release notes, read once a mark sits on a verse, and what they changed under the rows. */
  async function readChanges(mine) {
    if (!hasVerseMarks(records)) {
      if (changed.size) {
        changed = new Map();
        draw();
      }
      return;
    }
    const got = entries ?? (await loadReleaseNotes());
    if (gone || mine !== readSeq || !got) return;
    entries = got;
    let seen = null;
    try {
      const value = await store.getMeta?.(SEEN_KEY);
      seen = seenMark(value) ? value : null;
    } catch (_) {
      seen = null;
    }
    if (gone || mine !== readSeq) return;
    changed = changedMarks(entries, all);
    fresh = changed.size > 0 && (seen === null || whatsNewForYou(entries, all, { since: seen }).length > 0);
    draw();
    if (wanted.changed) {
      wanted.changed = false;
      if (changed.size) showChanged(true);
    }
  }

  /** Looking at the changed rows is looking: the sidebar's dot goes (whats-new.js's `panelLine`). */
  async function markSeen() {
    fresh = false;
    const value = entries ? seenValue(entries) : null;
    if (!value) return;
    try {
      await store.setMeta?.(SEEN_KEY, value);
    } catch (err) {
      console.error("Study: “last looked” wasn't kept", err);
    }
  }

  /* ── Drawing ── */
  function draw() {
    // A filter whose choice has left the notebook lets go of it.
    if (filters.changed && !changed.size) filters = { ...filters, changed: false };
    if (filters.labelId && !labelsById.has(filters.labelId)) filters = { ...filters, labelId: null };
    shown = narrow(all, filters, labelsById, changed);
    const sections = notebookSections(shown, sort);
    list.setAttribute("aria-label", `Kept, ${sortOf(sort).line}`);
    order = sections.flatMap((s) => s.records.map((r) => r.id));
    choice = keepChosen(choice, order);
    drawFilters();
    drawNotice();
    drawRows(sections);
    drawChoice();
  }

  function drawFilters() {
    filtersBox.hidden = all.length === 0;
    drawFilterButton(kindButton, kindChoices(all, filters, labelsById, changed), filters.kind);
    const hasHighlights = all.some((r) => r.kind === "highlight");
    colorButton.hidden = !hasHighlights;
    if (hasHighlights) drawFilterButton(colorButton, colorChoices(all, filters, labelsById, changed), filters.color);
    drawFilterButton(labelButton, labelMenu(), filters.labelId);
    drawSortButton(sortButton, sort);
  }

  /** Label ▾'s choices; none before there is a label, when its menu is Manage labels… alone. */
  function labelMenu() {
    return liveLabels(records).length ? labelChoices(records, all, filters, labelsById, changed) : [];
  }

  function drawNotice() {
    const info = changedNotice(changed.size, { on: filters.changed, fresh });
    notice.hidden = !info;
    if (!info) return;
    noticeDot.hidden = !info.fresh;
    noticeText.textContent = info.text;
    noticeButton.textContent = info.button;
    noticeButton.setAttribute("aria-label", info.label);
  }

  function drawRows(sections) {
    // A question being asked keeps its place over its row, and its focus (E275).
    const askFocus = asking && askSlot.contains(document.activeElement) ? document.activeElement : null;
    const hadFocus = !askFocus && list.contains(document.activeElement);
    const { shown: drawn, left, next } = pageRows(order.length, revealed);
    const out = [];
    let group = null;
    for (const entry of pagedEntries(sections, drawn, { headings: headed(sort) })) {
      if (entry.type === "heading") {
        const section = make("div", "desk-nb__section");
        section.setAttribute("role", "presentation");
        // The chapter the LIT tab beside shows wears a dot ("you are here").
        const here = make("span", "desk-nb__dot");
        here.setAttribute("aria-hidden", "true");
        const title = make("div", "desk-nb__heading");
        title.append(here, make("span", "desk-nb__title", entry.title));
        title.id = `deskNbH${n}-${++headingSeq}`;
        title.dataset.title = entry.title;
        title.setAttribute("role", "presentation");
        if (passage && entry.title === passage.title) title.dataset.here = "";
        group = make("div", "desk-nb__group");
        group.setAttribute("role", "group");
        group.setAttribute("aria-labelledby", title.id);
        section.append(title, group);
        out.push(section);
      } else if (group) {
        group.append(rowFor(entry.record));
      } else {
        // Newest first: the rows stand in the list itself, with no name over them.
        out.push(rowFor(entry.record));
      }
    }
    list.classList.toggle("desk-nb__list--run", !headed(sort));
    list.replaceChildren(...out);
    readNear();
    if (asking) placeAsk(askSlot, list, askHome);
    askFocus?.focus({ preventScroll: true });
    list.hidden = order.length === 0;
    empty.hidden = order.length > 0;
    empty.textContent = emptyWords(all.length);
    moreRows.hidden = left <= 0;
    if (left > 0) {
      moreRows.textContent = moreRowsText(next);
      moreRows.setAttribute("aria-label", `${moreRowsText(next)} of the ${left} not yet listed`);
    }
    if (hadFocus) (rowOf(focusId) ?? rows()[0])?.focus({ preventScroll: true });
  }

  /**
   * One row: its mark, then its first line, its words, what a note is about,
   * and a change under it. `paper` draws the chips as plain words.
   */
  function rowFor(r, { paper = false } = {}) {
    const row = make("div", "kit-row desk-nb__row");
    row.setAttribute("role", "option");
    row.id = `deskNbRow${n}-${r.id}`;
    row.dataset.id = r.id;
    row.dataset.kind = r.kind;
    row.tabIndex = -1;
    row.setAttribute("aria-selected", "false");
    const main = make("div", "desk-nb__main");
    main.append(topFor(r, paper), ...[wordsFor(r), aboutFor(r), changeFor(r)].filter(Boolean));
    row.append(...(paper ? [] : [tickFor()]), markFor(r), main);
    return row;
  }

  /**
   * A row's tick box, shown while anything is chosen (E335). It is a picture
   * of the row's `aria-selected`: inert, so the press is the row's and an
   * option holds no control of its own. The span is the box's whole column,
   * so a press near the box is one on it.
   */
  function tickFor() {
    const tick = make("span", "desk-nb__tick");
    tick.setAttribute("aria-hidden", "true");
    const box = make("input", "kit-check");
    box.type = "checkbox";
    box.tabIndex = -1;
    box.inert = true;
    tick.append(box);
    return tick;
  }

  /** A row's mark, at its left: a note's own, a highlight's pen, a bookmark's ribbon, or the pin of what is saved. Its kind is said in words beside it. */
  function markFor(r) {
    const mark = make("span", "desk-nb__mark");
    mark.setAttribute("aria-hidden", "true");
    if (r.kind === "note") mark.innerHTML = glyph(r.marker);
    else if (r.kind === "bookmark") drawBookmarkMark(mark, r);
    else if (r.kind === "highlight") mark.append(iconNode("highlight", { size: 16 }));
    else if (r.kind === "savedPassage" || r.kind === "footnotePin") {
      mark.classList.add("desk-nb__mark--saved");
      mark.append(iconNode("pin", { size: 16 }));
    }
    return mark;
  }

  /** A row's first line: its reference, what it has (its labels and the collections it is in, E254), and at the right its kind and the day it was kept. */
  function topFor(r, paper) {
    const top = make("div", "desk-nb__top");
    const ref = recordReference(r);
    const meta = make("span", "desk-nb__meta");
    if (ref) {
      const kind = make("span", "desk-nb__kind");
      if (r.kind === "bookmark") drawBookmarkLine(kind, r, "Bookmark", { mark: false });
      else kind.textContent = kindWords(r);
      meta.append(kind);
    }
    const day = keptDay(r);
    if (day) meta.append(ref ? " · " : "", make("span", "desk-nb__date", dayWords(day, year())));
    // The spaces between are heard, not seen: they part the words of the row's name.
    top.append(make("span", "desk-nb__ref", ref || kindWords(r)), " ");
    const chips = chipsFor(r, paper);
    if (chips) top.append(chips, " ");
    top.append(meta);
    return top;
  }

  /** A row's chips: out of the Tab order, since a row is an option of the list; → goes to them from the row. */
  function chipsFor(r, paper) {
    return rowChips(r, {
      labelsById,
      store,
      ctx,
      records,
      pressable: !paper,
      tabbable: false,
      showOnly: {
        chosen: () => filters.labelId,
        choose: (id) => {
          filters = chooseFilter(filters, "labelId", id);
          revealed = LIST_PAGE_SIZE;
          draw();
        },
      },
      redraw: () => refresh(),
      root: () => list,
      fallback: () => labelButton,
    });
  }

  function wordsFor(r) {
    if (r.kind === "note") {
      const p = make("p", "desk-nb__words desk-nb__words--note");
      const text = make("span", "desk-nb__text");
      fillNoteWords(text, r.body, "(the marker only)");
      for (const a of text.querySelectorAll("a")) a.tabIndex = -1;
      p.append(text);
      return p;
    }
    if (r.kind === "highlight" && r.quote?.exact) {
      const p = make("p", "desk-nb__words desk-nb__words--highlight");
      p.append(highlightedWords(colorOf(r), r.quote.exact));
      keepLines(p, r, r.quote.exact, readLines);
      return p;
    }
    if (r.kind === "savedPassage") {
      const p = make("p", "desk-nb__words desk-nb__words--verses", versesRead.get(versesKey(r)) ?? "");
      p.hidden = !p.textContent;
      return p;
    }
    if (r.kind === "footnotePin") return make("p", "desk-nb__words desk-nb__words--pin", r.footnote ?? "");
    // A bookmark's words are its name, as the lists show it (E324).
    if (r.kind === "bookmark") return make("p", "desk-nb__words", shownName(r, records));
    const text = r.body ?? r.title ?? r.quote?.exact;
    return typeof text === "string" && text ? make("p", "desk-nb__words", text) : null;
  }

  /** The words a note is about, quoted under it; null for a note on whole verses, an entry, or an article. */
  function aboutFor(r) {
    const words = r.kind === "note" ? quotedWords(r.quote?.exact) : "";
    return words ? make("p", "desk-nb__about", words) : null;
  }

  /** "Text changed Nov 1," a link to that release note, under the row's words (NB-17); null where nothing has. */
  function changeFor(r) {
    const mark = changed.get(r.id);
    if (!mark) return null;
    const line = make("div", "desk-nb__line");
    const a = make("a", "desk-nb__changed", changedWords(mark, year()));
    a.href = mark.href;
    a.target = "_blank";
    a.rel = "noopener";
    a.tabIndex = -1;
    a.append(newTabMark(), make("span", "sr-only", " (opens in a new tab)"));
    line.append(a);
    return line;
  }

  /* ── The saved passages' verses ── */
  const versesKey = (r) => `${r.bookKey} ${r.chapter}:${r.verse}-${r.endVerse ?? r.verse}`;

  /** Read the verses of the saved passage `r`, and put them in its rows as drawn by then. */
  async function readFor(r) {
    const key = versesKey(r);
    const words = versesRead.get(key) || (await readVerses(r));
    if (!words) return; // a draft, or offline: the first line stands alone
    versesRead.set(key, words);
    const p = rowOf(r.id)?.querySelector(".desk-nb__words--verses");
    if (!p?.hidden) return;
    p.textContent = words;
    p.hidden = false;
  }

  /** Each saved passage's row whose verses aren't read yet reads them as it nears the pane, or at once where nothing can watch for that. */
  function readNear() {
    near?.disconnect();
    near = null;
    const waiting = [...list.querySelectorAll(".desk-nb__words--verses[hidden]")].map((p) => p.closest('[role="option"]'));
    const read = (row) => {
      const r = byId.get(row.dataset.id);
      if (r) readFor(r);
    };
    if (!waiting.length) return;
    if (typeof IntersectionObserver !== "function") {
      waiting.forEach(read);
      return;
    }
    near = new IntersectionObserver(
      (seen, watcher) => {
        for (const e of seen) {
          if (!e.isIntersecting) continue;
          watcher.unobserve(e.target);
          read(e.target);
        }
      },
      // The pane scrolls, not the page, so the margin is the pane's.
      { root: root.closest(".desk-pane__body"), rootMargin: NEAR },
    );
    for (const row of waiting) near.observe(row);
  }

  /** What is chosen, said and shown: the rows' state, the row's count and commands, the Tab stop. */
  function drawChoice() {
    const on = new Set(choice.chosen);
    for (const row of rows()) {
      const is = on.has(row.dataset.id);
      row.setAttribute("aria-selected", String(is));
      row.querySelector(".kit-check").checked = is;
    }
    const chosen = chosenRecords();
    if (list.hasAttribute("data-choosing") !== chosen.length > 0) holdRow(() => list.toggleAttribute("data-choosing", chosen.length > 0));
    count.textContent = chosen.length ? chosenWords(chosen.length) : keptLine(shown.length, all.length, sort);
    commandsBox.hidden = chosen.length === 0;
    for (const c of commandsFor(chosen)) {
      const b = commandButtons.get(c.key);
      const why = reasons.querySelector(`#${CSS.escape(`deskNbWhy${n}-${c.key}`)}`);
      why.textContent = c.reason ?? "";
      if (c.ok || !chosen.length) {
        b.removeAttribute("aria-disabled");
        b.removeAttribute("aria-describedby");
        setTip(b, "");
      } else {
        b.setAttribute("aria-disabled", "true");
        b.setAttribute("aria-describedby", why.id);
        setTip(b, c.reason ?? "");
      }
    }
    fit();
    // One row takes Tab: the one the keyboard was on, else the first chosen, else the first.
    const all_ = rows();
    const stop = rowOf(focusId) ?? rowOf(choice.chosen[0]) ?? all_[0] ?? null;
    for (const row of all_) row.tabIndex = row === stop ? 0 : -1;
  }

  /** Runs `change`, which may wrap rows' first lines anew, and keeps the row last pressed where it was, under the pointer. */
  function holdRow(change) {
    const row = rowOf(focusId);
    const before = row?.getBoundingClientRect().top;
    change();
    const moved = row ? row.getBoundingClientRect().top - before : 0;
    const scroller = root.closest(".desk-pane__body");
    if (moved && scroller) scroller.scrollTop += moved;
  }

  /** ST-76: "Ctrl or Shift adds more," the count, then Add to sheet…, Add to collection…, and Label…, give way when the row is too narrow for them all. */
  function fit() {
    count.classList.remove("sr-only");
    for (const b of commandButtons.values()) b.hidden = false;
    folded = [];
    adds.hidden = choice.chosen.length !== 1;
    if (commandsBox.hidden) return;
    if (!head.clientWidth) return; // not laid out (a hidden pane, a test): nothing to measure
    const style = getComputedStyle(head);
    const room = head.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0);
    const cut = (node) => node.scrollWidth > node.clientWidth;
    if (!adds.hidden && (cut(adds) || cut(count))) adds.hidden = true;
    // The count gives way to the commands before anything folds, so its own words' width is what it needs, not the box it was left ("3…").
    const widths = { gap: parseFloat(style.columnGap) || 0, more: more.offsetWidth, count: Math.max(count.offsetWidth, count.scrollWidth) };
    for (const [key, b] of commandButtons) widths[key] = b.offsetWidth;
    const { count: countShows, inMore } = foldRow(room, widths);
    count.classList.toggle("sr-only", !countShows);
    for (const key of inMore) commandButtons.get(key).hidden = true;
    folded = inMore;
  }

  /* ── Choosing ── */
  function press(id, { add = false, reach = false } = {}) {
    if (!id || !order.includes(id)) return;
    choice = chooseRow(choice, id, { order, add, reach });
    focusId = id;
    drawChoice();
    if (!add && !reach) goTo(id);
  }

  /** A row chosen alone takes the LIT tab beside to its verse (ST-74). */
  function goTo(id) {
    const r = byId.get(id);
    if (r?.bookKey && r.chapter) env.showPassage?.({ bookKey: r.bookKey, chapter: r.chapter, verse: r.verse ?? null });
  }

  function focusRow(id) {
    const row = rowOf(id);
    if (!row) return;
    focusId = id;
    for (const r of rows()) r.tabIndex = r === row ? 0 : -1;
    row.focus();
  }

  // A press on a row chooses it, or lets go of a chosen one, and one on its
  // tick box adds it or takes it away (E335); a link in it is the link's, and
  // a chip its own.
  list.addEventListener("click", (e) => {
    const row = e.target instanceof Element ? e.target.closest('[role="option"]') : null;
    if (!row || e.target.closest("a, .kit-chip")) return;
    const onTick = Boolean(e.target.closest(".desk-nb__tick"));
    const add = e.ctrlKey || e.metaKey || onTick || (!e.shiftKey && clickAdds(choice, row.dataset.id));
    press(row.dataset.id, { add, reach: e.shiftKey });
    row.focus({ preventScroll: true });
  });
  // Shift-click reaches rather than selecting the words between.
  list.addEventListener("mousedown", (e) => {
    if (e.shiftKey && e.target instanceof Element && e.target.closest('[role="option"]')) e.preventDefault();
  });
  list.addEventListener("focusin", (e) => {
    const row = e.target instanceof Element ? e.target.closest('[role="option"]') : null;
    if (row) focusId = row.dataset.id;
  });
  list.addEventListener("keydown", (e) => {
    const row = e.target instanceof Element ? e.target.closest('[role="option"]') : null;
    if (!row) return;
    const chip = e.target.closest(".kit-chip");
    // A chip's own keys press it.
    if (chip && (e.key === "Enter" || e.key === " ")) return;
    if (toChip(e, row, chip)) return;
    const drawn = rows();
    const i = drawn.indexOf(row);
    const add = e.ctrlKey || e.metaKey;
    const step = (to) => {
      const target = drawn[Math.max(0, Math.min(drawn.length - 1, to))];
      if (!target) return;
      e.preventDefault();
      if (e.shiftKey) press(target.dataset.id, { reach: true, add });
      focusRow(target.dataset.id);
    };
    if (e.key === "ArrowDown") step(i + 1);
    else if (e.key === "ArrowUp") step(i - 1);
    else if (e.key === "Home") step(0);
    else if (e.key === "End") step(drawn.length - 1);
    else if (e.key === " ") {
      e.preventDefault();
      press(row.dataset.id, e.shiftKey ? { reach: true, add } : { add: true });
    } else if (e.key === "Enter") {
      e.preventDefault();
      press(row.dataset.id);
    } else if ((e.key === "a" || e.key === "A") && add) {
      e.preventDefault();
      choice = chooseAll(choice, order);
      drawChoice();
    } else if (e.key === "Escape" && choice.chosen.length) {
      e.preventDefault();
      e.stopPropagation();
      choice = NOTHING;
      drawChoice();
    } else if (isDeleteKey(e)) {
      // The Delete key is Delete…, asked the same way (E275); a row with
      // focus and nothing chosen is chosen first.
      e.preventDefault();
      if (!choice.chosen.length) press(row.dataset.id, { add: true }); // chosen, the LIT tab left where it is
      run("delete", row);
    }
  });

  /** → takes a row's keys into its chips and along them, ← back along them to the row; Escape goes back at once. */
  function toChip(e, row, chip) {
    if (e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return false;
    const chips = [...row.querySelectorAll("button.kit-chip")];
    const at = chips.indexOf(chip);
    const back = chip && (e.key === "Escape" || (e.key === "ArrowLeft" && at === 0));
    if (!back && !(chips.length && e.key === "ArrowRight") && !(chip && e.key === "ArrowLeft")) return false;
    e.preventDefault();
    if (e.key === "Escape") e.stopPropagation();
    if (back) focusRow(row.dataset.id);
    else chips[Math.min(at + (e.key === "ArrowRight" ? 1 : -1), chips.length - 1)].focus();
    return true;
  }

  /* ── The commands ── */
  function run(key, trigger) {
    const chosen = chosenRecords();
    const c = commandsFor(chosen).find((x) => x.key === key);
    if (!c?.ok) {
      if (c?.reason) announce(c.reason);
      return;
    }
    const ref = chosen.length === 1 ? recordReference(chosen[0]) : "";
    if (key === "edit") {
      const record = chosen[0];
      openRecordForm({ trigger, store, ctx, ref, record, restoreFocus: trigger });
    } else if (key === "label") {
      openLabelsPopover({ trigger, store, ctx, recordIds: chosen.map((r) => r.id), name: chosenSubject(chosen, ref) });
    } else if (key === "collect" || key === "sheet") {
      const at = trigger.getBoundingClientRect();
      const where = { near: { left: at.left, top: at.bottom + 8 }, back: () => trigger };
      if (key === "collect") openAddRecords({ store, ctx, recordIds: chosen.map((r) => r.id), ...where });
      else openAddRecordsToSheet({ store, ctx, records: chosen, ...where });
    } else if (key === "delete") {
      askDelete(chosen, trigger);
    }
  }

  function closeAsk() {
    asking = false;
    askSlot.replaceChildren();
    askSlot.hidden = true;
  }

  function askDelete(chosen, trigger) {
    if (asking) return;
    const ids = chosen.map((r) => r.id);
    const words = deleteWords(chosen, chosen.length === 1 ? recordReference(chosen[0]) : "");
    // Where focus goes once they're gone: the next row not chosen, else the nearest before.
    const after = focusAfter(order, ids);
    const back = trigger.closest?.('[role="option"]')?.dataset.id ?? null;
    asking = true;
    askSlot.hidden = false;
    placeAsk(askSlot, list, askHome);
    openAskInPlace({
      slot: askSlot,
      question: words.question,
      confirm: words.confirm,
      failed: DELETE_FAILED,
      onCancel: () => {
        closeAsk();
        // Back to what asked: the command, or the row the key was pressed on.
        if (trigger.isConnected) trigger.focus();
        else if (back && rowOf(back)) focusRow(back);
      },
      onConfirm: () => writeDelete(ids, words.done),
      onDone: () => {
        closeAsk();
        if (after && rowOf(after)) focusRow(after);
        else count.focus();
      },
    });
  }

  /** Every chosen row in one change, so one Ctrl+Z, or the bar's Undo, brings them all back. */
  async function writeDelete(ids, done) {
    let removed = 0;
    try {
      await store.change(async ({ all: everything }) => {
        const now = await everything();
        const put = [];
        const remove = [];
        for (const id of ids) {
          const r = now.find((x) => x.id === id);
          if (!r || r.kind === "trash") continue;
          const plan = planDelete(r, ctx());
          put.push(...plan.put);
          remove.push(...plan.remove);
        }
        removed = remove.length;
        return removed ? planWrite({ put, remove }) : null;
      });
    } catch (err) {
      console.error("Study: the items weren't deleted", err);
      return false;
    }
    // Read before anything else can write: the bar's Undo takes back exactly this change (history.js).
    const entry = removed ? store.lastEntry() : null;
    choice = NOTHING;
    await refresh();
    if (entry) showUndo(done, () => undoEntry(entry));
    return true;
  }

  /* ── More ── */
  /** Close the open menu; true when it was `button`'s, whose press only closes it. */
  function closeMenu(button) {
    if (!menu) return false;
    const same = menu.button === button;
    menu.close(same);
    return same;
  }

  more.addEventListener("click", () => {
    if (closeMenu(more)) return;
    const chosen = chosenRecords();
    const cmds = commandsFor(chosen);
    const items = folded.map((key) => {
      const c = cmds.find((x) => x.key === key);
      return { label: c.label, type: key, disabled: !c.ok, why: c.reason };
    });
    const mark = chosen.length === 1 ? changed.get(chosen[0].id) : null;
    if (mark) items.push({ label: "Open release note", type: "release" });
    if (chosen.length < order.length) items.push({ label: "Choose all", type: "all" });
    if (chosen.length) items.push({ label: "Clear choice", type: "clear" });
    items.push({ label: "Print…", type: "print" });
    const handle = openButtonMenu({
      button: more,
      id: `deskNbMore${n}`,
      label: "More",
      items,
      onPick: (type) => {
        if (OPENS_WINDOW.has(type)) run(type, more);
        else if (type === "release" && mark) window.open(mark.href, "_blank", "noopener");
        else if (type === "all" || type === "clear") {
          choice = type === "all" ? chooseAll(choice, order) : NOTHING;
          drawChoice();
          more.focus();
        } else if (type === "print") printList();
      },
      onClose: (close) => {
        if (menu?.close === close) menu = null;
      },
    });
    menu = { ...handle, button: more };
  });

  /* ── The filters ── */
  function openFilterMenu(key, button) {
    if (closeMenu(button)) return;
    const choices =
      key === "kind"
        ? kindChoices(all, filters, labelsById, changed)
        : key === "color"
          ? colorChoices(all, filters, labelsById, changed)
          : labelMenu();
    const handle = openListMenu({
      button,
      id: `deskNbFilter${n}-${key}`,
      choices,
      value: filters[key] ?? null,
      command: key === "labelId" ? { label: "Manage labels…", popup: "dialog", run: manageLabels } : null,
      onPick: (value) => {
        filters = chooseFilter(filters, key, value);
        revealed = LIST_PAGE_SIZE;
        draw();
        button.focus();
      },
      onClose: (close) => {
        if (menu?.close === close) menu = null;
      },
    });
    menu = { ...handle, button };
  }

  /** The order's menu (Q414): what is chosen stays chosen, in the new order. */
  function openSortMenu(button) {
    if (closeMenu(button)) return;
    const handle = openListMenu({
      button,
      id: `deskNbSort${n}`,
      choices: sortChoices(),
      value: sort,
      onPick: (value) => {
        if (value && value !== sort) {
          sort = value;
          revealed = LIST_PAGE_SIZE;
          draw();
        }
        button.focus();
      },
      onClose: (close) => {
        if (menu?.close === close) menu = null;
      },
    });
    menu = { ...handle, button };
  }

  // The browser's own clear (Escape, the field's ×) sends `search` and
  // `change` and no `input` (LV3-1), so all three are heard; typing waits a
  // moment for the next key.
  let queryTimer = 0;
  const takeQuery = () => {
    window.clearTimeout(queryTimer);
    queryTimer = 0;
    if (filters.query === field.value) return;
    filters = { ...filters, query: field.value };
    revealed = LIST_PAGE_SIZE;
    draw();
  };
  field.addEventListener("input", () => {
    window.clearTimeout(queryTimer);
    queryTimer = window.setTimeout(takeQuery, QUERY_DELAY_MS);
  });
  for (const type of ["search", "change"]) field.addEventListener(type, takeQuery);

  function showChanged(on) {
    filters = { ...filters, changed: on };
    revealed = LIST_PAGE_SIZE;
    if (on) markSeen();
    draw();
  }
  noticeButton.addEventListener("click", () => {
    showChanged(!filters.changed);
    noticeButton.focus();
  });

  moreRows.addEventListener("click", () => {
    const before = pageRows(order.length, revealed).shown;
    revealed = before + LIST_PAGE_SIZE;
    draw();
    // The first row just shown takes focus, so a keyboard reader carries on from there.
    focusRow(order[before]);
  });

  /* ── Printing: the list as filtered, every row, on paper alone ── */
  function printList() {
    printLook(
      "notebook",
      {
        what: "printing the Notebook",
        build: async () => {
          // Every row prints, those not yet scrolled to among them.
          const saved = shown.filter((r) => r.kind === "savedPassage");
          await Promise.race([Promise.all(saved.map(readFor)), new Promise((go) => window.setTimeout(go, PRINT_WAIT_MS))]);
          const paper = make("div", "desk-nb-print");
          paper.setAttribute("aria-hidden", "true");
          paper.append(make("h1", "desk-nb-print__title", "Notebook"), make("p", "desk-nb-print__count", keptLine(shown.length, all.length, sort)));
          for (const s of notebookSections(shown, sort)) {
            const section = make("section", "desk-nb-print__section");
            // Newest first prints as it shows: one run of rows, no name over them.
            if (headed(sort)) section.append(make("h2", "desk-nb-print__heading", s.title));
            section.append(...s.records.map((r) => rowFor(r, { paper: true })));
            paper.append(section);
          }
          document.body.append(paper);
          return { undo: () => paper.remove() };
        },
        ready: async () => {
          await document.fonts?.ready;
        },
      },
    );
  }

  /* ── Old addresses: /notebook's anchors (NB-30) ── */
  const wanted = { changed: false };
  function open(hash) {
    const { open: what, query } = notebookAnchor(hash);
    if (query) {
      field.value = query;
      filters = { ...filters, query };
      revealed = LIST_PAGE_SIZE;
      draw();
    }
    if (what === "backup") openBackup({ store, ctx });
    else if (what === "labels") manageLabels();
    else if (what === "changed") {
      // The changes are known once the release notes are read.
      if (changed.size) showChanged(true);
      else wanted.changed = true;
    }
  }

  /**
   * The list narrowed to one label, for "Show only Advent" in a This verse
   * beside it, which has no label filter (E255). What else narrowed the list
   * gives way, and focus goes to Label ▾, which says the label and lets it go.
   */
  function showLabel(labelId) {
    menu?.close(false);
    window.clearTimeout(queryTimer);
    queryTimer = 0;
    field.value = "";
    filters = { ...NO_FILTERS, labelId };
    revealed = LIST_PAGE_SIZE;
    draw();
    labelButton.focus();
  }

  /**
   * A record's row brought into view and ringed for a moment, focus on it:
   * a press on its row in the collection beside (E309; BVJ, 2026-12-08, from
   * Fable's review), as a bookmark's mark shows its row in the Notebook tab
   * (`showRecord`, tab-mine.js). What narrows the list and hides it gives way,
   * the words typed included, and a long list draws its pages down to it.
   * Nothing is chosen, so the LIT tab beside stays where it is. False where
   * the Notebook doesn't list it.
   */
  async function showRecord(id) {
    if (!byId.has(id)) await refresh();
    if (gone || !byId.has(id)) return false;
    menu?.close(false);
    if (!shown.some((r) => r.id === id)) {
      window.clearTimeout(queryTimer);
      queryTimer = 0;
      field.value = "";
      filters = { ...NO_FILTERS };
      revealed = LIST_PAGE_SIZE;
      draw();
    }
    const at = order.indexOf(id);
    if (at < 0) return false;
    if (at >= pageRows(order.length, revealed).shown) {
      revealed = Math.ceil((at + 1) / LIST_PAGE_SIZE) * LIST_PAGE_SIZE;
      draw();
    }
    const row = rowOf(id);
    if (!row) return false;
    row.scrollIntoView?.({ block: "center" });
    ring(row);
    focusId = id;
    for (const r of rows()) r.tabIndex = r === row ? 0 : -1;
    row.focus({ preventScroll: true });
    return true;
  }

  // The row showRecord rings: a border for a moment, then gone at the
  // Settled leaving speed, as the Notebook tab's (tab-mine.js). A change of
  // color, not of place, so reduced motion keeps the border and loses only
  // the fade.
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

  /* ── Keeping up ── */
  // A sheet's autosave, a collection, and a moving bookmark redraw nothing here
  // (DK-5, BA107): the list draws none of them, as the old page's did.
  const unsubscribe = store.subscribe(() => refresh(), { except: [...NO_CHAPTER_KINDS, MOVE_KIND] });
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => fit()) : null;
  observer?.observe(head);
  refresh();

  return {
    el: root,
    refresh,
    open,
    showLabel,
    showRecord,
    focus() {
      (rowOf(focusId) ?? rows().find((r) => r.tabIndex === 0) ?? (filtersBox.hidden ? count : field)).focus();
    },
    /** The passage the LIT tab beside shows: its chapter's name is marked. */
    setPassage(p) {
      const title = p?.bookKey && p.chapter ? chapterTitle(p) : null;
      passage = title ? { title } : null;
      for (const h of list.querySelectorAll(".desk-nb__heading")) {
        if (passage && h.dataset.title === passage.title) h.dataset.here = "";
        else delete h.dataset.here;
      }
    },
    destroy() {
      gone = true;
      unsubscribe?.();
      observer?.disconnect();
      near?.disconnect();
      for (const t of ringTimers) clearTimeout(t);
      window.clearTimeout(queryTimer);
      menu?.close(false);
      root.remove();
    },
  };
}

/** "John 3", as the list's headings name a chapter (desk-notebook.mjs's `groupRecords`). */
function chapterTitle(p) {
  return recordReference({ bookKey: p.bookKey, chapter: p.chapter });
}
