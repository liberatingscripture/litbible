// src/scripts/desk/first-stage.js
//
// The Study Desk on a reading page, stage one (Audit 3, LG3-2; BVJ,
// 2026-11-07, decision 3: load the desk lazily). desk-gate.js loads this on a
// page with a reading column. It draws the minimized Notebook's tab (and its
// stylesheet, desk-tab.css, alone), puts "Your marks" in the Display tray
// (note-settings.js, which the shell finds already started, so the tray and
// the H key need no shell; BVJ, 2026-11-07), and takes a look at the
// notebook; the rest of the desk, the shell and
// desk.css, comes only when there is something to draw on this page or the
// reader reaches for it. The rules are src/lib/desk-first-stage.mjs.
//
// The shell loads at once, with no tab drawn here, when the Notebook opens
// beside the text as the Read page's right pane (html[data-desk-panes],
// stamped before paint wherever the window holds the three panes; BVJ,
// 2026-11-29), a bookmark is following, or the address asks for a desk
// action (`loadAtOnce`). Where the window can't hold the panes the Notebook
// floats, folded to the tab drawn here, and the shell loads when:
//   - the notebook holds records this page draws (`peekNotebook`: this
//     chapter's in Chapter View, the book's in Read View; nothing elsewhere
//     while N11 is off), or can't say, or another tab writes to it;
//   - the reader presses the tab, a Notebook button (the place line's or
//     Read View's) or "Skip to the Notebook" (which the Notebook then opens
//     for, so no press is lost);
//   - the reader starts toward a menu the desk adds to: a verse number or a
//     footnote letter pressed or focused, or words selected (a head start);
//   - the chapter's Footnotes list comes within a screen of the window,
//     where every note gets its Pin button (pins.js);
//   - an event the desk answers arrives first: `lit:panel-actions`,
//     `lit:footnote-actions`, `lit:desk-command`, and `lit:footnote-home`
//     where the chapter's list is out of the flow. Each is
//     held and sent again once the shell is
//     up; a menu still open then gets its rows late, and is moved to keep its
//     place (`grownPanelShift`).
// If either stage fails to load, the page stands down as it always has.

import { standDown } from "../desk-frame.js";
import { currentPanel } from "../lit-panel.js";
import {
  CHANNEL, grownPanelShift, loadAtOnce, loadStageTwo, peekNotebook,
} from "../../lib/desk-first-stage.mjs";
import { peekLinked } from "../../lib/desk-sync-link.mjs";
import { createRail } from "./margin.js";
import { fitGlossaryTitles } from "./glossary-titles.js";
import { addTabStyle, notebookTab } from "./notebook-tab.js";
import { initNoteSettings } from "./note-settings.js";

const root = document.documentElement;
const readSession = (k) => {
  try { return sessionStorage.getItem(k); } catch (_) { return null; }
};

// Where this page's records are drawn, read as page.js reads it (which this
// file doesn't import, to stay small): a Chapter View chapter, or Read View's
// book, or null (an intro, an article, the glossary).
function drawnHere() {
  const article = document.querySelector("article.chapter[data-last-read-book]");
  const chapter = Number(article?.dataset.lastReadChapter);
  if (article?.dataset.lastReadBook && chapter && document.querySelector(".chapter-paragraphs")) {
    return { bookKey: article.dataset.lastReadBook, chapter };
  }
  const rm = document.querySelector("[data-rm-root]");
  if (rm?.dataset.rmBook && rm.querySelector("[data-rm-text]")) return { bookKey: rm.dataset.rmBook };
  return null;
}

/**
 * A browser linked to an account syncs its notebook on a reading page too,
 * before the shell and without it (the plan's step 4g): what another device
 * wrote arrives, and what waits here goes out. One look at the notebook's
 * link, which never creates the notebook; with no link, which is every reader
 * until the account pages exist, nothing more is loaded. Where the shell is
 * loading anyway, its store does this itself (store.js).
 */
function beginSync() {
  if (!globalThis.indexedDB) return;
  peekLinked({ idb: indexedDB })
    .then((linked) => (linked ? import("./sync/start.js").then((m) => m.startSyncAlone()) : null))
    .catch((err) => console.error("Study Desk: syncing didn’t start", err));
}

/**
 * Run the first stage. Resolves once the tab is drawn and the listeners are
 * on; a throw stands the page down (desk-gate.js).
 * @param {{ importShell?: () => Promise<object> }} [options]
 */
export async function start({ importShell = () => import("./shell.js") } = {}) {
  addTabStyle();
  // First, so the glossary's headings settle as early as they can.
  if (document.querySelector(".glossary-entries")) fitGlossaryTitles();
  // The settings onto <html>, the Display tray's Notebook switches, and H.
  initNoteSettings();

  const where = drawnHere();
  const panes = root.hasAttribute("data-desk-panes");
  const now = loadAtOnce({ panes, session: readSession, params: new URL(window.location.href).searchParams });
  if (now) {
    await loadStageTwo(importShell, { stand: standDown });
    return;
  }
  const leave = { rail: null, skip: null, teardown: () => {} };
  try {
    await drawAndWait({ where, importShell, leave });
  } catch (err) {
    // Gone before the page stands down (desk-gate.js), or the rail would
    // place itself again on the next resize.
    leave.teardown();
    leave.rail?.destroy();
    leave.skip?.remove();
    throw err;
  }
}

async function drawAndWait({ where, importShell, leave }) {
  /* ── The tab ─────────────────────────────────────────────────────── */

  // A stand-in for the panel, which the rail needs and never shows: the tab
  // is all this stage draws.
  const stub = document.createElement("aside");
  stub.id = "deskPanel";
  stub.className = "desk-panel";
  stub.hidden = true;
  const tab = notebookTab();
  // What the rail says of each placement, heard once the shell can be asked
  // for (below).
  let onPlace = () => {};
  const rail = createRail(stub, tab, (s) => onPlace(s), { widths: false });
  leave.rail = rail;
  // Always open on a chapter's page (BVJ, 2026-11-29); floating, the rail
  // folds it to the tab by itself.
  rail.show();

  // A way in for a keyboard reader, as panel.js adds (NB-4).
  const skip = document.createElement("a");
  skip.href = "#deskPanel";
  skip.className = "skip-link";
  // So the page-text readers pass it over, as panel.js's link is marked.
  skip.setAttribute("data-desk-skip", "");
  skip.textContent = "Skip to the Notebook";
  const firstSkip = document.querySelector("a.skip-link");
  if (firstSkip) firstSkip.after(skip);
  else document.body.prepend(skip);
  leave.skip = skip;
  // And the sync, for a browser linked to an account.
  beginSync();

  /* ── Loading stage two ───────────────────────────────────────────── */

  let loading = null;
  let up = false;
  let openFrom = undefined; // a press to open the Notebook for: an element, or null
  const held = [];
  let hadFocus = false;
  const listeners = [];
  const on = (target, type, fn, opts) => {
    target.addEventListener(type, fn, opts);
    listeners.push(() => target.removeEventListener(type, fn, opts));
  };
  let channel = null;

  function teardown() {
    for (const off of listeners.splice(0)) off();
    try { channel?.close(); } catch (_) {}
    channel = null;
  }
  leave.teardown = teardown;

  // Called by the shell just before the panel draws its own tab.
  function handOver() {
    hadFocus = tab === document.activeElement || skip === document.activeElement;
    teardown();
    rail.destroy();
    skip.remove();
  }

  function want() {
    if (loading) return loading;
    loading = loadStageTwo(importShell, {
      handOver,
      stand: () => {
        const focused = tab === document.activeElement || skip === document.activeElement;
        teardown();
        rail.destroy();
        skip.remove();
        standDown();
        held.length = 0;
        // The pressed tab is gone: focus goes to the page's text, not <body> (NB6-2).
        const main = focused && document.getElementById("main-content");
        if (main) {
          if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
          main.focus({ preventScroll: true });
        }
      },
    }).then((api) => {
      up = true;
      busy?.removeAttribute("aria-busy");
      if (!api) return;
      const { panel } = api;
      if (openFrom !== undefined) panel.open(openFrom);
      else if (hadFocus) document.querySelector(".desk-tab")?.focus({ preventScroll: true });
      for (const e of held.splice(0)) replay(e);
    });
    return loading;
  }

  // The reader asked for the Notebook: open it once it is here.
  let busy = null;
  function openWhenUp(from, trigger) {
    openFrom = from;
    busy = trigger;
    trigger.setAttribute("aria-busy", "true");
    want();
  }

  /** Send a held event again, now that the shell listens. */
  function replay({ type, detail }) {
    const panelOf = type === "lit:panel-actions" || type === "lit:footnote-actions";
    if (!panelOf) {
      document.dispatchEvent(new CustomEvent(type, { detail, cancelable: true }));
      return;
    }
    // Only into the menu still open: one closed or replaced since needs no rows.
    const open = currentPanel();
    if (!open || open.el !== detail?.panel) return;
    const el = detail.panel;
    const before = el.getBoundingClientRect();
    const trigger = open.trigger?.getBoundingClientRect?.() ?? null;
    document.dispatchEvent(new CustomEvent(type, { detail }));
    if (el.classList.contains("lit-panel--sheet")) return;
    const dy = grownPanelShift({ before, after: el.getBoundingClientRect(), trigger, viewport: window.innerHeight });
    if (dy) el.style.top = `${(parseFloat(el.style.top) || 0) + dy}px`;
  }

  /* ── What brings it ──────────────────────────────────────────────── */

  on(tab, "click", (e) => {
    e.stopPropagation();
    openWhenUp(null, tab);
  });
  on(skip, "click", (e) => {
    e.preventDefault();
    openWhenUp(null, tab);
  });
  // The Notebook buttons: the place line's and Read View's (the header's
  // Study is a link to /desk).
  for (const t of document.querySelectorAll("button[data-desk-toggle]")) {
    on(t, "click", (e) => {
      e.stopPropagation();
      openWhenUp(t, t);
    });
  }
  // A head start: the pointer on its way to the tab.
  on(tab, "pointerenter", () => want());
  // The panes hold (the window widened, or the first placement found room
  // the first paint didn't): the Notebook is then the Read page's right
  // pane, open beside the text, which only the shell draws (BVJ,
  // 2026-11-29).
  onPlace = (s) => {
    if (!s.floating) want();
  };
  if (!rail.state().floating) want();

  // Toward a menu the desk adds a row to (a head start; the events below are
  // the guarantee). Only where the desk adds one: Chapter View and Read View.
  if (where) {
    const toward = (e) => {
      if (e.target instanceof Element && e.target.closest("sup.vn, .fn-ref a")) want();
    };
    on(document, "pointerdown", toward, true);
    on(document, "focusin", toward);
    on(document, "selectionchange", () => {
      const sel = document.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return;
      const node = sel.getRangeAt(0).commonAncestorContainer;
      const el = node instanceof Element ? node : node.parentElement;
      if (el?.closest(".chapter-paragraphs, [data-rm-text]")) want();
    });
  }

  // The Footnotes list, where the shell puts a Pin on every note (pins.js):
  // loaded as the list nears the window, a screen ahead, so the buttons are
  // there when the reader arrives by scrolling, "See in footnotes," or a link
  // to a note. Nothing else says the reader is headed there.
  const notes = where?.chapter ? document.querySelector(".footnotes-wrap ol.footnotes") : null;
  if (notes && typeof IntersectionObserver === "function") {
    const near = new IntersectionObserver(
      (entries) => {
        if (entries.some((en) => en.isIntersecting)) want();
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(notes);
    listeners.push(() => near.disconnect());
  }

  // Events the shell answers, held until it does.
  const hold = (type, { ifHere = () => true } = {}) =>
    on(document, type, (e) => {
      if (up || !ifHere(e.detail)) return;
      held.push({ type, detail: e.detail });
      want();
    });
  // The verse menu and the selection panel: "My Notebook" (actions.js), in
  // Chapter View and Read View only (the glossary's row is N11's, off).
  hold("lit:panel-actions", { ifHere: (d) => Boolean(where) && (d?.view === "study" || d?.view === "read") });
  // A footnote's Pin (pins.js), on a chapter.
  hold("lit:footnote-actions", { ifHere: () => Boolean(where?.chapter) });
  hold("lit:desk-command");
  // A footnote's "In the footnotes ↓" (margin-footnote.js, WB-21): where the
  // chapter's list is out of the flow, the shell opens the Notebook's
  // Footnotes tab at the note (panel.js). Taken here, so the footnote closes
  // as it would, and sent again once the shell is up. Where the list is in
  // the flow, the link goes there itself and nothing waits.
  if (where?.chapter) {
    on(document, "lit:footnote-home", (e) => {
      if (up || e.defaultPrevented || !e.detail?.id) return;
      const li = document.getElementById(e.detail.id);
      if (!li || li.getClientRects().length > 0) return;
      e.preventDefault();
      held.push({ type: e.type, detail: e.detail });
      want();
    });
  }

  /* ── The look at the notebook ────────────────────────────────────── */

  if (!globalThis.indexedDB) {
    // As the shell would say: the search box's commands leave out what needs
    // a notebook (BA34). Nothing kept, nothing to draw.
    root.setAttribute("data-desk-no-notebook", "");
    return;
  }
  const look = () =>
    peekNotebook({ idb: indexedDB, KeyRange: IDBKeyRange, where }).then((found) => {
      if (found !== false) want();
    });
  // Another tab's write may be one this page draws, and a page back from the
  // back-forward cache heard none of them.
  if (where && typeof BroadcastChannel === "function") {
    channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = () => {
      if (!loading) look();
    };
  }
  if (where) on(window, "pageshow", (e) => { if (e.persisted && !loading) look(); });
  await look();
}
