// src/scripts/desk/desk-page.js
//
// Study's Scripture, at /study/ (STUDY-DESK.md, D9; Featherboa's Phases 9b
// and 9c, SITE-FEATHERBOA.md, "The Study Desk," "The sidebar," "Panes of
// tabs" and "Opening, moving, and following"). Loaded by desk-gate.js on a
// computer with the preview switched on, when the page carries
// [data-desk-page]. It isn't a reading surface, so there is no Notebook panel
// here: under the site's header, the page is Study's title row, then the
// sidebar beside one to three panes, each one row of tabs with one open, and
// this module opens the notebook for them.
//
// The rules are src/lib/desk-study.mjs's (pure, tested), over the state kept
// in localStorage['lit-desk-layout'] (named in /privacy): read with
// `readState`, which also opens a layout the old tree of split panes saved
// (`migrateLayout`), and written with `writeState` on every change. This
// draws Scripture's place:
// - **The title row** (title-row.js): "Fold sidebar," the line ("Study /
//   Scripture"), "Panes 1 2 3" (pane-count.js), and Full screen. A count the
//   window can't hold is unavailable, with its reason; a saved count wider
//   than the window draws the largest that fits and keeps the saved one
//   (`drawnPanes`). The room the panes share is beside the sidebar.
// - **The sidebar** (sidebar.js): Study's places, Scripture marked with the
//   followed passage, and its foot (New…, Help, the stage, the foot line).
//   Folded or open is kept in the state (`setFolded`).
// - **Print…** is in a LIT tab's More (SD-11): the Print menu
//   (print-menu.js), its picker at that tab's chapter, hanging under More.
// - **Each pane is one row of tabs** (study-tabs.js). More opens something in
//   the pane, moves the tab, and on a tab that follows holds the "Follow
//   reading" switch; × closes; tabs that don't fit fold away. Dragging a tab
//   onto another pane moves it there (pane-move.js), and the pane it lands in
//   becomes the working one.
// - **The lines between the panes** drag, step, and reset (pane-lines.js over
//   `wireLine`, E189), and each count keeps its own widths.
// - **Opening a thing** (a passage from Search or Notes, a Greek word, `/`)
//   brings its tab forward wherever it is, else adds one to the working pane,
//   the one underlined in green. Nothing is replaced, so nothing needs undoing.
//   What a list asks for shows beside it, not over it ("The passage beside
//   it"): a Search tab's row takes the LIT tab to the pane beside when they
//   share one, and with one pane opens the second (`goToBeside`); a Greek
//   result chooses its word in a Greek tab sharing the list's pane without
//   bringing it forward (Q201); "In the footnotes ↓" and a run of drafts'
//   "Read its Greek" show the Footnotes or Greek tab beside the LIT tab that
//   asked (`showBeside`).
// - **Notes, This verse, Footnotes, and Greek follow the LIT tab the reader
//   last moved in**, unless "Follow reading" is off, which pins the tab to
//   its passage (`pin.at`). They lead back too: a picker, This verse's
//   Previous and Next, a footnote's verse, the Greek's scrolling.
// - **A bookmark that moves as the reader reads follows that LIT tab** (E28,
//   E153; desk-lead.js): the opening place and the tour report nothing.
// - **A jump gives a LIT tab a way back** (E168): a move from elsewhere is
//   committed with `commitJump`, which `follow` passes on.
// - **A tab's body is drawn once it is first shown**, and kept while the tab
//   is open, behind the others in its pane. One that skips drawing while
//   hidden catches up when it comes forward (`shown`), and a tab is moved
//   with the reading only while it shows.
// Sheets and collections are places of their own now (ST-65): an old
// `?sheet=` or `?collection=` link forwards to its page, and `?sheet-tour` to
// /sheets, until Phase 9d draws them inside Study.

import { recordReference } from "../../lib/desk-store-core.mjs";
import {
  FOLLOWERS,
  STATE_KEY,
  arrive,
  bringForward,
  closeTab,
  columnWidths,
  countFits,
  dragLine,
  drawnPanes,
  findTab,
  followedPassage,
  goTo,
  goToBeside,
  isFollowing,
  largestFit,
  leadLit,
  lineBounds,
  lineIsDefault,
  moveTab,
  offerGroups,
  openThing,
  paneNames,
  parseAddress,
  passageOf,
  readState,
  resetLine,
  searchFromHeader,
  selectTab,
  setCount,
  setFolded,
  setFollowing,
  setLitAt,
  setPinnedAt,
  setPlacePassage,
  setTabMark,
  setTabQuery,
  setWorking,
  showBeside,
  tabHides,
  tabsOf,
  writeState,
} from "../../lib/desk-study.mjs";
import { formatPassage, parsePassage, passageLabel, sameChapter, startingPassage, stepChapter } from "../../lib/desk-passage.mjs";
import { numberWord } from "../../lib/desk-wording.mjs";
import { createPrintMenu } from "./print-menu.js";
import { loadLastRead } from "../last-read.js";
import { currentPanel } from "../lit-panel.js";
import { initActions } from "./actions.js";
import { createHighlights } from "./highlights.js";
import { createVerseLabels } from "./verse-labels.js";
import { addDeskStyle, deskCtx as ctx } from "./boot.js";
import { createDeskTour } from "./desk-tour.js";
import { mountPane } from "./desk-panes.js";
import { createHistory } from "./history.js";
import { SETTINGS_EVENT, initNoteSettings } from "./note-settings.js";
import { undoOldReading } from "./lit-marks.js";
import { openBookmarkForm } from "./bookmark-form.js";
import { openNoteEditor } from "./note-editor.js";
import { initPins } from "./pins.js";
import { openStore } from "./store.js";
import { initUndo } from "./undo-bar.js";
import { el } from "./dom.js";
import { buttonMenuPlace } from "./button-menu.js";
import { createTitleRow } from "./title-row.js";
import { createSidebar } from "./sidebar.js";
import { createLeadReporter } from "./desk-lead.js";
import { startTabMove } from "./pane-move.js";
import { createTabPane } from "./study-tabs.js";
import { createPaneCount } from "./pane-count.js";
import { createPaneLine } from "./pane-lines.js";

/** The place this page draws (Study's other places are Phase 9d's). */
const SCRIPTURE = Object.freeze({ kind: "scripture" });

/** The least height the panes are cut to (fitHeight). */
const MIN_HEIGHT = 160;

/** Each kind's name, as its tab and the pane's list say it (SD-18). A LIT tab is named by its chapter ("Luke 3"). */
const NAMES = { lit: "The LIT", greek: "Greek", footnotes: "Footnotes", verse: "This verse", mine: "Notes", search: "Search" };

/** The list's groups' headings (ST-65): Scripture, Yours, and Search on a line of its own. */
const HEADINGS = { scripture: "Scripture", yours: "Yours" };

const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);

function readKey() {
  try { return localStorage.getItem(STATE_KEY); } catch (_) { return null; }
}

// While the Study Desk tour runs, the panes change on the screen and none of
// it is written (E24, desk-tour.js): the reader's own come back at the end,
// and a reload mid-tour finds the state as it was (BA33).
let frozen = false;

function writeKey(text) {
  if (frozen) return;
  try { localStorage.setItem(STATE_KEY, text); } catch (_) {}
}

/** Inside the tour's card, which the menus' own "click elsewhere" closing must not count as elsewhere. */
const inTour = (node) => node instanceof Element && Boolean(node.closest(".desk-tour"));

/**
 * Where an old link into /desk goes now (ST-65): a sheet's to its page, a
 * collection's to its page, and the Sheets tour to /sheets, which starts it.
 * Null for an address this page answers itself. Exported for its test.
 */
export function forwardTo(search) {
  const q = new URLSearchParams(search);
  if (q.has("sheet")) {
    const id = q.get("sheet");
    return id ? `/sheets/?id=${encodeURIComponent(id)}` : "/sheets/";
  }
  if (q.has("collection")) {
    const id = q.get("collection");
    return id ? `/collections/?id=${encodeURIComponent(id)}` : "/collections/";
  }
  if (q.has("sheet-tour")) return "/sheets/?sheet-tour";
  return null;
}

async function start() {
  const root = document.querySelector("[data-desk-page]");
  if (!root) return;
  const forward = forwardTo(location.search);
  if (forward) {
    location.replace(forward);
    return;
  }
  addDeskStyle();
  initNoteSettings();
  // A Reading left on from before each pane kept its own marks (E108).
  undoOldReading();
  initUndo();

  let store = null;
  let storeError = null;
  try {
    store = await openStore({ ctx });
  } catch (err) {
    storeError = err;
    console.error("Study Desk: the notebook didn’t open", err);
  }
  if (store) createHistory({ store, ctx });
  // The LIT tab's verse menu and selection panel get Study's actions (3f, 3g):
  // Highlight, Note, Bookmark, Add to sheet…, and Add to collection….
  if (store) initActions({ store, ctx });
  // Pin on the LIT tab's footnotes, This verse, and the Footnotes tab (3g).
  initPins({ store, ctx, desk: true });
  // The reader's highlights on the LIT tabs, and the verse numbers' names for them (3g).
  if (store) {
    createHighlights({ store });
    createVerseLabels({ store });
  }
  const onEdit = store
    ? (record, trigger) =>
        record.kind === "bookmark"
          ? openBookmarkForm({ trigger, store, ctx, record, restoreFocus: trigger })
          : openNoteEditor({ trigger, store, ctx, ref: recordReference(record), record, restoreFocus: trigger })
    : null;
  // The draft chapters of each book, written at build (desk.astro), so the
  // LIT tab shows a run of them as one stub without fetching each.
  let drafts = {};
  try { drafts = JSON.parse(document.getElementById("desk-drafts")?.textContent || "{}") ?? {}; } catch (_) {}

  // Where the reader last read (Continue reading), or Matthew 1: where a new
  // reader's LIT starts, and where a tab with no passage of its own opens.
  let lastRead = null;
  try { lastRead = loadLastRead(); } catch (_) {}
  const reading = formatPassage(startingPassage(lastRead));
  const stored = readKey();
  let state = readState(stored, { passage: reading });
  // A link carrying a passage (`?place=romans-8`, E8) takes the LIT tab the
  // others follow there, or opens one; it never changes the panes. A Greek
  // word beside it (`&greek=16.7`) is opened once the tabs are drawn (below);
  // `&layout=reading`, which stood for Read View, is ignored (RP-43).
  const address = parseAddress("/study", location.search);
  state = arrive(state, { place: SCRIPTURE, at: address.at, greek: null });
  // Taken off the address, so a reload doesn't pull the tabs back to it.
  const params = new URLSearchParams(location.search);
  const wantsTour = params.has("desk-tour");
  const strip = ["place", "layout", "greek", "intro", "desk-tour"].filter((k) => params.has(k));
  if (strip.length) {
    try {
      const url = new URL(location.href);
      for (const k of strip) url.searchParams.delete(k);
      history.replaceState(history.state, "", url);
    } catch (_) {}
  }

  document.documentElement.dataset.deskWorkspace = "";
  root.replaceChildren();
  root.classList.add("desk-ws");

  // ---- what the LIT tab being read tells the page (desk-lead.js) ----

  // A bookmark that moves as the reader reads (E28) and Continue reading
  // follow the LIT tab the others follow; told after each commit.
  const leading = createLeadReporter({ store, ctx, drafts, getPlace: () => state.scripture, frozen: () => frozen });

  // ---- the Print menu ----

  // The shared Print menu (print-menu.js; E16), from "Print…" in a LIT tab's
  // More (SD-11: Print… goes on what it prints): a chapter to print, which
  // starts at that tab's and can be changed to any other, then the three
  // prints. Each choice opens that chapter in a new tab, which prints itself
  // (print-link.js; BVJ, 2026-10-29). A draft has no text to print. It hangs
  // under More, fixed to the window as the tab menus are, and Escape gives
  // focus back to More. It is a popup that closes when focus leaves it
  // (BA63), not a modal dialog, so there is no trap to wrap Tab (RC-7).
  const printMenu = el("div", "desk-printfloat");
  printMenu.id = "deskPrintMenu";
  printMenu.setAttribute("role", "dialog");
  printMenu.setAttribute("aria-label", "Print");
  printMenu.tabIndex = -1;
  printMenu.hidden = true;
  let printFrom = null; // { id, button }: the LIT tab whose More opened it, and its More

  /** The chapter to start from: the LIT tab's whose More opened it, else the followed one's, else the shared passage. */
  function printChapter() {
    const p = printFrom ? passageFor(printFrom.id) : parsePassage(followedPassage(state.scripture) ?? reading);
    return p?.bookKey && p.chapter ? p : null;
  }

  const printContents = createPrintMenu({
    id: "desk",
    start: printChapter,
    drafts,
    notebook: Boolean(store),
    onChoose: () => closePrintMenu({ focus: false }),
  });
  printMenu.append(printContents.el);

  /** Opened from a LIT tab's More (`button`), under it. */
  function openPrintMenu(id, button) {
    closePrintMenu({ focus: false });
    printFrom = { id, button };
    if (!printMenu.isConnected) document.body.append(printMenu);
    printContents.open();
    printMenu.hidden = false;
    printMenu.style.maxHeight = "";
    const at = button.getBoundingClientRect();
    const view = { width: document.documentElement.clientWidth || window.innerWidth, height: window.innerHeight };
    const place = buttonMenuPlace({ left: at.right - printMenu.offsetWidth, top: at.top, bottom: at.bottom }, printMenu.offsetWidth, printMenu.offsetHeight, view);
    Object.assign(printMenu.style, { left: `${place.left}px`, top: `${place.top}px` });
    if (place.maxHeight !== undefined) printMenu.style.maxHeight = `${place.maxHeight}px`;
    printMenu.classList.toggle("desk-printfloat--above", place.top < at.top);
    button.setAttribute("aria-expanded", "true");
    document.addEventListener("pointerdown", printOutside, true);
    document.addEventListener("scroll", printScrolled, true);
    window.addEventListener("resize", printResized);
    (printContents.focusTarget() ?? printMenu).focus?.();
  }

  function closePrintMenu({ focus = true } = {}) {
    if (printMenu.hidden) return;
    printMenu.hidden = true;
    document.removeEventListener("pointerdown", printOutside, true);
    document.removeEventListener("scroll", printScrolled, true);
    window.removeEventListener("resize", printResized);
    const button = printFrom?.button ?? null;
    printFrom = null;
    button?.setAttribute("aria-expanded", "false");
    if (focus && button?.isConnected) button.focus();
  }

  // A press elsewhere, or the page or a pane scrolling (which would leave it
  // hanging away from More), closes it, as the tab menus close.
  const printOutside = (e) => {
    if (inTour(e.target) || printMenu.contains(e.target)) return;
    closePrintMenu({ focus: false });
  };
  const printScrolled = (e) => {
    if (!(e.target instanceof Node && printMenu.contains(e.target))) closePrintMenu({ focus: false });
  };
  const printResized = () => closePrintMenu({ focus: false });
  printMenu.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closePrintMenu(); }
  });
  printMenu.addEventListener("focusout", (e) => {
    const to = e.relatedTarget;
    if (to instanceof Node && !printMenu.contains(to) && !inTour(to)) closePrintMenu({ focus: false });
  });

  let tour = null; // the Study Desk tour, made once the panes exist (below)

  // ---- the panes ----

  const panesBox = el("div", "desk-ws__panes");
  const drop = el("div", "desk-ws__drop");
  drop.hidden = true;
  // Beside the pointer while a dragged tab is over nothing it could land on
  // (its own pane, a line), so a missed drop isn't silent (E25, 9).
  const miss = el("div", "desk-ws__miss");
  miss.hidden = true;
  const status = el("p", "sr-only");
  status.setAttribute("role", "status");
  const announce = (text) => { status.textContent = ""; requestAnimationFrame(() => { status.textContent = text; }); };

  const count = createPaneCount({ onChoose: (n) => chooseCount(n), announce });

  // ---- Study's frame (Phase 9c) ----

  // The title row (title-row.js): "Fold sidebar," the line, the pane count,
  // and Full screen. Folding is kept in the state, so it is remembered.
  const titleRow = createTitleRow({
    count,
    folded: Boolean(state.folded),
    announce,
    // Its pressed state says folded or open; nothing else needs saying.
    onFold: (on) => commit(setFolded(state, on)),
  });
  // The sidebar (sidebar.js): Study's places and its foot. A plain press on
  // Scripture, the place this page draws, takes focus to the working pane.
  // "Start here" reads the tour when it is pressed, since that is made later.
  const sidebar = createSidebar({
    store,
    folded: Boolean(state.folded),
    startTour: () => tour?.start(),
    onScripture: () => uis[drawn.working]?.focusTab(),
  });
  // The sidebar and the panes in one box that pins (desk-frame.css).
  const body = el("div", "desk-ws__body");
  body.append(sidebar.el, panesBox);
  root.append(titleRow.el, body, status);
  sidebar.placed();

  const recs = new Map(); // tab id → { id, kind, box, inst, at, back, jump }: each tab's body
  const uis = []; // the drawn panes' rows of tabs (study-tabs.js), left to right
  const lines = []; // the lines between them (pane-lines.js)
  const views = []; // what each row was last handed, as text, so an unchanged row isn't redrawn
  let drawn = { panes: [], working: 0 }; // `drawnPanes`, as last drawn
  let drawnWidth = 0;
  // The LIT tabs the commit under way moves by a jump (E168), which `follow`
  // tells each so its bar offers the way back. None while a tour runs.
  const jumping = new Set();

  /** The width the panes share: the room beside the sidebar. */
  const available = () => panesBox.clientWidth || document.documentElement.clientWidth || window.innerWidth;

  /** How many of a place's panes are drawn: its count, or the most the room holds (SD-16). */
  const shownFor = (p) => Math.max(1, Math.min(p.count, largestFit("scripture", available()), p.panes.length));
  const shownCount = () => shownFor(state.scripture);

  /** What `goToBeside` and `showBeside` need to know of the window: the panes drawn, and how many it holds. */
  const besideRoom = (p = state.scripture) => ({ shown: shownFor(p), fits: largestFit("scripture", available()) });

  /** Whether two tabs are drawn in one pane (a saved count wider than the window draws some together). */
  function drawnTogether(p, a, b) {
    const { panes } = drawnPanes(p, shownFor(p));
    const at = (id) => panes.findIndex((dp) => dp.tabs.some((t) => t.id === id));
    return at(a) >= 0 && at(a) === at(b);
  }

  /** A pane's name, for its region and its row: "Left pane", or "Pane" alone. */
  const paneLabel = (j, n) => (n === 1 ? "Pane" : `${cap(paneNames(n)[j])} pane`);

  /** The passage a tab shows: a LIT tab's own, a following tab's the shared one, a pinned tab's its own. */
  function passageFor(id) {
    const p = state.scripture;
    const tab = findTab(p, id)?.tab;
    const at = tab ? (tab.kind === "lit" ? tab.at ?? followedPassage(p) : passageOf(p, tab)) : null;
    return parsePassage(at ?? followedPassage(p) ?? reading) ?? startingPassage(null);
  }

  const tabName = (tab) => (tab.kind === "lit" ? passageLabel({ ...passageFor(tab.id), verse: null }) : NAMES[tab.kind] ?? "Tab");

  /** The open tab's keys at the row's end (SD-22): a LIT tab's previous and next chapter. */
  function keysFor(tab) {
    if (tab?.kind !== "lit") return [];
    const here = passageFor(tab.id);
    return [-1, 1].map((dir) => {
      const to = stepChapter(here, dir);
      return { dir, name: dir < 0 ? "Previous chapter" : "Next chapter", to: to ? passageLabel(to) : null };
    });
  }

  const OFFER = offerGroups("scripture").map((g) => ({
    heading: HEADINGS[g.group] ?? null,
    kinds: g.kinds.map((kind) => ({ kind, label: NAMES[kind] })),
  }));

  function paneView(j, n) {
    const dp = drawn.panes[j];
    return {
      index: j,
      label: paneLabel(j, n),
      working: drawn.working === j,
      tabs: dp.tabs.map((t) => ({ id: t.id, kind: t.kind, name: tabName(t), follows: FOLLOWERS.includes(t.kind) ? !t.pin : null })),
      open: dp.open,
      keys: keysFor(dp.tabs.find((t) => t.id === dp.open)),
      offer: OFFER,
      moves: n > 1 ? paneNames(n).filter((_, k) => k !== j).map((name) => ({ name, label: cap(name) })) : [],
    };
  }

  /** The place as drawn: a saved count wider than the window is drawn as the count that fits, and its widths are that count's (SD-36). */
  function drawnState(base = state) {
    const p = base.scripture;
    const n = drawn.panes.length || 1;
    return n >= p.count ? base : { ...base, scripture: { ...p, count: n, panes: p.panes.slice(0, n) } };
  }

  /** A change of widths made to the place as drawn, kept on the place as it is (its count unchanged). */
  function onDrawn(base, fn) {
    const d = drawnState(base);
    const next = fn(d);
    if (next === d) return base;
    return d === base ? next : { ...base, scripture: { ...base.scripture, widths: next.scripture.widths } };
  }

  /** A drawn pane's place in the state: the pane its open tab is in, else the last it stands for. */
  function placeOfDrawn(j) {
    const dp = drawn.panes[j];
    if (!dp) return null;
    return findTab(state.scripture, dp.open)?.pane ?? dp.from.at(-1);
  }

  const drawnPaneOf = (id) => drawn.panes.findIndex((dp) => dp.tabs.some((t) => t.id === id));

  function makeUi() {
    const ui = createTabPane({
      on: {
        select: (id) => commit(selectTab(state, SCRIPTURE, id)),
        close: (id) => closeIt(id),
        step: (id, dir) => stepIt(id, dir),
        open: (kind) => openHere(uis.indexOf(ui), kind),
        move: (id, name) => moveIt(id, name),
        follow: (id, on) => followIt(id, on),
        drag: (e, id) => dragIt(e, id, uis.indexOf(ui)),
        more: (id) => moreLines(id),
      },
    });
    return ui;
  }

  /**
   * What a tab adds to its More (study-tabs.js): a LIT tab's own (its View
   * switches and "Open on its page," lit-pane.js), then "Print…" (SD-11),
   * the Print menu at the tab's chapter, opened under More.
   */
  function moreLines(id) {
    const rec = recs.get(id);
    if (rec?.kind !== "lit") return [];
    const own = rec.inst?.more?.() ?? [];
    return [...own, { label: "Print…", key: "print", run: (button) => openPrintMenu(id, button) }];
  }

  function makeLine(i) {
    const width = () => available();
    return createPaneLine({
      index: i,
      count: () => drawn.panes.length,
      bounds: () => {
        const d = drawnState();
        const b = lineBounds(d, SCRIPTURE, i, width());
        if (!b) return null;
        const px = columnWidths(d, SCRIPTURE, width());
        return { ...b, next: px[i + 1], room: px.reduce((a, w) => a + w, 0) };
      },
      begin: () => state,
      drag: (base, dx) => {
        state = onDrawn(base, (s) => dragLine(s, SCRIPTURE, i, dx, width()));
        sizeColumns();
      },
      end: (_, moved) => { if (moved) save(); },
      step: (px) => {
        state = onDrawn(state, (s) => dragLine(s, SCRIPTURE, i, px, width()));
        sizeColumns();
        save();
      },
      reset: () => {
        state = onDrawn(state, (s) => resetLine(s, SCRIPTURE, i));
        sizeColumns();
        save();
      },
      isDefault: () => lineIsDefault(drawnState(), SCRIPTURE, i),
    });
  }

  /** A tab's body, made the first time the tab is drawn (and filled the first time it shows). */
  function recFor(tab) {
    let rec = recs.get(tab.id);
    if (rec) return rec;
    const box = el("div", "desk-pane__body");
    box.id = `deskTabPanel-${tab.id}`;
    box.setAttribute("role", "tabpanel");
    box.setAttribute("aria-labelledby", `deskTab-${tab.id}`);
    box.hidden = true;
    // `word`: a Greek word chosen while the tab was behind another (Q201), chosen once it shows.
    rec = { id: tab.id, kind: tab.kind, box, inst: null, at: null, back: null, jump: false, word: null };
    recs.set(tab.id, rec);
    if (tab.kind === "lit") {
      // The LIT tab the reader works in is the one followed (D9, "Phase 3a's
      // answers", 6). Not "scroll": the text scrolls itself when it loads a
      // chapter above or is sent somewhere, and that isn't the reader.
      const touch = () => {
        const p = state.scripture;
        const t = findTab(p, tab.id)?.tab;
        if (t && p.lit !== tab.id) commit(setLitAt(state, SCRIPTURE, tab.id, t.at ?? formatPassage(passageFor(tab.id))));
      };
      for (const type of ["pointerdown", "focusin", "keydown"]) box.addEventListener(type, touch);
      box.addEventListener("wheel", touch, { passive: true });
    }
    return rec;
  }

  function mount(rec) {
    const id = rec.id;
    rec.at = formatPassage(passageFor(id));
    rec.inst = mountPane(rec.kind, rec.box, env, {
      id,
      get: () => passageFor(id),
      set: (passage, how) => setPassageOf(id, passage, how),
      // What a LIT tab's text shows is its own (E108), kept with it.
      getHide: () => tabHides(findTab(state.scripture, id)?.tab),
      setMark: (mark, on) => commit(setTabMark(state, SCRIPTURE, id, mark, on)),
      // A Search tab's question and the tab of results chosen in it (Q211),
      // kept with it, so a reload runs the search again.
      getSearch: () => findTab(state.scripture, id)?.tab.query ?? null,
      setSearch: (query) => commit(setTabQuery(state, SCRIPTURE, id, query)),
    });
  }

  /** A Greek word kept for a tab behind another, chosen now that it shows (Q201). */
  function chooseKeptWord(rec) {
    const w = rec.word;
    if (!w || !rec.inst) return;
    rec.word = null;
    rec.inst.goToWord?.(w.passage, w.t, { focus: false });
  }

  function destroyRec(rec) {
    rec.inst?.destroy();
    rec.box.remove();
    recs.delete(rec.id);
  }

  /**
   * Note a body's scrolling before it is moved or hidden, which loses it
   * (BA51), and return what puts it back: every scrolled box in it, then the
   * tab's own `keep`, which a tab whose scrolling tells where its reader is
   * gives (the LIT, the Greek).
   */
  function keepScroll(rec) {
    const boxes = [];
    for (const e of rec.box.querySelectorAll("*")) {
      if (e.scrollTop || e.scrollLeft) boxes.push([e, e.scrollTop, e.scrollLeft]);
    }
    const own = rec.inst?.keep?.();
    return () => {
      for (const [e, top, left] of boxes) {
        e.scrollTop = top;
        e.scrollLeft = left;
      }
      own?.();
    };
  }

  /** The panes and the lines between them, in order, moving nothing already in its place (a move would lose a pane's scrolling). */
  function arrange(wanted) {
    const want = [...wanted, drop, miss];
    want.forEach((node, i) => {
      const at = panesBox.children[i];
      if (at !== node) panesBox.insertBefore(node, at ?? null);
    });
    while (panesBox.children.length > want.length) panesBox.lastElementChild.remove();
  }

  /** Each drawn pane's width, from the place's widths for the count drawn, and the lines' values. */
  function sizeColumns() {
    const n = uis.length;
    const px = columnWidths(drawnState(), SCRIPTURE, available());
    uis.forEach((ui, j) => { ui.el.style.flex = n > 1 ? `0 0 ${px[j]}px` : "1 1 0px"; });
    for (const line of lines) line.update();
  }

  let drawing = false;
  let again = false;

  /** Draw the place as the state has it: the panes, their rows, and each tab's body where it belongs. */
  function draw() {
    if (drawing) {
      again = true;
      return;
    }
    drawing = true;
    try {
      drawPanes();
    } finally {
      drawing = false;
    }
    if (again) {
      again = false;
      draw();
    }
  }

  /** The title row and the sidebar as the state has them: folded or open, and Scripture's passage ("Luke 3"). */
  function drawFrame() {
    const folded = Boolean(state.folded);
    titleRow.setFolded(folded);
    const at = parsePassage(followedPassage(state.scripture) ?? reading) ?? startingPassage(null);
    sidebar.update({ folded, passage: passageLabel({ ...at, verse: null }) });
  }

  function drawPanes() {
    const p = state.scripture;
    // The frame first: folding the sidebar changes the room the panes share.
    drawFrame();
    const n = shownCount();
    drawn = drawnPanes(p, n);
    drawnWidth = available();
    // A tab closed, or another kind under its id, loses its body. While the
    // tour has the panes, the reader's own are only put aside, to come back
    // as they were.
    for (const rec of [...recs.values()]) {
      const tab = findTab(p, rec.id)?.tab;
      if (tab && tab.kind === rec.kind) continue;
      if (!tab && frozen) {
        if (rec.box.isConnected && !rec.box.hidden) rec.back = keepScroll(rec);
        rec.box.hidden = true;
        rec.box.remove();
        continue;
      }
      destroyRec(rec);
    }
    while (uis.length < n) {
      uis.push(makeUi());
      views.push("");
    }
    // Where each tab's body goes, and which shows. Moving a body, or hiding
    // it, loses its scrolling, so each that shows is noted first; and moving
    // blurs what holds focus, so that is noted too.
    const plan = [];
    drawn.panes.forEach((dp, j) => {
      for (const tab of dp.tabs) plan.push({ rec: recFor(tab), parent: uis[j].bodies, show: tab.id === dp.open, note: null });
    });
    const focused = panesBox.contains(document.activeElement) ? document.activeElement : null;
    for (const step of plan) {
      const { box } = step.rec;
      if (box.isConnected && !box.hidden && (box.parentElement !== step.parent || !step.show)) step.note = keepScroll(step.rec);
    }
    for (const step of plan) {
      if (step.rec.box.parentElement !== step.parent) step.parent.append(step.rec.box);
      step.rec.box.hidden = !step.show;
    }
    for (const ui of uis.splice(n)) ui.destroy();
    views.splice(n);
    while (lines.length < n - 1) lines.push(makeLine(lines.length));
    lines.splice(Math.max(0, n - 1));
    arrange(uis.flatMap((ui, j) => (j ? [lines[j - 1].el, ui.el] : [ui.el])));
    sizeColumns();
    uis.forEach((ui, j) => {
      const view = paneView(j, n);
      const text = JSON.stringify(view);
      if (text === views[j]) return;
      views[j] = text;
      ui.update(view);
    });
    // Each tab that shows now is drawn the first time, put back where it was,
    // or told it shows again.
    for (const step of plan) {
      const { rec } = step;
      if (!step.show) {
        if (step.note) rec.back = step.note;
        continue;
      }
      if (!rec.inst) {
        mount(rec);
        chooseKeptWord(rec);
        continue;
      }
      step.note?.();
      if (rec.back) {
        const back = rec.back;
        rec.back = null;
        back();
        rec.inst.shown?.();
      }
      chooseKeptWord(rec);
    }
    if (focused?.isConnected && document.activeElement !== focused) focused.focus({ preventScroll: true });
    count.update({ fits: countFits("scripture", available()), shown: n });
    follow();
  }

  /**
   * Give each tab that shows its passage, when it has changed, and each LIT
   * tab the marks its text hides. A tab behind another catches up when it
   * comes forward, a jump meanwhile kept for it. A LIT tab never saved with
   * a place of its own keeps where it opened, as every LIT tab keeps its own.
   */
  function follow() {
    for (const { tab } of tabsOf(state.scripture)) {
      const rec = recs.get(tab.id);
      if (!rec?.inst) continue;
      if (tab.kind === "lit") rec.inst.setMarks?.(tabHides(tab));
      if (!rec.inst.setPassage) continue;
      if (jumping.has(tab.id)) rec.jump = true;
      if (rec.box.hidden || !rec.box.isConnected || (tab.kind === "lit" && !tab.at)) continue;
      const p = passageFor(tab.id);
      const at = formatPassage(p);
      const jump = rec.jump;
      rec.jump = false;
      if (rec.at === at) continue;
      rec.at = at;
      rec.inst.setPassage(p, { jump });
    }
  }

  let savedText = stored;

  function save() {
    if (frozen) return;
    const text = writeState(state);
    if (text === savedText) return;
    savedText = text;
    writeKey(text);
  }

  /** Take a new state: kept at once, and drawn. */
  function commit(next) {
    if (!next || next === state) return;
    state = next;
    save();
    draw();
    leading.tell();
  }

  /** `commit`, as a jump of the LIT tab `tabId` (or of none, for null). */
  function commitJump(next, tabId) {
    if (tabId && !frozen) jumping.add(tabId);
    try {
      commit(next);
    } finally {
      jumping.clear();
    }
  }

  /** A tour starts and ends with no way back on any LIT tab (E168). */
  function forgetBacks() {
    for (const rec of recs.values()) rec.inst?.forgetBack?.();
  }

  /**
   * A tab's passage changed. A LIT tab is telling where its reader is; a
   * pinned tab moves only itself; one that follows moves the LIT tab it
   * follows (or, with none open, the shared passage), and with it every tab
   * that follows. `jump`: a place typed or picked there, which gives that
   * LIT tab its way back (E168).
   */
  function setPassageOf(id, passage, { jump = false } = {}) {
    const at = formatPassage(passage);
    const tab = findTab(state.scripture, id)?.tab;
    if (!at || !tab) return;
    if (tab.kind === "lit") {
      const rec = recs.get(id);
      if (rec) rec.at = at; // it is there already
      commit(setLitAt(state, SCRIPTURE, id, at));
    } else if (tab.pin) {
      commit(setPinnedAt(state, SCRIPTURE, id, at));
    } else {
      const lead = leadLit(state.scripture);
      if (lead) commitJump(setLitAt(state, SCRIPTURE, lead.id, at), jump ? lead.id : null);
      else commit(setPlacePassage(state, SCRIPTURE, at));
    }
  }

  // ---- what the rows ask for (study-tabs.js) ----

  /** Whether focus has fallen to the page, with nothing holding it. */
  const focusFell = () => !document.activeElement || document.activeElement === document.body;

  function closeIt(id) {
    const tab = findTab(state.scripture, id)?.tab;
    if (!tab) return;
    const name = tabName(tab);
    const ui = uis[drawnPaneOf(id)];
    const held = Boolean(ui?.el.contains(document.activeElement));
    commit(closeTab(state, SCRIPTURE, id));
    announce(`${name} closed.`);
    // Focus goes to the tab that took its place, or the pane's list.
    if ((held || focusFell()) && ui?.el.isConnected && !ui.el.contains(document.activeElement)) ui.focusTab();
  }

  function stepIt(id, dir) {
    const to = stepChapter(passageFor(id), dir);
    if (!to || !recs.get(id)?.inst?.step?.(dir)) return;
    // Said, since nothing else tells a screen reader the text moved.
    announce(passageLabel(to));
  }

  /** "Open in this pane" (SD-29): a new tab of the kind, in the pane, which becomes the working one. */
  function openHere(j, kind) {
    const pane = placeOfDrawn(j);
    if (pane === null || pane < 0) return;
    const p = state.scripture;
    const before = new Set(tabsOf(p).map((t) => t.tab.id));
    // A new LIT tab opens where the reader is (SD-34's following stays with the one moved in last).
    const thing = kind === "lit" ? { kind, at: followedPassage(p) ?? reading } : { kind };
    let next = openThing(state, SCRIPTURE, thing, { pane, fresh: true });
    if (next === state) return;
    next = setWorking(next, SCRIPTURE, pane);
    const made = tabsOf(next.scripture).find((t) => !before.has(t.tab.id))?.tab ?? null;
    commit(next);
    if (made) uis[drawnPaneOf(made.id)]?.focusTab(made.id);
  }

  /** "Move this tab to" Left, Middle, or Right (SD-32): to the end of that pane's row. */
  function moveIt(id, name) {
    const k = paneNames(drawn.panes.length).indexOf(name);
    const to = drawn.panes[k]?.from.at(-1);
    const tab = findTab(state.scripture, id)?.tab;
    if (to === undefined || !tab) return;
    commit(moveTab(state, SCRIPTURE, id, to));
    announce(`${tabName(tab)} moved to the ${name} pane.`);
    uis[drawnPaneOf(id)]?.focusTab(id);
  }

  /** The "Follow reading" switch (CT-12): off pins the tab to the passage it shows; on, it follows again. */
  function followIt(id, on) {
    const tab = findTab(state.scripture, id)?.tab;
    if (!tab) return;
    commit(setFollowing(state, SCRIPTURE, id, on));
    announce(on ? `${tabName(tab)} follows your reading again.` : `${tabName(tab)} stays at ${passageLabel(passageFor(id))}.`);
  }

  /** Dragging a tab onto another pane (SD-32, SD-61; pane-move.js). */
  function dragIt(e, id, j) {
    const n = drawn.panes.length;
    const tab = findTab(state.scripture, id)?.tab;
    if (n < 2 || !tab) return;
    const names = paneNames(n);
    startTabMove(e, id, {
      panesBox, from: j, drop, miss, name: tabName(tab),
      paneName: (k) => `${names[k]} pane`,
      move: (tabId, k) => commit(moveTab(state, SCRIPTURE, tabId, drawn.panes[k]?.from.at(-1) ?? k)),
      announce,
    });
  }

  /** "Panes 1 2 3" (SD-15, SD-33): everything is kept, going down or up. */
  function chooseCount(n) {
    if (n === state.scripture.count && n === drawn.panes.length) return;
    const next = setCount(state, SCRIPTURE, n, { available: available() });
    if (next === state) return;
    commit(next);
    announce(`${numberWord(n, { capital: true })} ${n === 1 ? "pane" : "panes"}.`);
  }

  // ---- what the tabs' bodies ask for (desk-panes.js's env) ----

  /**
   * A passage shown in the LIT tab the others follow, which comes forward
   * (or, with none open, a LIT tab opened at it in the working pane), as a
   * jump (E168). From a list (`beside`, its tab's id: a Search tab's rows),
   * the LIT tab shows beside the list rather than over it: in the pane
   * beside when the two share one, and with one pane the second opens where
   * two fit (SITE-FEATHERBOA.md, "The passage beside it"; `goToBeside`).
   * Returns what happened, for the Search tab to say (E34): "moved" or
   * "opened", or null for a passage that isn't one.
   */
  const showPassage = (passage, { beside = null } = {}) => {
    const at = formatPassage(passage);
    if (!at) return null;
    const had = Boolean(leadLit(state.scripture));
    const next = beside && findTab(state.scripture, beside)
      ? goToBeside(state, SCRIPTURE, at, beside, besideRoom())
      : goTo(state, SCRIPTURE, at);
    commitJump(next, leadLit(next.scripture)?.id ?? null);
    return had ? "moved" : "opened";
  };

  /**
   * A sheet made from a search (E117) opens on its own page until Phase 9d
   * draws sheets inside Study (ST-65): the Search tab's bar says so, with
   * the link to the sheet.
   */
  const showSheet = () => ({ outcome: "none", reason: "page", replaced: null, changed: false, undoLayout: () => {} });

  /**
   * A Greek word in the Greek tab that follows: the LIT tab moves to the
   * word's verse, and the word is chosen in the Greek tab. From an address's
   * `&greek=` the Greek tab comes forward (or, with none, one opens in the
   * working pane). From a Greek result in a Search tab (`from`, its id; a
   * jump), the LIT tab shows beside the list as a row's passage does, and
   * the Greek tab comes forward only where it doesn't share the list's pane:
   * sharing it, its word is chosen behind the list, one press away (Q201);
   * with none, one opens right after the list, behind it.
   */
  function showGreekWord(hit, { jump = true, from = null } = {}) {
    const passage = { bookKey: hit.book, chapter: hit.chapter, verse: hit.verse };
    const at = formatPassage(passage);
    if (!at) return;
    const list = from && findTab(state.scripture, from) ? from : null;
    let next = list ? goToBeside(state, SCRIPTURE, at, list, besideRoom()) : goTo(state, SCRIPTURE, at);
    const p = next.scripture;
    let id = tabsOf(p).find((t) => t.tab.kind === "greek" && isFollowing(t.tab))?.tab.id ?? null;
    if (id) {
      if (!list || !drawnTogether(p, id, list)) next = bringForward(next, SCRIPTURE, id);
    } else {
      const before = new Set(tabsOf(p).map((t) => t.tab.id));
      next = openThing(next, SCRIPTURE, { kind: "greek" }, list ? { fresh: true, after: list, forward: false } : { fresh: true });
      id = tabsOf(next.scripture).find((t) => !before.has(t.tab.id))?.tab.id ?? null;
    }
    const lead = jump ? leadLit(next.scripture)?.id ?? null : null;
    commitJump(next, lead);
    const rec = id ? recs.get(id) : null;
    if (!rec) return;
    // A tab behind another isn't drawn, or doesn't follow, until it shows.
    if (rec.inst && !rec.box.hidden && rec.box.isConnected) rec.inst.goToWord?.(passage, hit.t);
    else rec.word = { passage, t: hit.t };
  }

  const openGreekHit = (hit, fromId = null) => showGreekWord(hit, { from: fromId });

  /**
   * A run of drafts' line in a LIT tab ("Read its Greek," WB-32): the Greek
   * tab that follows, else a new one, shown beside that LIT tab at the
   * chapter, which the LIT tab names as where its reader is without moving
   * (the reader is at the entry whose line was pressed).
   */
  function openDraftGreek(passage, litId) {
    const at = formatPassage({ ...passage, verse: null });
    const lit = findTab(state.scripture, litId)?.tab;
    if (!at || lit?.kind !== "lit") return;
    if (state.scripture.lit !== litId || !sameChapter(passageFor(litId), passage)) setPassageOf(litId, { ...passage, verse: null });
    let next = state;
    let id = tabsOf(next.scripture).find((t) => t.tab.kind === "greek" && isFollowing(t.tab))?.tab.id ?? null;
    if (!id) {
      const before = new Set(tabsOf(next.scripture).map((t) => t.tab.id));
      next = openThing(next, SCRIPTURE, { kind: "greek" }, { fresh: true });
      id = tabsOf(next.scripture).find((t) => !before.has(t.tab.id))?.tab.id ?? null;
      if (!id) return;
    }
    next = showBeside(next, SCRIPTURE, id, litId, besideRoom(next.scripture));
    commit(next);
    announce(`Greek shows ${passageLabel({ ...passage, verse: null })}.`);
  }

  /**
   * "In the footnotes ↓" (margin-footnote.js) under a footnote a tab's
   * letter opened: the Footnotes tab at the note, the one that follows
   * first, else a new one, shown beside the tab that asked, as the Notebook
   * panel's Footnotes tab answers it beside a chapter (panel.js).
   */
  function showNoteHome(id, where, fromId) {
    const p = state.scripture;
    const all = tabsOf(p).filter((t) => t.tab.kind === "footnotes");
    let tabId = (all.find((t) => isFollowing(t.tab)) ?? all[0])?.tab.id ?? null;
    let next = state;
    if (!tabId) {
      const before = new Set(tabsOf(p).map((t) => t.tab.id));
      next = openThing(next, SCRIPTURE, { kind: "footnotes" }, { fresh: true });
      tabId = tabsOf(next.scripture).find((t) => !before.has(t.tab.id))?.tab.id ?? null;
      if (!tabId) return;
    }
    commit(showBeside(next, SCRIPTURE, tabId, fromId, besideRoom(next.scripture)));
    recs.get(tabId)?.inst?.showNote?.(id, where);
  }

  document.addEventListener("lit:footnote-home", (e) => {
    const d = e.detail;
    if (e.defaultPrevented || !d?.id || !d.book || !d.chapter) return;
    // The letter that opened the footnote, still the panel's trigger while
    // the event is sent (margin-footnote.js closes it afterward).
    const trigger = currentPanel()?.trigger;
    const asker = trigger instanceof Node ? [...recs.values()].find((r) => r.box.contains(trigger)) : null;
    if (!asker) return;
    e.preventDefault();
    showNoteHome(d.id, { bookKey: d.book, chapter: Number(d.chapter) }, asker.id);
  });

  /**
   * A word in This verse's Greek: chosen in a Greek tab showing its chapter,
   * the one that follows first, which comes forward; with none, a Greek tab
   * opens in the working pane, following, or pinned to the verse where the
   * word's chapter isn't the one the others follow (a pinned This verse).
   */
  function openGreekWord(passage, t) {
    const p = state.scripture;
    const all = tabsOf(p).filter((x) => x.tab.kind === "greek" && sameChapter(passageFor(x.tab.id), passage));
    let id = (all.find((x) => isFollowing(x.tab)) ?? all[0])?.tab.id ?? null;
    if (id) commit(bringForward(state, SCRIPTURE, id));
    else {
      const before = new Set(tabsOf(p).map((x) => x.tab.id));
      let next = openThing(state, SCRIPTURE, { kind: "greek" }, { fresh: true });
      id = tabsOf(next.scripture).find((x) => !before.has(x.tab.id))?.tab.id ?? null;
      if (!id) return;
      if (!sameChapter(parsePassage(followedPassage(next.scripture) ?? reading), passage)) {
        next = setPinnedAt(setFollowing(next, SCRIPTURE, id, false), SCRIPTURE, id, formatPassage(passage));
      }
      commit(next);
    }
    recs.get(id)?.inst?.goToWord?.(passage, t);
  }

  /** Where the followed LIT tab's way back goes (E168), for the Search tab's line. */
  const backPlace = () => {
    const lead = leadLit(state.scripture);
    return lead ? recs.get(lead.id)?.inst?.backPlace?.() ?? null : null;
  };

  const env = {
    store, storeError, onEdit, ctx, openGreekWord, drafts, showPassage, showSheet, openGreekHit, backPlace,
    onGreekDraft: openDraftGreek,
  };

  // ---- the keys (keyboard-shortcuts.js) ----

  // `lit:desk-search`, the one way into Search (SD-40; `/` sends it, and 9c's
  // magnifier will): the Search tab holding focus, else the first, comes
  // forward, its field focused; with none, one opens in the working pane
  // (3m). The shared reader code only sends the event; nothing of the desk is
  // imported there. `detail` may carry words to search (`q`, with the tab of
  // results to show, `tab`, and the Greek's `exact` and `prefer`), which go
  // in the field and run (`setQuery`), and `after`, a tab's id: the Search
  // tab right after that tab, else a new one there (GK-19's way in, for the
  // Greek's "Find this word," Phase 12).
  document.addEventListener("lit:desk-search", (e) => {
    e.preventDefault();
    const d = e.detail ?? {};
    const after = typeof d.after === "string" && findTab(state.scripture, d.after) ? d.after : null;
    let id = null;
    if (after) {
      commit(openThing(state, SCRIPTURE, { kind: "search" }, { after }));
      const loc = findTab(state.scripture, after);
      const next = loc ? state.scripture.panes[loc.pane].tabs[loc.index + 1] : null;
      id = next?.kind === "search" ? next.id : null;
    } else {
      const all = tabsOf(state.scripture).filter((t) => t.tab.kind === "search");
      const holding = all.find((t) => recs.get(t.tab.id)?.box.contains(document.activeElement));
      id = (holding ?? all[0])?.tab.id ?? null;
      if (id) commit(bringForward(state, SCRIPTURE, id));
      else {
        const before = new Set(tabsOf(state.scripture).map((t) => t.tab.id));
        commit(searchFromHeader(state));
        id = tabsOf(state.scripture).find((t) => !before.has(t.tab.id))?.tab.id ?? null;
      }
    }
    const inst = id ? recs.get(id)?.inst : null;
    if (!inst) return;
    if (typeof d.q === "string" && d.q.trim()) {
      inst.setQuery?.(d.q, { tab: typeof d.tab === "string" ? d.tab : null, exact: Boolean(d.exact), prefer: d.prefer ?? null });
    }
    inst.focusField?.();
  });

  // ← → and [ ]: the previous or next chapter where the reader is, as the
  // arrows would move it: the open tab of the pane holding focus (a LIT tab's
  // at the row's end, a following tab's on its passage bar), else the LIT tab
  // the others follow where it shows, else the first following tab that
  // shows. A step past Matthew 1 or Revelation 22 is taken and does nothing,
  // as the disabled arrow does.
  document.addEventListener("lit:desk-chapter", (e) => {
    const dir = e.detail?.step < 0 ? "-1" : "1";
    const rowStep = (ui) => ui?.row.querySelector(`.desk-tabrow__step[data-step="${dir}"]`) ?? null;
    const barStep = (ui) => {
      const open = ui && drawn.panes[uis.indexOf(ui)]?.open;
      return open ? recs.get(open)?.box.querySelector(`.desk-passage__step[data-step="${dir}"]`) ?? null : null;
    };
    const holding = uis.find((ui) => ui.el.contains(document.activeElement)) ?? null;
    const lead = leadLit(state.scripture);
    const leadBox = lead ? recs.get(lead.id)?.box : null;
    const leadUi = leadBox?.isConnected && !leadBox.hidden ? uis[drawnPaneOf(lead.id)] ?? null : null;
    const following = uis.filter((ui) => {
      const open = drawn.panes[uis.indexOf(ui)]?.open;
      const tab = open && findTab(state.scripture, open)?.tab;
      return tab && isFollowing(tab);
    });
    const button = rowStep(holding) ?? barStep(holding) ?? rowStep(leadUi) ?? following.map(barStep).find(Boolean) ?? null;
    if (!button) return;
    e.preventDefault();
    if (button.getAttribute("aria-disabled") === "true") return;
    const bar = button.classList.contains("desk-passage__step");
    const to = button.title;
    button.click();
    // A row's arrow says where it went itself (stepIt); a bar's names it in its title.
    if (bar && to) announce(to);
  });

  // ---- the page's height ----

  // The sidebar and the panes run from where they start to a gutter above
  // the bottom of the window. The source-text notice follows them, so the
  // page scrolls: as the header and the title row scroll away they grow,
  // their foot staying put, until they fill the window less a gutter above
  // and below, the same as the page's side gutter (BVJ, 2026-10-22);
  // scrolling on, they move up with the page to show the notice (BVJ,
  // 2026-10-21). Each pane keeps its own scrolling, so the page scrolls from
  // the header, the gutters, the keyboard, or the scrollbar. desk.css turns
  // scroll anchoring off, or the browser would answer the growth with
  // scrolling of its own.
  const gutter = () => parseFloat(getComputedStyle(root.closest(".desk-page") ?? root).paddingLeft) || 16;
  function fitHeight() {
    const gap = gutter();
    const top = Math.max(gap, body.getBoundingClientRect().top);
    const height = `${Math.max(MIN_HEIGHT, window.innerHeight - top - gap)}px`;
    if (body.style.height !== height) body.style.height = height;
  }
  let fitting = false;
  window.addEventListener("scroll", () => {
    if (fitting) return;
    fitting = true;
    requestAnimationFrame(() => {
      fitting = false;
      fitHeight();
    });
  }, { passive: true });
  window.addEventListener("resize", fitHeight);
  // A new width can change how many panes fit and how wide each is.
  if (typeof ResizeObserver === "function") {
    let queued = false;
    new ResizeObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        if (available() !== drawnWidth) draw();
      });
    }).observe(panesBox);
  }

  // A View switch turned in the Display tray or by H ("Your marks") reads
  // again in a More that is open.
  document.addEventListener(SETTINGS_EVENT, () => { for (const ui of uis) ui.refreshMenus(); });

  fitHeight();
  draw();
  // Kept as it opened: a state read from an older shape is written in this
  // one, and an address's passage stays when the address is stripped.
  save();
  // A Greek word in the address (`&greek=16.7` beside `?place=john-3:16`, the
  // link a Greek search result and a This verse word carry, greekWordHref):
  // its tab at that word. It needs the place's passage; the word's verse is
  // its own.
  const arrivalChapter = address.greek ? parsePassage(address.at) : null;
  if (arrivalChapter) {
    showGreekWord({ book: arrivalChapter.bookKey, chapter: arrivalChapter.chapter, verse: address.greek.verse, t: address.greek.t }, { jump: false });
  }

  // ---- the Study Desk tour (E24) ----

  // Started from "Start here" in the sidebar's Help, `?desk-tour` on the
  // address (the help page links to it), or the offer. It acts through the
  // page's own pieces and freezes the state's saving while it runs
  // (desk-tour.js).
  tour = createDeskTour({
    canKeep: Boolean(store),
    getState: () => state,
    setState: (next) => commit(next),
    freeze: (on) => {
      frozen = on;
      forgetBacks();
      // Once saving is back on, the tour's own tabs' bodies go.
      if (!on) draw();
    },
    reading,
    panesBox,
    tabBody: (id) => recs.get(id)?.box ?? null,
    sidebar: sidebar.el,
    titleRow: titleRow.el,
    helpButton: sidebar.helpButton,
    closeMenus: () => {
      sidebar.closeMenu();
      for (const ui of uis) ui.closeMenus();
      closePrintMenu({ focus: false });
    },
  });

  if (wantsTour) {
    // Once the panes have settled, as the notebook tour waits for its panel;
    // no offer then.
    setTimeout(() => tour.start(), 600);
  } else {
    // The first time Study opens, an offer; a window the reader can put off.
    setTimeout(() => tour.maybeOffer(), 1200);
  }
}

start();
