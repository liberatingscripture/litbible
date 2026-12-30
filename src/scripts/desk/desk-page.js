// src/scripts/desk/desk-page.js
//
// Study, at /study/ (STUDY-DESK.md, D9; Featherboa's Phases 9b to 9d,
// SITE-FEATHERBOA.md, "The Study Desk," "Study and its places," "The
// sidebar," "Panes of tabs" and "Opening, moving, and following"). Loaded by
// desk-gate.js on a computer, when the page
// carries [data-desk-page]. It isn't a reading surface, so there is no
// Notebook panel here: under the site's header, the page is Study's title
// row, then the sidebar beside the place that is open, and this module opens
// the notebook for them.
//
// The rules are src/lib/desk-study.mjs's (pure, tested), over the state kept
// in localStorage['lit-desk-layout'] (named in /privacy): read with
// `readState`, which also opens a layout the old tree of split panes saved
// (`migrateLayout`), and written with `writeState` on every change. This
// draws the open place (Phase 9d):
// - **Scripture** is one to three panes, each one row of tabs with one open.
// - **The Notebook, a sheet, and a collection** are the place's own pane
//   (place-pane.js: Notes over the whole notebook, the Sheets pane at the
//   sheet, the Collections pane at the collection), then one pane of tabs
//   beside it, which "Panes 1 2" shows or hides; beside a sheet that pane
//   keeps its own width (`columnWidths`). A sheet or collection opened from
//   the own pane's list, a collection's sheet, and a sheet made from a
//   search open that record's place (`goToPlace`, `showSheet`), and the own
//   pane stays where it shows that record already.
// - **The Trash** is its own pane alone (trash-pane.js), with no count.
// - **"All sheets" and "All collections"** are places of their own too
//   (Phase 11d): the Sheets or Collections pane on its list, alone, as the
//   Trash is. A sheet or collection opened there opens its own place in the
//   same pane. New sheet… and New collection… (the sidebar's New…, the
//   line's menu, `&new` in the address) open that list with its templates
//   or its form (`newRecord`).
// - **"Labels"** (E338) is a page alone too (labels-pane.js). A label opened
//   there shows the Notebook with only what carries it (`openLabel`).
// - **A sheet someone shared** (`?shared`, Phase 11d; SH-42) is a place
//   alone too, keeping nothing: the sheet the tab's history entry holds
//   (sheets.astro's head script puts it there), read only in its own pane
//   (sheets/shared-sheet.js) until "Import into my notebook," which opens the
//   reader's copy as its sheet's place in that same history entry
//   (`onImported`), so Back never offers the import again. A sheet file
//   ("Import sheet file," sheets/sheet-file.js; SH-25) opens there too,
//   in a history entry of its own.
// - **The address names the place** (`placeAddress`): moving to another
//   pushes it, so Back returns, and a reload or a kept link opens it again
//   (`parseAddress`, `arrive`). The old pages forward here (Phase 11d):
//   /sheets to a sheet's place or the list (`&present` presenting, as
//   `&view=present` did there, and `?sheet-tour` to the Sheets tour), and
//   /collections to a collection's place or its list.
// - **Two tours** run here, each through the page's own pieces with its
//   saving frozen: Study's (desk-tour.js; `?desk-tour`) and, in the list of
//   sheets, the Sheets tour (sheets/sheet-tour.js; `?sheet-tour` and the
//   list's "Take the Sheets tour"; Phase 13, SH-40). Nothing offers either
//   (NX-18).
// - **The title row** (title-row.js): the line ("Study / Scripture," "Study /
//   Sheets ▾ / Advent handout," its menu the other sheets, New sheet…, and
//   All sheets), "Panes 1 2 3" (pane-count.js), and
//   Full screen. A count the window can't hold is unavailable, with its
//   reason; a saved count wider than the window draws the largest that fits
//   and keeps the saved one (`drawnPanes`). The room the columns share is
//   beside the sidebar.
// - **The sidebar** (sidebar.js): the icon that folds it, Study's places, the
//   open one marked, Scripture with the followed passage, and its foot
//   (New…, Help, the stage, the foot line); a plain press on a place opens it
//   here (`onPlace`). Folded or open is kept in the state (`setFolded`); in a
//   window too narrow for it and a pane it starts folded (`fitSidebar`).
// - **Print…** is in a LIT tab's More (SD-11): the Print menu
//   (print-menu.js), its picker at that tab's chapter, hanging under More.
// - **Each pane is one row of tabs** (study-tabs.js). More opens something in
//   the pane, moves the tab, and on a tab that follows holds the "Follow
//   reading" switch; × closes; tabs that don't fit fold away. Dragging a tab
//   along its row, or a step in More, changes its place there and nothing
//   else (Q457); onto another pane, at its row's end or between its tabs, it
//   moves there (pane-move.js), and the pane it lands in becomes the working
//   one. At the panes' right edge a new pane peeks in, and let go there the
//   tab is in a pane of its own (Q461), as More's "New pane at the right" puts it.
// - **The lines between the panes** drag, step, and reset (pane-lines.js over
//   `wireLine`, E189), and each count keeps its own widths.
// - **Opening a thing** (a passage from Search or Notes, a Greek word, `/`)
//   brings its tab forward wherever it is, else adds one to the working pane,
//   the one underlined in green. Nothing is replaced, so nothing needs undoing.
//   What a list asks for shows beside it, not over it ("The passage beside
//   it"): a Search tab's row takes the LIT tab to the pane beside when they
//   share one, and with one pane opens the second (`goToBeside`); a Greek
//   result chooses its word in a Greek tab sharing the list's pane without
//   bringing it forward (Q201); "See in footnotes →" and a run of drafts'
//   "Read its Greek" show the Footnotes or Greek tab beside the LIT tab that
//   asked (`showBeside`).
// - **Notebook, This verse, Footnotes, and Greek follow the LIT tab**, with
//   two or more the one that leads (Q198; lit-lead.js): the one that was
//   there first, until the reader makes another the lead or turns following
//   off. A tab whose "Follow reading" is off is pinned to its passage
//   (`pin.at`). They lead back too: a picker, This verse's Previous and Next,
//   a footnote's verse, the Greek's scrolling.
// - **A bookmark that moves as the reader reads follows Scripture's LIT tab
//   they last moved in**, whichever leads (E28, E153; desk-lead.js), as
//   Continue reading does: the opening place and the tour report nothing,
//   and a LIT tab beside the Notebook, a sheet, or a collection shows a
//   passage beside the reader's own work, which isn't where they are reading.
// - **A jump gives a LIT tab a way back** (E168): a move from elsewhere is
//   committed with `commitJump`, which `follow` passes on.
// - **A tab's body is drawn once it is first shown**, and kept while the tab
//   is open, behind the others in its pane. One that skips drawing while
//   hidden catches up when it comes forward (`shown`), and a tab is moved
//   with the reading only while it shows. A tab's id is its place's own, so
//   every body goes when another place opens.

import { collectionName, holdsItem } from "../../lib/desk-collections.mjs";
import { notebookAnchor } from "../../lib/desk-notebook-place.mjs";
import { sheetName } from "../../lib/desk-sheet-passages.mjs";
import {
  FOLLOWERS,
  LISTS,
  MIN_WIDTH,
  STATE_KEY,
  arrive,
  bringForward,
  canClose,
  closeTab,
  columnWidths,
  countFits,
  countsFor,
  dragLine,
  drawnPanes,
  canMoveToNewPane,
  dropTab,
  findTab,
  followedPassage,
  followingOff,
  forgetPlace,
  getPlace,
  goTo,
  goToBeside,
  isFollowing,
  isLead,
  kindAllowed,
  largestFit,
  leadLit,
  lineBounds,
  listOf,
  lineIsDefault,
  moveTab,
  moveToNewPane,
  offerGroups,
  openInScripture,
  openNewTab,
  openPlace,
  openThing,
  paneNames,
  parseAddress,
  passageOf,
  placeAddress,
  readingPassage,
  readState,
  reorderTab,
  resetLine,
  samePlace,
  searchFromHeader,
  selectTab,
  setCount,
  setFolded,
  setFollowing,
  setLitAt,
  setPinnedAt,
  setPlacePassage,
  setLead,
  setTabMark,
  setTabQuery,
  setTabRecord,
  setWorking,
  showBeside,
  tabHides,
  tabsOf,
  unpinned,
  withPlace,
  writeState,
} from "../../lib/desk-study.mjs";
import { formatPassage, parsePassage, passageLabel, sameChapter, startingPassage, stepChapter } from "../../lib/desk-passage.mjs";
import { numberWord } from "../../lib/desk-wording.mjs";
import { createPrintMenu } from "./print-menu.js";
import { loadLastRead } from "../last-read.js";
import { currentPanel } from "../lit-panel.js";
import { windowRoom } from "../window-room.js";
import { initActions } from "./actions.js";
import { createHighlights } from "./highlights.js";
import { pointFromRows } from "./row-point.js";
import { createVerseLabels } from "./verse-labels.js";
import { addDeskStyle, deskCtx as ctx } from "./boot.js";
import { createDeskTour } from "./desk-tour.js";
import { createSheetTour } from "./sheets/sheet-tour.js";
import { mountPane } from "./desk-panes.js";
import { createHistory } from "./history.js";
import { SETTINGS_EVENT, initNoteSettings } from "./note-settings.js";
import { undoOldReading } from "./lit-marks.js";
import { openRecordForm } from "./record-form.js";
import { initPins } from "./pins.js";
import { openStore } from "./store.js";
import { initUndo, showNotice } from "./undo-bar.js";
import { el } from "./dom.js";
import { buttonMenuPlace } from "./button-menu.js";
import { createTitleRow } from "./title-row.js";
import { besideChoices, createSidebar, sidebarLists } from "./sidebar.js";
import { openPickWindow } from "./pick-window.js";
import { createLeadReporter } from "./desk-lead.js";
import { startTabMove } from "./pane-move.js";
import { createTabPane } from "./study-tabs.js";
import { createPaneCount } from "./pane-count.js";
import { createPaneLine } from "./pane-lines.js";
import { createOwnPane } from "./place-pane.js";
import { setCollectionOpener } from "./collections/add-passage.js";
import { setSheetOpener } from "./sheets/sheet-link.js";
import { askReveal } from "./sheets/sheet-reveal.js";
import { setSharedOpener } from "./sheets/sheet-file.js";

/** Scripture's place: where "Open in Scripture" goes, and the Trash's Search. */
const SCRIPTURE = Object.freeze({ kind: "scripture" });

/** The page of labels: where "Manage labels" goes (E338). */
const LABELS = Object.freeze({ kind: "label-list" });

/** The line's word for a place there is one of (a sheet's and a collection's line is its group and its name; a shared sheet's, these words and its name). */
const PLACE_WORDS = { scripture: "Scripture", notebook: "Notebook", trash: "Trash", "label-list": "Labels", shared: "Shared sheet" };

/** Each kind of record's group, as the line names it ("Sheets ▾"). */
const GROUPS = { sheet: "Sheets", collection: "Collections" };

/** How many sheets or collections the line's menu lists, most recent first. */
const MENU_MAX = 10;

/** The address's parameters this page reads, which a place's address leaves out; any other is kept. */
const PAGE_PARAMS = ["place", "layout", "greek", "intro", "desk-tour", "sheet-tour", "notebook", "trash", "sheet", "collection", "sheets", "collections", "labels", "new", "present", "shared", "part"];

/** The least height the panes are cut to (fitHeight). */
const MIN_HEIGHT = 160;

/**
 * Each kind's name, as its tab and the pane's list say it (SD-18). A LIT tab is named by its chapter ("Luke 3"), a sheet or collection beside a sheet by its own.
 * The chapter's list is "Notebook" (BVJ, 2026-12-01: "It holds the notebook contents, not just notes").
 * A New tab is the + 's, and a pane's that holds nothing else (BVJ, 2026-12-07).
 */
const NAMES = { lit: "The LIT", greek: "Greek", footnotes: "Footnotes", verse: "This verse", mine: "Notebook", search: "Search", sheet: "Sheet", collection: "Collection", new: "New tab" };

/** The list's groups' headings (ST-65): Scripture, Yours, and Search on a line of its own. */
const HEADINGS = { scripture: "Scripture", yours: "Yours" };

/** What the list calls a kind that is chosen first (Q312): its ellipsis says a window asks which (CT-03). */
const OFFER_NAMES = { sheet: "Sheet…", collection: "Collection…" };

const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);

/** More's "Move this tab to" a new pane at the right (Q461), among Left, Middle, and Right. */
const NEW_PANE = "new";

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

async function start() {
  const root = document.querySelector("[data-desk-page]");
  if (!root) return;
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
    console.error("Study: the notebook didn’t open", err);
  }
  if (store) createHistory({ store, ctx });
  // The LIT tab's verse menu and selection panel get Study's actions (3f, 3g):
  // Highlight, Note, Save, Bookmark, and Add to sheet….
  if (store) initActions({ store, ctx });
  // Pin on the LIT tab's footnotes, This verse, and the Footnotes tab (3g).
  initPins({ store, ctx, desk: true });
  // The reader's highlights on the LIT tabs, and the verse numbers' names for them (3g).
  if (store) {
    const highlights = createHighlights({ store });
    createVerseLabels({ store });
    // An entry pointed at in any list here lights its words in the LIT tabs (E334).
    if (highlights) pointFromRows(root, highlights.point);
  }
  const onEdit = store ? (record, trigger) => openRecordForm({ trigger, store, ctx, record, restoreFocus: trigger }) : null;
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

  /** The place on screen, `{ kind, id? }`, and its state. */
  const here = () => state.open;
  const cur = () => getPlace(state);

  // ---- the reader's sheets and collections (Phase 9d) ----

  // Their names, for the line ("Sheets ▾ / Advent handout"), its menu, and a
  // tab beside a sheet; and which collections hold a sheet, which open
  // beside it the first time (`openingPlace`'s `memberOf`). Read before
  // arriving, then again a moment after either changes, since a sheet's
  // typing writes it every few hundred milliseconds.
  let names = new Map(); // "sheet:<id>" or "collection:<id>" → its name
  let collections = []; // the collection records, for `memberOf`
  let lists = sidebarLists([], MENU_MAX);
  /** Read them again; false where the browser keeps no notebook or the read failed. */
  async function readRecords() {
    if (!store) return false;
    let all;
    try {
      all = await store.all();
    } catch (_) {
      return false;
    }
    const named = new Map();
    for (const r of all) {
      if (r?.kind === "sheet") named.set(`sheet:${r.id}`, sheetName(r));
      else if (r?.kind === "collection") named.set(`collection:${r.id}`, collectionName(r));
    }
    names = named;
    collections = all.filter((r) => r?.kind === "collection");
    lists = sidebarLists(all, MENU_MAX);
    return true;
  }
  /** The collections holding a sheet, the one changed last at the end (where it was most likely added last). */
  const memberOf = (sheetId) =>
    collections
      .filter((c) => holdsItem(c, sheetId))
      .sort((a, b) => String(a.modified ?? "").localeCompare(String(b.modified ?? "")))
      .map((c) => c.id);
  await readRecords();

  /**
   * What opening a place needs to know (`openPlace`'s `ctx`): where a new
   * place's LIT starts (the passage the reader is at), a sheet's
   * collections, and the place the reader comes from (a sheet opened from
   * its collection's place opens with that collection beside it).
   */
  function placeCtx(ref, from = state.open) {
    const p = getPlace(state);
    return {
      passage: (p ? readingPassage(p) : null) ?? readingPassage(state.scripture) ?? reading,
      memberOf: ref?.kind === "sheet" ? memberOf(ref.id) : [],
      from,
    };
  }

  // The address names the place (`?notebook`, `?trash`, `?sheet=`,
  // `?collection=`, else Scripture). A passage beside it (`?place=romans-8`,
  // E8) takes the place's LIT tab the others follow there, or opens one; it
  // never changes the panes. A Greek word beside that (`&greek=16.7`) is
  // opened once the tabs are drawn (below); `&layout=reading`, which stood
  // for Read View, is ignored (RP-43).
  const address = parseAddress("/study", location.search);
  // An old /notebook#labels, which forwards to the Notebook with its anchor, is the page of labels now (E338).
  const wantsLabels = address.place?.kind === "notebook" && notebookAnchor(location.hash).open === "labels";
  if (wantsLabels) history.replaceState(history.state, "", `${location.pathname}${location.search}`);
  const arrival = wantsLabels ? LABELS : address.place ?? SCRIPTURE;
  state = arrive(state, { place: arrival, at: address.at, greek: null }, placeCtx(arrival, null));
  const wantsTour = new URLSearchParams(location.search).has("desk-tour");
  const wantsSheetTour = new URLSearchParams(location.search).has("sheet-tour");

  // ---- the address ----

  // Kept on the place on screen (`placeAddress`): replaced as the page
  // arrives, so the parameters it read are gone and a reload doesn't pull
  // the tabs back to them; then pushed as the reader moves to another place,
  // so Back returns to the one before. The tour moves nothing here.
  let arrived = false;
  let popping = false;
  /** A place's address: Study's own for it, then any parameter the page doesn't read, and the fragment. */
  function addressOf(ref) {
    const base = placeAddress(ref);
    const rest = new URLSearchParams(location.search);
    for (const k of PAGE_PARAMS) rest.delete(k);
    const more = rest.toString();
    return `${base}${more ? `${base.includes("?") ? "&" : "?"}${more}` : ""}${location.hash}`;
  }
  function syncAddress() {
    if (frozen || popping) return;
    if (arrived && samePlace(parseAddress(location.pathname, location.search).place, state.open)) return;
    const to = addressOf(state.open);
    if (to === `${location.pathname}${location.search}${location.hash}`) return;
    try {
      if (arrived) history.pushState(null, "", to);
      else history.replaceState(history.state, "", to);
    } catch (_) {}
  }
  syncAddress();

  document.documentElement.dataset.deskWorkspace = "";
  root.replaceChildren();
  root.classList.add("desk-ws");

  // ---- what the LIT tab being read tells the page (desk-lead.js) ----

  // A bookmark that moves as the reader reads (E28) and Continue reading
  // follow Scripture's LIT tab the others follow, whatever place is open;
  // told after each commit.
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
    const p = printFrom ? passageFor(printFrom.id) : parsePassage(followedPassage(cur() ?? state.scripture) ?? reading);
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
    const view = { width: document.documentElement.clientWidth || window.innerWidth, height: window.innerHeight, top: windowRoom().top };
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
  let sheetTour = null; // the Sheets tour, the same

  // ---- the panes ----

  const panesBox = el("div", "desk-ws__panes");
  // By a dragged tab over another pane: “Move to right pane” (Q466).
  const drop = el("div", "desk-ws__drop");
  drop.hidden = true;
  // Between two tabs of a row, or at the end of another pane's, where a
  // dragged one would land (Q457, Q466).
  const placeLine = el("div", "desk-ws__place");
  placeLine.hidden = true;
  // In the pointer's hand: the dragged tab itself (Q459).
  const held = el("div", "desk-ws__held");
  held.hidden = true;
  held.setAttribute("aria-hidden", "true");
  // At the panes' right edge, the new pane a dragged tab can be let go in (Q461).
  const peek = el("div", "desk-ws__peek");
  peek.hidden = true;
  // Beside the pointer while a dragged tab is over nothing it could land on
  // (its own pane, a line), so a missed drop isn't silent (E25, 9).
  const miss = el("div", "desk-ws__miss");
  miss.hidden = true;
  const status = el("p", "sr-only");
  status.setAttribute("role", "status");
  const announce = (text) => { status.textContent = ""; requestAnimationFrame(() => { status.textContent = text; }); };

  const count = createPaneCount({ onChoose: (n) => chooseCount(n), announce });

  // ---- Study's frame (Phase 9c) ----

  // A window too narrow for the open sidebar and one pane (`fitSidebar`,
  // below): the sidebar starts folded there, and the reader opens it for as
  // long as the window stays so narrow. The choice kept is a wider window's.
  let narrow = false;
  let openedNarrow = false;
  const folded = () => (narrow ? !openedNarrow : Boolean(state.folded));

  // The title row (title-row.js): the line, the pane count, and Full screen.
  const titleRow = createTitleRow({ count, announce });
  // The sidebar (sidebar.js): the icon that folds it, Study's places, and its
  // foot. A plain press on a place opens it here, focus going to it
  // (Scripture's working pane, or the place's own pane), the open one too.
  // "Start here" reads the tour when it is pressed, since that is made later.
  const sidebar = createSidebar({
    store,
    folded: folded(),
    // Kept in the state, so it is remembered. The button's name says folded
    // or open; nothing else needs saying.
    onFold: (on) => {
      if (!narrow) {
        commit(setFolded(state, on));
        return;
      }
      openedNarrow = !on;
      drawFrame();
    },
    startTour: () => tour?.start(),
    onPlace: (ref) => goToPlace(ref, { focus: true }),
    onNew: (kind) => newRecord(kind),
  });
  // The sidebar and the panes in one box, right under the title row
  // (desk-frame.css), its height fitHeight's (below).
  const body = el("div", "desk-ws__body");
  body.append(sidebar.el, panesBox);
  root.append(titleRow.el, body, status);
  sidebar.placed();

  const recs = new Map(); // tab id → { id, kind, place, box, inst, at, back, jump, word }: each tab's body
  const uis = []; // the drawn panes' rows of tabs (study-tabs.js), left to right
  const lines = []; // the lines between the columns (pane-lines.js)
  const views = []; // what each row was last handed, as text, so an unchanged row isn't redrawn
  let drawn = { panes: [], working: 0 }; // `drawnPanes`, as last drawn
  let drawnWidth = 0;
  let drawnRef = null; // the place last drawn
  // The place's own pane (place-pane.js) beside the Notebook's, a sheet's,
  // a collection's, and the Trash's panes; none in Scripture. `ownStale`:
  // its record changed under it, so the next draw makes it again; `ownAt`:
  // the passage it was last told.
  let own = null;
  let ownStale = false;
  let ownAt = null;
  // The LIT tabs the commit under way moves by a jump (E168), which `follow`
  // tells each so its bar offers the way back. None while a tour runs.
  const jumping = new Set();
  // The tabs whose lock was opened and that wait for the reader's next move
  // to follow again (E269; BVJ, 2026-12-07: "only when the user scrolls after
  // unlocking it. not immediately"): tab id → { place, at }, the passage the
  // tabs followed when it was opened. Each stays where it is, drawn as
  // following, until the followed passage moves from `at`; then `commit`
  // makes it follow. Never stored, so a reload meanwhile finds it held.
  const waking = new Map();

  /** The width the columns share: the room beside the sidebar. */
  const available = () => panesBox.clientWidth || document.documentElement.clientWidth || window.innerWidth;

  /** The columns drawn, left to right: the place's own pane, then its panes of tabs. */
  const columnEls = () => [...(own ? [own.el] : []), ...uis.map((ui) => ui.el)];

  /**
   * How many of a place's panes of tabs are drawn: Scripture's count, or the
   * most the room holds (SD-16); beside the Notebook, a sheet, or a
   * collection its one pane, while the count is two and the room holds both
   * columns; none in the Trash.
   */
  function shownFor(p, kind = here().kind) {
    if (!p?.panes.length) return 0;
    if (kind === "scripture") return Math.max(1, Math.min(p.count, largestFit(kind, available()), p.panes.length));
    return p.count >= 2 && largestFit(kind, available()) >= 2 ? 1 : 0;
  }

  /** What `goToBeside` and `showBeside` need to know of the window: the panes of tabs drawn, and how many it holds (of place `p`, a `kind`). */
  const besideRoom = (p = cur(), kind = here().kind) => ({ shown: Math.max(1, shownFor(p, kind)), fits: largestFit(kind, available()) });

  /** Whether two tabs are drawn in one pane (a saved count wider than the window draws some together). */
  function drawnTogether(p, a, b) {
    const n = shownFor(p);
    if (!n) return false;
    const { panes } = drawnPanes(p, n);
    const at = (id) => panes.findIndex((dp) => dp.tabs.some((t) => t.id === id));
    return at(a) >= 0 && at(a) === at(b);
  }

  /** A pane's name, for its region and its row: "Left pane", or "Pane" alone; beside a place's own pane, "Right pane." */
  const paneLabel = (j, n) => (here().kind !== "scripture" ? "Right pane" : n === 1 ? "Pane" : `${cap(paneNames(n)[j])} pane`);

  /** The passage a tab of place `p` shows: a LIT tab's own, a following tab's the shared one, a pinned tab's its own. */
  function passageFor(id, p = cur()) {
    const tab = p && id ? findTab(p, id)?.tab : null;
    const at = tab ? (tab.kind === "lit" ? tab.at ?? followedPassage(p) : passageOf(p, tab)) : null;
    return parsePassage(at ?? (p ? followedPassage(p) : null) ?? reading) ?? startingPassage(null);
  }

  function tabName(tab) {
    if (tab.kind === "lit") return passageLabel({ ...passageFor(tab.id), verse: null });
    if (tab.kind === "sheet") return names.get(`sheet:${tab.sheet}`) ?? NAMES.sheet;
    if (tab.kind === "collection") return names.get(`collection:${tab.collection}`) ?? NAMES.collection;
    return NAMES[tab.kind] ?? "Tab";
  }

  /** The open tab's keys at the row's end (SD-22): a LIT tab's previous and next chapter. */
  function keysFor(tab) {
    if (tab?.kind !== "lit") return [];
    const here = passageFor(tab.id);
    return [-1, 1].map((dir) => {
      const to = stepChapter(here, dir);
      return { dir, name: dir < 0 ? "Previous chapter" : "Next chapter", to: to ? passageLabel(to) : null };
    });
  }

  /**
   * What a New tab and "Open in this pane" offer in a place, Scripture's
   * grouped (ST-65): the place's whole set (ST-53). Beside a sheet that is
   * "Collection…" and "Sheet…" too, each asking which (`chooseHere`, Q312).
   */
  const offerFor = (kind) =>
    offerGroups(kind)
      .map((g) => ({
        heading: HEADINGS[g.group] ?? null,
        kinds: g.kinds.map((k) => ({ kind: k, label: OFFER_NAMES[k] ?? NAMES[k] })),
      }))
      .filter((g) => g.kinds.length);

  function paneView(j, n) {
    const dp = drawn.panes[j];
    const kind = here().kind;
    return {
      index: j,
      label: paneLabel(j, n),
      working: drawn.working === j,
      tabs: dp.tabs.map((t) => ({
        id: t.id, kind: t.kind, name: tabName(t),
        follows: FOLLOWERS.includes(t.kind) ? !t.pin || waking.has(t.id) : null,
        noLead: followingOff(cur()),
        lead: t.kind === "lit" && isLead(cur(), t.id) === true,
        // A pane's lone New tab stays: no pane is empty (BVJ, 2026-12-07).
        closable: canClose(state, here(), t.id),
      })),
      open: dp.open,
      keys: keysFor(dp.tabs.find((t) => t.id === dp.open)),
      offer: offerFor(kind),
      moves: [
        ...(kind === "scripture" && n > 1 ? paneNames(n).filter((_, k) => k !== j).map((name) => ({ name, label: `${cap(name)} pane` })) : []),
        ...(dp.open && canAdd(dp.open) ? [{ name: NEW_PANE, label: "New pane at the right", said: "Move this tab to a new pane at the right" }] : []),
      ],
    };
  }

  /**
   * The place as drawn: where the room holds fewer columns than its count, it
   * is drawn as the count that fits, and its widths are that count's
   * (SD-36). The widths' functions read it with the open place's ref (null).
   */
  function drawnState(base = state) {
    const p = getPlace(base);
    const n = Math.max(1, columnEls().length);
    if (!p || n >= p.count) return base;
    return withPlace(base, null, { ...p, count: n, panes: base.open.kind === "scripture" ? p.panes.slice(0, n) : p.panes });
  }

  /** A change of widths made to the place as drawn, kept on the place as it is (its count unchanged). */
  function onDrawn(base, fn) {
    const d = drawnState(base);
    const next = fn(d);
    if (next === d) return base;
    if (d === base) return next;
    const changed = getPlace(next);
    const kept = { ...getPlace(base), widths: changed.widths };
    if (changed.side === undefined) delete kept.side;
    else kept.side = changed.side;
    return withPlace(base, null, kept);
  }

  /** A drawn pane's place in the state: the pane its open tab is in, else the last it stands for. */
  function placeOfDrawn(j) {
    const dp = drawn.panes[j];
    if (!dp) return null;
    return findTab(cur(), dp.open)?.pane ?? dp.from.at(-1);
  }

  const drawnPaneOf = (id) => drawn.panes.findIndex((dp) => dp.tabs.some((t) => t.id === id));

  function makeUi() {
    const ui = createTabPane({
      on: {
        select: (id) => commit(selectTab(state, here(), id)),
        close: (id) => closeIt(id),
        step: (id, dir) => stepIt(id, dir),
        open: (kind, anchor) => openHere(uis.indexOf(ui), kind, anchor),
        add: () => addTab(uis.indexOf(ui)),
        move: (id, name) => moveIt(id, name),
        shift: (id, by) => shiftIt(id, by),
        follow: (id, on) => followIt(id, on),
        drag: (e, id) => dragIt(e, id, uis.indexOf(ui)),
        more: (id) => moreLines(id),
        canSetWidths: () => Boolean(lineBeside(ui)),
        openWidths: (opener) => lineBeside(ui)?.openFrom(opener),
      },
    });
    return ui;
  }

  /** The line that sets a pane's width: the one at its right, or the last pane's at its left; none with one column. */
  function lineBeside(ui) {
    const cols = columnEls();
    const col = cols.indexOf(ui.el);
    return (col === cols.length - 1 ? lines[col - 1] : lines[col]) ?? null;
  }

  /**
   * What a tab adds to its More (study-tabs.js): a LIT tab's own (its View
   * switches and "Open on its page," lit-pane.js), then outside Scripture
   * "Open in Scripture" (the passage in Scripture's LIT tab), then "Print…"
   * (SD-11), the Print menu at the tab's chapter, opened under More.
   */
  function moreLines(id) {
    const rec = recs.get(id);
    if (rec?.kind !== "lit") return [];
    const lines = [...(rec.inst?.more?.() ?? [])];
    if (here().kind !== "scripture") lines.push({ label: "Open in Scripture", key: "scripture", run: () => openLitInScripture(id) });
    lines.push({ label: "Print…", key: "print", run: (button) => openPrintMenu(id, button) });
    return lines;
  }

  /** "Open in Scripture": the place's LIT tab's passage in Scripture's, which comes forward there, focused. */
  function openLitInScripture(id) {
    const at = formatPassage(passageFor(id));
    if (!at) return;
    commitJump(openInScripture(state, { kind: "lit", at }), null);
    // The tab it opened in, the one last moved in now: not always the one the others follow (Q198).
    const { lit } = state.scripture;
    if (lit) uis[drawnPaneOf(lit)]?.focusTab(lit);
  }

  function makeLine(i) {
    const width = () => available();
    return createPaneLine({
      index: i,
      count: () => columnEls().length,
      bounds: () => {
        const d = drawnState();
        const b = lineBounds(d, null, i, width());
        if (!b) return null;
        const px = columnWidths(d, null, width());
        return { ...b, next: px[i + 1], room: px.reduce((a, w) => a + w, 0) };
      },
      begin: () => state,
      drag: (base, dx) => {
        state = onDrawn(base, (s) => dragLine(s, null, i, dx, width()));
        sizeColumns();
      },
      end: (_, moved) => { if (moved) save(); },
      step: (px) => {
        state = onDrawn(state, (s) => dragLine(s, null, i, px, width()));
        sizeColumns();
        save();
      },
      reset: () => {
        state = onDrawn(state, (s) => resetLine(s, null, i));
        sizeColumns();
        save();
      },
      isDefault: () => lineIsDefault(drawnState(), null, i),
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
    // `place`: the place the tab is one of, whose state its body reads and writes.
    rec = { id: tab.id, kind: tab.kind, place: here(), box, inst: null, at: null, back: null, jump: false, word: null };
    recs.set(tab.id, rec);
    if (tab.kind === "lit") {
      // The LIT tab the reader works in is the one last moved in (D9, "Phase
      // 3a's answers", 6). Not "scroll": the text scrolls itself when it loads
      // a chapter above or is sent somewhere, and that isn't the reader.
      const { place } = rec;
      const touch = () => {
        const p = getPlace(state, place);
        const t = p ? findTab(p, tab.id)?.tab : null;
        if (t && p.lit !== tab.id) commit(setLitAt(state, place, tab.id, t.at ?? formatPassage(passageFor(tab.id, p))));
      };
      for (const type of ["pointerdown", "focusin", "keydown"]) box.addEventListener(type, touch);
      box.addEventListener("wheel", touch, { passive: true });
    }
    return rec;
  }

  function mount(rec) {
    const { id, place } = rec;
    const placeNow = () => getPlace(state, place);
    const tabNow = () => {
      const p = placeNow();
      return p ? findTab(p, id)?.tab ?? null : null;
    };
    rec.at = formatPassage(passageFor(id, placeNow()));
    rec.inst = mountPane(rec.kind, rec.box, env, {
      id,
      get: () => passageFor(id, placeNow()),
      set: (passage, how) => setPassageOf(id, passage, how, place),
      // What a LIT tab's text shows is its own (E108), kept with it.
      getHide: () => tabHides(tabNow()),
      setMark: (mark, on) => commit(setTabMark(state, place, id, mark, on)),
      // "Lead" at the end of a LIT tab's bar (Q198).
      setLead: (on) => makeLead(id, on),
      // A following tab's lock, in its bar's field (E269): More's "Follow reading."
      setFollows: (on) => followIt(id, on),
      // A Search tab's question and the tab of results chosen in it (Q211),
      // kept with it, so a reload runs the search again.
      getSearch: () => tabNow()?.query ?? null,
      setSearch: (query) => commit(setTabQuery(state, place, id, query)),
      // The sheet or collection a tab beside a sheet shows, and another
      // chosen in it, kept with the tab (Phase 9d).
      record: () => {
        const t = tabNow();
        return t?.sheet ?? t?.collection ?? null;
      },
      setRecord: (other) => commit(setTabRecord(state, place, id, other)),
      // A New tab's list (BVJ, 2026-12-07): what the place offers, and a
      // choice, which opens in the New tab's place (`openHere`, whose new
      // tab it gives way to). `button` is where a chooser opens (Q312).
      offer: () => offerFor(place.kind),
      fill: (kind, button) => openHere(drawnPaneOf(id), kind, button),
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
    const want = [...wanted, drop, peek, held, placeLine, miss];
    want.forEach((node, i) => {
      const at = panesBox.children[i];
      if (at !== node) panesBox.insertBefore(node, at ?? null);
    });
    while (panesBox.children.length > want.length) panesBox.lastElementChild.remove();
  }

  /** Each drawn column's width, from the place's widths for the count drawn, and the lines' values. */
  function sizeColumns() {
    const cols = columnEls();
    const px = columnWidths(drawnState(), null, available());
    cols.forEach((col, j) => { col.style.flex = cols.length > 1 ? `0 0 ${px[j]}px` : "1 1 0px"; });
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

  /** The sidebar as the state has it: folded or open, the place open, and Scripture's passage ("Luke 3"). */
  function drawFrame() {
    const at = parsePassage(followedPassage(state.scripture) ?? reading) ?? startingPassage(null);
    sidebar.update({ folded: folded(), passage: passageLabel({ ...at, verse: null }), open: state.open });
  }

  let lineKey = "";
  /** The page's own title ("Study | Liberation and Inclusion Translation"), which Scripture keeps. */
  const pageTitle = document.title;
  /**
   * The line names the place (title-row.js's `setLine`): "Scripture,"
   * "Notebook," "Trash"; a sheet's or a collection's group as a menu, then
   * the one its own pane shows ("Sheets ▾ / Advent handout"; only the group
   * while the pane shows its list, and on "All sheets" or "All
   * collections"). Set again only when it changes, since setting it closes
   * its menu. The tab's title names it too, the line's last part first
   * (Q314: "Advent handout · Study | …," "Trash · Study | …"), so the
   * browser's tabs and history tell the places apart. A shared sheet's line
   * is "Shared sheet / Advent handout," with no menu, since the sheet is in
   * no list of the reader's; its name comes once the sheet is read
   * (`onName`).
   */
  function drawTitle() {
    const { kind, id } = here();
    // The kind of record the place is, or lists.
    const record = LISTS[kind] ?? (kind === "sheet" || kind === "collection" ? kind : null);
    const shows = record && record === kind ? (own ? own.shows() : id ?? null) : null;
    const name = shows
      ? names.get(`${kind}:${shows}`) ?? (kind === "sheet" ? "Untitled sheet" : "Untitled collection")
      : kind === "shared"
        ? own?.title() ?? null
        : null;
    const key = JSON.stringify([kind, shows, name]);
    if (key === lineKey) return;
    lineKey = key;
    const words = record ? name ?? GROUPS[record] : kind === "scripture" ? null : name ?? PLACE_WORDS[kind] ?? null;
    document.title = words ? `${words} · ${pageTitle}` : pageTitle;
    if (!record) {
      const parts = [{ text: PLACE_WORDS[kind] ?? PLACE_WORDS.scripture }];
      if (name) parts.push({ text: name });
      titleRow.setLine(parts);
      return;
    }
    const group = GROUPS[record];
    const parts = [{ text: group, label: group, lines: () => recordLines(record, shows) }];
    if (shows) parts.push({ text: name });
    titleRow.setLine(parts);
  }

  /**
   * The line's menu: the other sheets (or collections) kept most recently,
   * then New sheet… (or New collection…) and All sheets (or All
   * collections), places of this page since Phase 11d; on that list itself,
   * no All.
   */
  function recordLines(kind, shows) {
    const recent = kind === "sheet" ? lists.sheets.recent : lists.collections.recent;
    const others = recent
      .filter((r) => r.id !== shows)
      .map((r) => ({ label: r.name, key: `${kind}-${r.id}`, run: () => goToPlace({ kind, id: r.id }, { focus: true }) }));
    const list = listOf(kind);
    const words = kind === "sheet" ? { make: "New sheet…", all: "All sheets" } : { make: "New collection…", all: "All collections" };
    const ways = [{ label: words.make, key: "new", run: () => newRecord(kind) }];
    if (here().kind !== list) ways.push({ label: words.all, key: "all", run: () => goToPlace({ kind: list }, { focus: true }) });
    return others.length ? [...others, { rule: true }, ...ways] : ways;
  }

  /**
   * New sheet… and New collection… (the sidebar's New…, the line's menu,
   * `&new` in the address; Phase 11d): the list of that kind, its templates
   * open and focus on the first, or its New collection form open with focus
   * in Name. A template chosen makes the sheet, whose first change opens its
   * own place in the same pane, as a sheet chosen from the list does.
   */
  function newRecord(kind) {
    const list = listOf(kind);
    if (!list) return;
    goToPlace({ kind: list });
    own?.startNew();
  }

  function drawPanes() {
    const ref = here();
    const p = cur();
    // The frame first: folding the sidebar changes the room the panes share.
    drawFrame();
    // Another place: a tab's id is its place's own, so every tab's body goes,
    // and the own pane too, unless it shows the new place already: its record
    // (a sheet chosen from the list in a sheet's own pane opens that sheet's
    // place, and its editor stays), or the list a list's place shows (a
    // record's place gone to its list becomes the list's, Q352).
    if (!drawnRef || !samePlace(drawnRef, ref)) {
      for (const rec of [...recs.values()]) destroyRec(rec);
      for (const ui of uis.splice(0)) ui.destroy();
      views.length = 0;
      lines.length = 0;
      const showsAlready = own && (ref.id ? own.kind === ref.kind && own.shows() === ref.id : LISTS[ref.kind] === own.kind && own.shows() === null);
      if (own && !showsAlready) {
        own.destroy();
        own = null;
      }
      own?.rekey(ref);
      drawnRef = { ...ref };
    }
    if (own && ownStale) {
      own.destroy();
      own = null;
    }
    ownStale = false;
    if (!own && ref.kind !== "scripture") {
      own = createOwnPane(ref, {
        env,
        announce,
        passage: () => parsePassage(followedPassage(cur()) ?? reading) ?? startingPassage(null),
        onRecord,
        onImported,
        onName: () => drawTitle(),
      });
      ownAt = null;
    }
    const n = shownFor(p);
    drawn = n ? drawnPanes(p, n) : { panes: [], working: null };
    drawnWidth = available();
    // A tab closed, or another kind under its id, loses its body. While the
    // tour has the panes, the reader's own are only put aside, to come back
    // as they were.
    for (const rec of [...recs.values()]) {
      const tab = p ? findTab(p, rec.id)?.tab : null;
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
    // A tab of the place in no pane drawn ("Panes 1" beside the Notebook,
    // a sheet, or a collection) is put aside with its scrolling noted, to
    // come back as it was.
    const planned = new Set(plan.map((step) => step.rec));
    for (const rec of recs.values()) {
      if (planned.has(rec) || !rec.box.isConnected) continue;
      if (!rec.box.hidden) rec.back = keepScroll(rec);
      rec.box.hidden = true;
      rec.box.remove();
    }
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
    const cols = columnEls();
    while (lines.length < cols.length - 1) lines.push(makeLine(lines.length));
    lines.splice(Math.max(0, cols.length - 1));
    arrange(cols.flatMap((col, j) => (j ? [lines[j - 1].el, col] : [col])));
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
    count.update({ fits: countFits(ref.kind, available()), shown: cols.length, counts: countsFor(ref.kind) });
    follow();
    drawTitle();
  }

  /**
   * Give each tab that shows its passage, when it has changed, and each LIT
   * tab the marks its text hides and whether it is the lead. A tab behind
   * another catches up when it comes forward, a jump meanwhile kept for it. A
   * LIT tab never saved with a place of its own keeps where it opened, as
   * every LIT tab keeps its own.
   * The own pane (the Notebook's Notes) is told the passage the LIT tab
   * beside it shows, whose chapter's rows it marks.
   */
  function follow() {
    const place = cur();
    if (!place) return;
    if (own) {
      const at = followedPassage(place) ?? reading;
      if (at !== ownAt) {
        ownAt = at;
        own.follow(parsePassage(at) ?? startingPassage(null));
      }
    }
    for (const { tab } of tabsOf(place)) {
      const rec = recs.get(tab.id);
      if (!rec?.inst) continue;
      if (tab.kind === "lit") {
        rec.inst.setMarks?.(tabHides(tab));
        rec.inst.setLead?.(isLead(place, tab.id));
      }
      // A following tab's lock: open while it follows or waits to (E269), and unavailable while no LIT tab leads.
      if (FOLLOWERS.includes(tab.kind)) rec.inst.setFollows?.(!tab.pin || waking.has(tab.id), followingOff(place));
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

  /** Take a new state: kept at once, drawn, and the address kept on the place. */
  function commit(next) {
    if (!next || next === state) return;
    state = wake(next);
    save();
    draw();
    leading.tell();
    syncAddress();
  }

  /**
   * The tabs waiting to follow (`waking`) whose followed passage `next` has
   * moved: each follows now, the place's passage its own from here (E269).
   * One gone, or one that follows or can't follow, waits no longer.
   */
  function wake(next) {
    for (const [id, w] of waking) {
      const p = getPlace(next, w.place);
      const tab = p ? findTab(p, id)?.tab : null;
      if (!tab?.pin || followingOff(p)) {
        waking.delete(id);
        continue;
      }
      if ((followedPassage(p) ?? reading) === w.at) continue;
      waking.delete(id);
      next = setFollowing(next, w.place, id, true);
    }
    return next;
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
   * LIT tab its way back (E168). `place`: the place the tab is one of.
   */
  function setPassageOf(id, passage, { jump = false } = {}, place = here()) {
    const at = formatPassage(passage);
    const p = getPlace(state, place);
    const tab = p ? findTab(p, id)?.tab : null;
    if (!at || !tab) return;
    if (tab.kind === "lit") {
      const rec = recs.get(id);
      if (rec && samePlace(rec.place, place)) rec.at = at; // it is there already
      commit(setLitAt(state, place, id, at));
    } else if (tab.pin && !waking.has(id)) {
      commit(setPinnedAt(state, place, id, at));
    } else {
      // One that follows, or waits to (E269): the LIT tab moves, and it with it.
      const lead = leadLit(p);
      if (lead) commitJump(setLitAt(state, place, lead.id, at), jump ? lead.id : null);
      else commit(setPlacePassage(state, place, at));
    }
  }

  // ---- what the rows ask for (study-tabs.js) ----

  /** Whether focus has fallen to the page, with nothing holding it. */
  const focusFell = () => !document.activeElement || document.activeElement === document.body;

  function closeIt(id) {
    const tab = findTab(cur(), id)?.tab;
    if (!tab) return;
    const name = tabName(tab);
    const ui = uis[drawnPaneOf(id)];
    const held = Boolean(ui?.el.contains(document.activeElement));
    commit(closeTab(state, here(), id));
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

  /**
   * "Open in this pane" (SD-29): a new tab of the kind, in the pane, which
   * becomes the working one. A sheet or a collection is chosen first
   * (`chooseHere`); `anchor` is the control pressed, which the window opens
   * under and gives focus back to.
   */
  function openHere(j, kind, anchor = null) {
    if (kind === "sheet" || kind === "collection") {
      chooseHere(j, kind, anchor);
      return;
    }
    const pane = placeOfDrawn(j);
    if (pane === null || pane < 0) return;
    const p = cur();
    const before = new Set(tabsOf(p).map((t) => t.tab.id));
    // A new LIT tab opens where the reader is, and the one that leads stays the lead (Q198).
    const thing = kind === "lit" ? { kind, at: readingPassage(p) ?? reading } : { kind };
    let next = openThing(state, here(), thing, { pane, fresh: true });
    if (next === state) return;
    next = setWorking(next, here(), pane);
    const made = tabsOf(getPlace(next)).find((t) => !before.has(t.tab.id))?.tab ?? null;
    commit(next);
    if (made) uis[drawnPaneOf(made.id)]?.focusTab(made.id);
  }

  /**
   * The + at a row's end (BVJ, 2026-12-07): a New tab at the end of the drawn
   * row, its pane the working one, its tab focused; the row's New tab comes
   * forward where it has one already.
   */
  function addTab(j) {
    const from = drawn.panes[j]?.from;
    if (!from?.length) return;
    const next = openNewTab(state, here(), from);
    if (next === state) return;
    commit(next);
    const p = getPlace(state);
    const id = p?.panes[p.working]?.open;
    if (id) uis[drawnPaneOf(id)]?.focusTab(id);
  }

  /**
   * "Sheet…" and "Collection…" beside a sheet, and "Collection…" beside the
   * Notebook (Q312; ST-39, ST-53; E304): the pick
   * window lists the reader's sheets (no templates, never the place's own)
   * or collections, newest change first (`besideChoices`), and the one
   * picked opens in the pane, or comes forward where it is open already, its
   * tab focused. With none to list, the undo bar says so and no window
   * opens. A pick made after the reader has gone to another place opens
   * nothing.
   */
  async function chooseHere(j, kind, anchor) {
    const pane = placeOfDrawn(j);
    if (pane === null || pane < 0) return;
    const ref = here();
    const sheets = kind === "sheet";
    if (!store) {
      showNotice(
        `This browser isn’t letting the site keep a Notebook, so there are no ${sheets ? "sheets" : "collections"} to open. Private windows sometimes don’t.`,
      );
      return;
    }
    let records = [];
    try {
      records = await store.all();
    } catch (err) {
      console.error("Study: the notebook couldn’t be read", err);
    }
    if (!samePlace(here(), ref)) return;
    const items = besideChoices(records, kind, { except: ref.kind === "sheet" ? ref.id : null });
    if (!items.length) {
      showNotice(sheets ? "You have no other sheets yet." : "You have no collections yet.");
      return;
    }
    const near = anchor?.isConnected ? anchor.getBoundingClientRect() : null;
    openPickWindow({
      heading: "Open in this pane",
      title: sheets ? "Choose sheet" : "Choose collection",
      lead: sheets
        ? "Choose the sheet to open beside this one."
        : `Choose the collection to open beside ${ref.kind === "notebook" ? "the Notebook" : "this sheet"}.`,
      noun: sheets ? ["sheet", "sheets"] : ["collection", "collections"],
      items,
      near: near ? { left: near.left, top: near.bottom + 8 } : null,
      back: () => (anchor?.isConnected ? anchor : null),
      onPick: (item) => {
        if (samePlace(here(), ref)) openChosen(pane, { kind, [kind]: item.id });
      },
    });
  }

  /** A sheet or a collection opened in pane `pane` of the place, or brought forward where it is; its pane the working one, its tab focused. */
  function openChosen(pane, thing) {
    const same = (t) => t.tab.kind === thing.kind && t.tab[thing.kind] === thing[thing.kind];
    let next = openThing(state, here(), thing, { pane });
    const got = tabsOf(getPlace(next)).find(same) ?? null;
    if (!got) return; // a sheet beside itself, or a kind the place doesn't hold
    next = setWorking(next, here(), got.pane);
    if (next !== state) commit(next);
    uis[drawnPaneOf(got.tab.id)]?.focusTab(got.tab.id);
  }

  /**
   * Whether tab `id` can go to a new pane at the right (Q461): only where every
   * pane of the count is drawn, so the new one is the next drawn.
   */
  function canAdd(id) {
    return drawn.panes.length === cur()?.count && canMoveToNewPane(state, here(), id, available());
  }

  /** Tab `id` to a new pane at the right (Q461), its tab focused there; whether it moved. */
  function toNewPane(id) {
    const next = canAdd(id) ? moveToNewPane(state, here(), id, { available: available() }) : state;
    if (next === state) return false;
    commit(next);
    uis[drawnPaneOf(id)]?.focusTab(id);
    return true;
  }

  /** "Move this tab to" Left, Middle, or Right (SD-32): to the end of that pane's row; or a new pane at the right (Q461). */
  function moveIt(id, name) {
    if (name === NEW_PANE) {
      const tab = findTab(cur(), id)?.tab;
      if (tab && toNewPane(id)) announce(`${tabName(tab)} moved to a new pane at the right.`);
      return;
    }
    const k = paneNames(drawn.panes.length).indexOf(name);
    const to = drawn.panes[k]?.from.at(-1);
    const tab = findTab(cur(), id)?.tab;
    if (to === undefined || !tab) return;
    commit(moveTab(state, here(), id, to));
    announce(`${tabName(tab)} moved to the ${name} pane.`);
    uis[drawnPaneOf(id)]?.focusTab(id);
  }

  /** A tab's place in the row it is drawn in, counted from one: `{ place, of }`. */
  function placeOf(id) {
    const tabs = drawn.panes[drawnPaneOf(id)]?.tabs ?? [];
    return { place: tabs.findIndex((t) => t.id === id) + 1, of: tabs.length };
  }

  /** More's "Move one place left" and "right" (Q457): along the row the tab is in, which is all that changes. */
  function shiftIt(id, by) {
    const tab = findTab(cur(), id)?.tab;
    const from = drawn.panes[drawnPaneOf(id)]?.from;
    if (!tab || !from) return;
    const next = reorderTab(state, here(), id, Math.max(0, placeOf(id).place - 1 + by), from);
    if (next === state) return;
    commit(next);
    const { place: at, of } = placeOf(id);
    announce(`${tabName(tab)} moved to place ${at} of ${of}.`);
  }

  /**
   * The "Follow reading" switch (CT-12) and the tab's lock (E269): off pins
   * the tab to the passage it shows; on, it follows again from the reader's
   * next move, not at once (BVJ, 2026-12-07: "only when the user scrolls
   * after unlocking it. not immediately"), so it waits (`waking`) unless it
   * already shows the passage the others follow.
   */
  function followIt(id, on) {
    const p = cur();
    const tab = p ? findTab(p, id)?.tab : null;
    if (!tab || !FOLLOWERS.includes(tab.kind) || followingOff(p)) return;
    const name = tabName(tab);
    if (!on) {
      if (waking.delete(id)) draw();
      else commit(setFollowing(state, here(), id, false));
      announce(`${name} stays at ${passageLabel(passageFor(id))}.`);
      return;
    }
    if (!tab.pin || waking.has(id)) return;
    const at = followedPassage(p) ?? reading;
    if (passageOf(p, tab) === at) {
      commit(setFollowing(state, here(), id, true));
      announce(`${name} follows your reading again.`);
      return;
    }
    waking.set(id, { place: here(), at });
    draw();
    announce(`${name} follows your reading again as you read on.`);
  }

  /** "Lead" on a LIT tab (Q198): the tabs that follow keep to it, or pressed on the one that leads, stay where they are. */
  function makeLead(id, on) {
    const tab = findTab(cur(), id)?.tab;
    if (!tab) return;
    commit(setLead(state, here(), id, on));
    announce(on ? `The other tabs follow ${tabName(tab)}.` : "The other tabs stay where they are.");
  }

  /** Dragging a tab along its row (Q457), or onto another pane or between its tabs (SD-32, SD-61; pane-move.js). */
  function dragIt(e, id, j) {
    const n = drawn.panes.length;
    const tab = findTab(cur(), id)?.tab;
    const along = (uis[j]?.row.querySelectorAll(".desk-tabrow__tab:not([hidden])").length ?? 0) > 1;
    const adds = Boolean(tab) && canAdd(id);
    if (!tab || (n < 2 && !along && !adds)) return;
    const paneWords = paneNames(n);
    const ways = [...(along ? ["along this row"] : []), ...(n > 1 ? ["on another pane"] : []), ...(adds ? ["at the right edge"] : [])];
    startTabMove(e, id, {
      panesBox, from: j, line: placeLine, drop, miss, held, peek, name: tabName(tab),
      missed: `Drop ${ways.length > 2 ? `${ways.slice(0, -1).join(", ")}, or ${ways.at(-1)}` : ways.join(" or ")} to move this tab`,
      paneName: (k) => `${paneWords[k]} pane`,
      move: (tabId, k, where) => {
        const from = drawn.panes[k]?.from;
        if (!from) return null;
        const next = where ? dropTab(state, here(), tabId, { from, ...where }) : moveTab(state, here(), tabId, from.at(-1));
        if (next === state) return null;
        commit(next);
        return placeOf(tabId);
      },
      newPane: adds ? toNewPane : null,
      announce,
    });
  }

  /** "Panes 1 2 3" (SD-15, SD-33), or beside a place's own pane "Panes 1 2": everything is kept, going down or up. */
  function chooseCount(n) {
    const p = cur();
    if (!p || (n === p.count && n === columnEls().length)) return;
    const next = setCount(state, here(), n, { available: available() });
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
   * "opened", or null for a passage that isn't one. In a place that shows
   * no LIT tab (the Trash) it goes to Scripture's.
   */
  const showPassage = (passage, { beside = null } = {}) => {
    const at = formatPassage(passage);
    if (!at) return null;
    let base = state;
    let ref = here();
    if (!kindAllowed(ref.kind, "lit")) {
      base = openPlace(state, SCRIPTURE);
      ref = SCRIPTURE;
    }
    const p = getPlace(base, ref);
    const had = Boolean(leadLit(p));
    const next = beside && findTab(p, beside)
      ? goToBeside(base, ref, at, beside, besideRoom(p, ref.kind))
      : goTo(base, ref, at);
    commitJump(next, leadLit(getPlace(next, ref))?.id ?? null);
    return had ? "moved" : "opened";
  };

  /**
   * A sheet opened from a pane (a sheet in a collection, a sheet made from a
   * search, E117): its own place, the place it came from kept for Back. The
   * Search tab's undo bar takes the sheet away with `undoLayout`, which goes
   * back to that place and forgets the sheet's (desk-panes.js's `env`);
   * `changed` says whether anything moved. Nothing is replaced, so nothing
   * is said (the old panes' notices went in Q319).
   */
  const showSheet = (sheetId) => {
    const ref = { kind: "sheet", id: sheetId };
    const from = state.open;
    const before = state;
    goToPlace(ref);
    const changed = state !== before;
    return {
      changed,
      undoLayout: () => commit(forgetPlace(openPlace(state, from, placeCtx(from)), ref)),
    };
  };

  /**
   * "From My Notes" in a collection (E177): Notes beside it, in the pane of
   * tabs, which opens if it was hidden; the collection keeps its place.
   * Whether anything changed.
   */
  const showMine = () => {
    const next = openThing(state, here(), { kind: "mine" });
    if (next === state) return false;
    commit(next);
    return true;
  };

  /**
   * A Greek tab of place `ref` in `next` for the passage `at`: one that
   * follows, which the LIT tab already took there, or while following is off
   * one held, which goes there; with neither, one opened (`opts`: openThing's).
   * Its id is `found`.
   */
  function greekTab(next, ref, at, opts = { fresh: true }) {
    const p = getPlace(next, ref);
    const id = tabsOf(p).find((t) => t.tab.kind === "greek" && unpinned(t.tab))?.tab.id ?? null;
    if (id) return { next: setPinnedAt(next, ref, id, at), found: id, opened: false };
    const before = new Set(tabsOf(p).map((t) => t.tab.id));
    const after = openThing(next, ref, { kind: "greek" }, opts);
    return { next: after, found: tabsOf(getPlace(after, ref)).find((t) => !before.has(t.tab.id))?.tab.id ?? null, opened: true };
  }

  /**
   * A Greek word in the Greek tab that follows: the LIT tab moves to the
   * word's verse, and the word is chosen in the Greek tab. From an address's
   * `&greek=` the Greek tab comes forward (or, with none, one opens in the
   * working pane). From a Greek result in a Search tab (`from`, its id; a
   * jump), the LIT tab shows beside the list as a row's passage does, and
   * the Greek tab comes forward only where it doesn't share the list's pane:
   * sharing it, its word is chosen behind the list, one press away (Q201);
   * with none, one opens right after the list, behind it. A place that shows
   * no Greek (a sheet, a collection) sends it to Scripture's.
   */
  function showGreekWord(hit, { jump = true, from = null } = {}) {
    const passage = { bookKey: hit.book, chapter: hit.chapter, verse: hit.verse };
    const at = formatPassage(passage);
    if (!at) return;
    let base = state;
    let ref = here();
    if (!kindAllowed(ref.kind, "greek")) {
      base = openPlace(state, SCRIPTURE);
      ref = SCRIPTURE;
    }
    const list = from && samePlace(ref, here()) && findTab(cur(), from) ? from : null;
    let next = list ? goToBeside(base, ref, at, list, besideRoom()) : goTo(base, ref, at);
    const p = getPlace(next, ref);
    const greek = greekTab(next, ref, at, list ? { fresh: true, after: list, forward: false } : { fresh: true });
    const id = greek.found;
    next = greek.next;
    if (id && !greek.opened && (!list || !drawnTogether(p, id, list))) next = bringForward(next, ref, id);
    const lead = jump ? leadLit(getPlace(next, ref))?.id ?? null : null;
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
   * (the reader is at the entry whose line was pressed). Where another LIT
   * tab leads, the Greek tab that follows shows that one's chapter, so this
   * asks for one at its own (`tabFor`). In a place that shows no Greek
   * (a sheet, a collection), Scripture's LIT tab goes to the chapter and its
   * Greek tab shows beside it.
   */
  function openDraftGreek(passage, litId) {
    const at = formatPassage({ ...passage, verse: null });
    const lit = findTab(cur(), litId)?.tab;
    if (!at || lit?.kind !== "lit") return;
    const said = () => announce(`Greek shows ${passageLabel({ ...passage, verse: null })}.`);
    if (!kindAllowed(here().kind, "greek")) {
      let next = goTo(openPlace(state, SCRIPTURE), SCRIPTURE, at);
      const lead = leadLit(next.scripture)?.id ?? null;
      const greek = greekTab(next, SCRIPTURE, at);
      if (!greek.found) return;
      next = showBeside(greek.next, SCRIPTURE, greek.found, lead, besideRoom(greek.next.scripture, "scripture"));
      commitJump(next, lead);
      said();
      return;
    }
    if (cur().lit !== litId || !sameChapter(passageFor(litId), passage)) setPassageOf(litId, { ...passage, verse: null });
    const greek = leadLit(cur())?.id === litId ? greekTab(state, here(), at) : tabFor("greek", { ...passage, verse: null });
    if (!greek.found) return;
    commit(showBeside(greek.next, here(), greek.found, litId, besideRoom(getPlace(greek.next))));
    said();
  }

  /**
   * "See in footnotes →" (margin-footnote.js) under a footnote a tab's
   * letter opened: the Footnotes tab at the note, the one that follows
   * first, else a new one, shown beside the tab that asked, as the Notebook
   * panel's Footnotes tab answers it beside a chapter (panel.js).
   */
  function showNoteHome(id, where, fromId) {
    const p = cur();
    const all = tabsOf(p).filter((t) => t.tab.kind === "footnotes");
    let tabId = (all.find((t) => unpinned(t.tab)) ?? all[0])?.tab.id ?? null;
    let next = state;
    if (!tabId) {
      const before = new Set(tabsOf(p).map((t) => t.tab.id));
      next = openThing(next, here(), { kind: "footnotes" }, { fresh: true });
      tabId = tabsOf(getPlace(next)).find((t) => !before.has(t.tab.id))?.tab.id ?? null;
      if (!tabId) return;
    }
    commit(showBeside(next, here(), tabId, fromId, besideRoom(getPlace(next))));
    recs.get(tabId)?.inst?.showNote?.(id, where);
  }

  // Only Scripture shows Footnotes: in another place's LIT tab the link is
  // left alone, and goes to the note in the list at its chapter's end
  // (margin-footnote.js; queued for BVJ, Phase 9d).
  document.addEventListener("lit:footnote-home", (e) => {
    const d = e.detail;
    if (e.defaultPrevented || !d?.id || !d.book || !d.chapter || !kindAllowed(here().kind, "footnotes")) return;
    // The letter that opened the footnote, still the panel's trigger while
    // the event is sent (margin-footnote.js closes it afterward).
    const trigger = currentPanel()?.trigger;
    const asker = trigger instanceof Node ? [...recs.values()].find((r) => r.box.contains(trigger)) : null;
    if (!asker) return;
    e.preventDefault();
    showNoteHome(d.id, { bookKey: d.book, chapter: Number(d.chapter) }, asker.id);
  });

  /**
   * A tab of `kind` showing `passage`'s chapter: the one that follows first
   * (`next` is the state as it is); with none, `next` has one opened in the
   * working pane, following, or pinned to the verse where its chapter isn't
   * the one the others follow (a pinned This verse, a collection's row), or
   * held at it while following is off. Its id is `found`, null where the place
   * holds no such tab.
   */
  function tabFor(kind, passage) {
    const p = cur();
    const ref = here();
    if (!kindAllowed(ref.kind, kind)) return { next: state, found: null };
    const all = tabsOf(p).filter((x) => x.tab.kind === kind && sameChapter(passageFor(x.tab.id), passage));
    const open = (all.find((x) => unpinned(x.tab)) ?? all[0])?.tab.id ?? null;
    if (open) return { next: state, found: open };
    const before = new Set(tabsOf(p).map((x) => x.tab.id));
    let next = openThing(state, ref, { kind }, { fresh: true });
    const found = tabsOf(getPlace(next)).find((x) => !before.has(x.tab.id))?.tab.id ?? null;
    if (found && !sameChapter(parsePassage(followedPassage(getPlace(next)) ?? reading), passage)) {
      next = setPinnedAt(setFollowing(next, ref, found, false), ref, found, formatPassage(passage));
    }
    return { next, found };
  }

  /** That tab, for what This verse or a collection asks for, brought forward: its id, or null. */
  function tabAt(kind, passage) {
    const { next, found } = tabFor(kind, passage);
    if (!found) return null;
    commit(next === state ? bringForward(state, here(), found) : next);
    return found;
  }

  /** A word in This verse's Greek: chosen in the Greek tab showing its chapter (`tabAt`). */
  function openGreekWord(passage, t) {
    const id = tabAt("greek", passage);
    if (id) recs.get(id)?.inst?.goToWord?.(passage, t);
  }

  /**
   * A label's "Show only Advent" in This verse or a collection, which have no
   * label filter (E255): the Notebook tab showing the bookmark's chapter
   * (`tabAt`), narrowed to the label. In the Notebook's place, which holds no
   * Notebook tab, its own list beside is narrowed.
   */
  async function showLabel(passage, labelId) {
    if (here().kind === "notebook") {
      own?.showLabel(labelId);
      return;
    }
    const id = tabAt("mine", passage);
    if (!id) return;
    if (!(await recs.get(id)?.inst?.showLabel?.(labelId))) uis[drawnPaneOf(id)]?.focusTab(id);
  }

  /** Where the followed LIT tab's way back goes (E168), for the Search tab's line. */
  const backPlace = () => {
    const p = cur();
    const lead = p ? leadLit(p) : null;
    return lead ? recs.get(lead.id)?.inst?.backPlace?.() ?? null : null;
  };

  const env = {
    store, storeError, onEdit, ctx, openGreekWord, showLabel, drafts, showPassage, showSheet, showMine, openGreekHit, backPlace,
    onGreekDraft: openDraftGreek,
    // The Notebook's place, from the Notebook tab's "All 128 in the Notebook"
    // (Phase 10); from a collection's place, with that collection beside it
    // (E304), so the whole Notebook and the collection show together.
    // A screen reader hears where it went and what came with it (E309):
    // focus lands in the Notebook's list, which says nothing of the tab.
    showNotebook: () => {
      const from = here();
      const bring = from?.kind === "collection" && from.id ? { collection: from.id } : null;
      goToPlace({ kind: "notebook" }, { focus: true, bring });
      if (bring) announce(`Notebook, with ${names.get(`collection:${bring.collection}`) ?? NAMES.collection} beside it.`);
    },
    // A record's row in the Notebook's place, from its row in the collection
    // beside (E309): brought into view and ringed. False anywhere else, or
    // where the Notebook doesn't list it.
    showInNotebook: async (id) => (here().kind === "notebook" ? (await own?.showRecord?.(id)) ?? false : false),
    // A sheet's place: its sheet, and the editor its own pane holds (null
    // until drawn), which a Collection tab beside it adds to (Phase 11e).
    // Never null in a sheet's place, editor drawn or not: a Collection tab
    // made with none is the Notebook's look-only tab (E304) for good.
    sheetHere: () => {
      const p = here();
      if (p?.kind !== "sheet" || !p.id) return null;
      return { id: p.id, editor: own?.kind === "sheet" && own.shows() === p.id ? own.editor : null };
    },
    // A collection's place, from its tab's "Open Wilderness" (ST-43).
    showCollection: (id) => goToPlace({ kind: "collection", id }, { focus: true }),
    // The page of labels, from the last line of the Notebook's Label ▾, and
    // back from it: the Notebook with only what carries one label (E338).
    showLabels: () => goToPlace(LABELS, { focus: true }),
    openLabel: (id) => {
      goToPlace({ kind: "notebook" });
      own?.showLabel(id);
    },
    // A sheet's place, from the Sheet tab's "Open “Echo study”" (ST-39).
    openSheet: (id) => goToPlace({ kind: "sheet", id }, { focus: true }),
    // Study's empty state in the Notebook tab, while the notebook holds nothing
    // (AC-01; tab-mine.js): its three ways to begin.
    firstVisit: {
      onMark: () => markFirst(),
      onSheet: () => newRecord("sheet"),
      onTour: () => tour?.start(),
    },
  };

  /**
   * "Open a chapter and mark a verse" (AC-01): Scripture, with the LIT tab
   * the others follow brought forward and focus in its passage field, its
   * words chosen, so a chapter typed there opens; a verse number in its text
   * opens the verse menu, whose Highlight, Note, and Bookmark mark it.
   */
  function markFirst() {
    if (here().kind !== "scripture") goToPlace({ kind: "scripture" });
    const lead = leadLit(cur());
    if (!lead) return;
    commit(bringForward(state, here(), lead.id));
    const field = recs.get(lead.id)?.box.querySelector(".desk-passage__field") ?? null;
    if (!field) return;
    field.focus();
    field.select();
  }

  // ---- the places (Phase 9d) ----

  /** Focus to the place on screen: Scripture's working pane's open tab, else the place's own pane. */
  function focusPlace() {
    toSpot();
    if (here().kind === "scripture") uis[drawn.working ?? 0]?.focusTab();
    else own?.focus();
  }

  /**
   * The page where a place is shown whole (BVJ, 2026-12-01: "Navigating to
   * Scripture, Sheets, or Collections from the header nav should place the
   * page at the same spot that clicking on one of those in the sidebar
   * does"): the header scrolled away and the title row at the window's
   * top, so the sidebar and the panes show to their foot (fitHeight). Going
   * to a place, and taking focus to one, go there first, at once, so focus
   * never scrolls the page itself (it gave a list's place a glide a second
   * late, and Scripture's none); an arrival by a link goes there once the
   * page is drawn (below). Back and a reload keep the browser's own place.
   */
  function toSpot() {
    const top = Math.round(root.getBoundingClientRect().top + window.scrollY);
    if (Math.abs(window.scrollY - top) >= 1) window.scrollTo({ top, behavior: "instant" });
  }

  /**
   * Go to a place (the sidebar's rows, the line's menu, a collection's
   * sheet, the undo bar's "Open collection"): it opens as the reader
   * left it, or as it "Opens with" the first time (`openPlace`), the page
   * at its spot (`toSpot`). The place on screen stays, its own pane made
   * again where it shows another record (a sheet's list) than the place's.
   * `focus` takes focus to it; `bring` is what it opens beside it
   * (`openPlace`'s: a collection beside the Notebook).
   */
  function goToPlace(ref, { focus = false, bring = null } = {}) {
    if (!ref) return;
    toSpot();
    if (samePlace(ref, state.open)) {
      if (own && ref.id && own.shows() !== ref.id) {
        ownStale = true;
        draw();
      }
    } else {
      commit(openPlace(state, ref, { ...placeCtx(ref), ...(bring ? { bring } : {}) }));
    }
    if (focus) focusPlace();
  }

  /**
   * The own pane went to a record (a sheet or collection chosen from its
   * list, a new sheet's first save) or to its list (null). A record opens
   * its own place, which keeps this pane. In a record's own place the list
   * makes the place its list's, keeping the pane (Q352): in the same history
   * entry when the record can't be shown there (gone, deleted here or in
   * another tab, an old link's, or the two-tab question's Cancel), so a
   * reload and Back show the list too; as a new entry when the reader
   * `asked` for it ("‹ All collections"). A name not yet read is read now.
   */
  function onRecord(kind, id, { asked = false } = {}) {
    if (id && !names.has(`${kind}:${id}`)) refreshRecords(0);
    if (!id) {
      const open = state.open;
      if (open.kind !== kind || !open.id) {
        drawTitle();
        return;
      }
      const list = { kind: listOf(kind) };
      if (!asked && !frozen) {
        try {
          history.replaceState(history.state, "", addressOf(list));
        } catch (_) {}
      }
      commit(openPlace(state, list, placeCtx(list)));
      // A record gone is forgotten now that its place isn't open (`forgetPlace`).
      if (!asked) refreshRecords(0);
      return;
    }
    if (samePlace({ kind, id }, state.open)) {
      drawTitle();
      return;
    }
    commit(openPlace(state, { kind, id }, placeCtx({ kind, id })));
  }

  /**
   * A shared sheet imported into the notebook (shared-sheet.js; SH-42): the
   * reader's copy opens as its sheet's place, its address taking the shared
   * one's history entry, whose sheet goes with it, so Back never offers the
   * import again (as /sheets' import replaced its address), and focus goes to
   * the copy's pane, since the Import button went with the shared one.
   */
  function onImported(id) {
    const ref = { kind: "sheet", id };
    try {
      history.replaceState(null, "", addressOf(ref));
    } catch (_) {}
    refreshRecords(0);
    commit(openPlace(state, ref, placeCtx(ref)));
    announce("Imported into your Notebook. The sheet is yours to change now.");
    focusPlace();
  }

  // Their names and memberships read again a moment after a sheet or a
  // collection changes; a kept place whose record is gone is forgotten
  // (`forgetPlace`), but the one on screen, whose own pane goes to its list
  // (`onRecord`).
  let recordsTimer = 0;
  function refreshRecords(delay = 400) {
    clearTimeout(recordsTimer);
    recordsTimer = setTimeout(async () => {
      if (!(await readRecords())) return;
      let next = state;
      for (const [kind, list] of [["sheet", state.sheets], ["collection", state.collections]]) {
        for (const e of list) {
          const ref = { kind, id: e.id };
          if (!names.has(`${kind}:${e.id}`) && !samePlace(ref, next.open)) next = forgetPlace(next, ref);
        }
      }
      if (next !== state) commit(next);
      else draw();
    }, delay);
  }
  if (store) store.subscribe(() => refreshRecords(), { kinds: ["sheet", "collection"] });

  // The undo bar's "Open collection" (collections/add-passage.js) opens
  // the collection's place here rather than its page.
  setCollectionOpener((id) => goToPlace({ kind: "collection", id }, { focus: true }));
  // And its "Open sheet" (sheets/sheet-link.js), the sheet's place.
  setSheetOpener((id) => goToPlace({ kind: "sheet", id }, { focus: true }));
  // A sheet file picked in Study ("Import sheet file," sheets/sheet-file.js;
  // SH-25) opens as a shared link does, in the shared place, its sheet in a
  // history entry of its own, so Back returns to where the reader was. Picked
  // while a shared sheet shows, the place's own pane is made again for it.
  setSharedOpener((fragment) => {
    if (frozen) return;
    const ref = { kind: "shared" };
    try {
      history.pushState({ litSharedSheet: fragment }, "", addressOf(ref));
    } catch (_) {
      return;
    }
    if (samePlace(ref, state.open)) {
      ownStale = true;
      draw();
    } else commit(openPlace(state, ref, placeCtx(ref)));
    focusPlace();
  });

  // Back and Forward between places: the address names one. Between two
  // shared sheets the place is the same and the sheet is the entry's, so its
  // own pane is made again.
  window.addEventListener("popstate", () => {
    if (frozen) return;
    const ref = parseAddress(location.pathname, location.search).place ?? SCRIPTURE;
    if (samePlace(ref, state.open)) {
      if (ref.kind === "shared") {
        ownStale = true;
        draw();
      }
      return;
    }
    popping = true;
    try {
      commit(openPlace(state, ref, placeCtx(ref)));
    } finally {
      popping = false;
    }
  });

  // ---- the keys (keyboard-shortcuts.js) ----

  // `lit:desk-search`, the one way into Search (SD-40; `/` and the header's
  // magnifier send it): in the place on screen, the Search tab holding focus,
  // else the first, comes forward, its field focused; with none, one opens in
  // the working pane (3m), beside the Notebook, a sheet, or a collection in
  // the pane beside its own, which shows; from the Trash, in Scripture
  // (`searchFromHeader`). The shared reader code only sends the event;
  // nothing of the desk is imported there. `detail` may carry words to search
  // (`q`, with the tab of results to show, `tab`, and the Greek's `exact` and
  // `prefer`), which go in the field and run (`setQuery`), and `after`, a
  // tab's id: the Search tab right after that tab, else a new one there
  // (GK-19's way in, for the Greek's "Find this word," Phase 12).
  document.addEventListener("lit:desk-search", (e) => {
    e.preventDefault();
    const d = e.detail ?? {};
    if (!kindAllowed(here().kind, "search")) commit(openPlace(state, SCRIPTURE));
    const ref = here();
    const p = cur();
    if (!p) return;
    const after = typeof d.after === "string" && findTab(p, d.after) ? d.after : null;
    let id = null;
    if (after) {
      commit(openThing(state, ref, { kind: "search" }, { after }));
      const now = cur();
      const loc = findTab(now, after);
      const next = loc ? now.panes[loc.pane].tabs[loc.index + 1] : null;
      id = next?.kind === "search" ? next.id : null;
    } else {
      const all = tabsOf(p).filter((t) => t.tab.kind === "search");
      const holding = all.find((t) => recs.get(t.tab.id)?.box.contains(document.activeElement));
      id = (holding ?? all[0])?.tab.id ?? null;
      if (id) commit(bringForward(state, ref, id));
      else {
        const before = new Set(tabsOf(p).map((t) => t.tab.id));
        commit(searchFromHeader(state));
        id = tabsOf(cur()).find((t) => !before.has(t.tab.id))?.tab.id ?? null;
      }
    }
    const inst = id ? recs.get(id)?.inst : null;
    if (!inst) return;
    if (typeof d.q === "string" && d.q.trim()) {
      inst.setQuery?.(d.q, { tab: typeof d.tab === "string" ? d.tab : null, exact: Boolean(d.exact), prefer: d.prefer ?? null });
    }
    inst.focusField?.();
  });

  // "Take the Sheets tour" at the foot of the list of sheets (E63): the tour
  // runs here, in the list's place (Phase 13, SH-40), once it is made (below),
  // and only on the page that is showing (a test boots the page again over a
  // new body, the copies before it keeping their listeners).
  document.addEventListener("desk:sheet-tour", () => {
    if (root.isConnected) sheetTour?.start();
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
    const p = cur();
    if (!p) return;
    const holding = uis.find((ui) => ui.el.contains(document.activeElement)) ?? null;
    const lead = leadLit(p);
    const leadBox = lead ? recs.get(lead.id)?.box : null;
    const leadUi = leadBox?.isConnected && !leadBox.hidden ? uis[drawnPaneOf(lead.id)] ?? null : null;
    const following = uis.filter((ui) => {
      const open = drawn.panes[uis.indexOf(ui)]?.open;
      const tab = open && findTab(p, open)?.tab;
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

  // The sidebar and the panes are always the most the window shows under
  // the title row, which stays at the window's top once the header has
  // scrolled away (desk-frame.css): the window's height less the row's. As
  // the Notebook beside a chapter is (BVJ, 2026-11-29: "always what its
  // current maximum height would be," the rest "hidden above or below the
  // screen"), their height never changes as the page scrolls: while the
  // header shows, their foot is below the window, and scrolling on to the
  // footer takes their top up under the row. Each pane keeps
  // its own scrolling, so the page scrolls from the header, the title row,
  // the sidebar (BVJ, 2026-12-01), a pane with nothing to scroll (Q423;
  // scroll-fade.js), the keyboard, or the scrollbar. It was a
  // gutter short of the window, growing as the header scrolled away (BVJ,
  // 2026-10-21 and 2026-10-22), until the panes became lines meeting the
  // row's and the footer's.
  function fitHeight() {
    const row = titleRow.el.getBoundingClientRect().height;
    const height = `${Math.max(MIN_HEIGHT, Math.round(window.innerHeight - row))}px`;
    if (body.style.height !== height) body.style.height = height;
  }
  window.addEventListener("resize", fitHeight);

  // The sidebar starts folded wherever a pane beside it would be under the
  // least a pane can be (Q448; BVJ, 2026-12-02): a window under about 530px,
  // mostly a wide one zoomed in a long way. Focus on a line that folding
  // hides goes to the icon that opens it again, which brings the line back.
  function fitSidebar() {
    const room = body.clientWidth;
    if (!room) return;
    const now = room - sidebar.openWidth() < MIN_WIDTH;
    if (now === narrow) return;
    narrow = now;
    openedNarrow = false;
    const had = sidebar.el.contains(document.activeElement) ? document.activeElement : null;
    drawFrame();
    if (had && !had.getClientRects().length) sidebar.foldButton.focus({ preventScroll: true });
  }
  window.addEventListener("resize", fitSidebar);
  // The row's height moves with its fonts loading, or a line that wraps.
  if (typeof ResizeObserver === "function") new ResizeObserver(fitHeight).observe(titleRow.el);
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

  fitSidebar();
  fitHeight();
  draw();
  // Kept as it opened: a state read from an older shape is written in this
  // one, and an address's passage stays when the address is stripped.
  save();
  // Arriving by a link (the header's Study menu, "Study John 3," a sheet's
  // address): the page at the place's spot, as the sidebar leaves it
  // (`toSpot`), unless the reader scrolled while Study loaded. A reload and
  // Back keep the browser's own place. The header's height can still move
  // as its fonts arrive.
  if (globalThis.performance?.getEntriesByType?.("navigation")?.[0]?.type === "navigate" && window.scrollY < 1) {
    toSpot();
    const landed = window.scrollY;
    document.fonts?.ready?.then(() => {
      if (Math.abs(window.scrollY - landed) < 1) toSpot();
    });
  }
  // New sheet… or New collection… by address (`?sheets&new`, and the old
  // /sheets/?new, which forwards here): the list, its templates or its
  // form open. A sheet asked to present (`&present`, and the old
  // `&view=present`): present mode once the sheet is drawn, full screen
  // waiting for the leader's first click, which a browser requires.
  if (address.start === "new") own?.startNew();
  else if (address.start === "present") own?.present();
  // A sheet opened at parts just put on it (`&part=`, /search's "Open
  // sheet"; E298): its editor brings them into view once they are drawn,
  // as it does for the Search tab's add.
  if (address.place?.kind === "sheet" && address.parts) askReveal(address.place.id, address.parts);
  // A Greek word in the address (`&greek=16.7` beside `?place=john-3:16`, the
  // link a Greek search result and a This verse word carry, greekWordHref):
  // its tab at that word. It needs the place's passage; the word's verse is
  // its own.
  const arrivalChapter = address.greek ? parsePassage(address.at) : null;
  if (arrivalChapter) {
    showGreekWord({ book: arrivalChapter.bookKey, chapter: arrivalChapter.chapter, verse: address.greek.verse, t: address.greek.t }, { jump: false });
  }
  // From here a move to another place is pushed onto the history, so Back
  // returns to the place before.
  arrived = true;

  // ---- the Study Desk tour (E24) ----

  // Started from "Start here" at the sidebar's head and in its Help, the
  // empty state's "Take the tour," or `?desk-tour` on the address (the help
  // page links to it); nothing offers it unasked (NX-18). It acts through
  // the page's own pieces and freezes the state's saving while it runs
  // (desk-tour.js).
  const freezeForTour = (on) => {
    frozen = on;
    forgetBacks();
    // Once saving is back on, the tour's own tabs' bodies go.
    if (!on) draw();
  };
  const closeMenusForTour = () => {
    sidebar.closeMenu();
    for (const ui of uis) ui.closeMenus();
    closePrintMenu({ focus: false });
  };
  tour = createDeskTour({
    canKeep: Boolean(store),
    getState: () => state,
    setState: (next) => commit(next),
    freeze: freezeForTour,
    reading,
    panesBox,
    tabBody: (id) => recs.get(id)?.box ?? null,
    sidebar: sidebar.el,
    titleRow: titleRow.el,
    helpButton: sidebar.helpButton,
    closeMenus: closeMenusForTour,
  });

  // ---- the Sheets tour (E63) ----

  // Started from the list of sheets' "Take the Sheets tour" (`desk:sheet-tour`,
  // above) or `?sheet-tour` on the address, which /sheets forwards here and
  // the help page and the Study tour's Sheets card link (that one in a new
  // tab, since a tour runs alone). It shows the list's place in a pane of its
  // own (`renew`) and puts the reader's state back at the end, saving frozen
  // meanwhile (sheets/sheet-tour.js).
  sheetTour = createSheetTour({
    canKeep: Boolean(store),
    getState: () => state,
    setState: (next) => commit(next),
    freeze: freezeForTour,
    renew: () => {
      ownStale = true;
    },
    own: () => own,
    closeMenus: closeMenusForTour,
    helpButton: sidebar.helpButton,
    passage: () => parsePassage(followedPassage(state.scripture) ?? reading) ?? startingPassage(null),
  });

  // Once the panes have settled, as the notebook tour waits for its panel.
  if (wantsTour) setTimeout(() => tour.start(), 600);
  else if (wantsSheetTour) setTimeout(() => sheetTour.start(), 600);
}

start();
