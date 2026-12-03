// src/scripts/desk/desk-tour.js
//
// The Study tour (STUDY-DESK-FIXES.md E24; BVJ, 2026-11-02): a tour of
// Study's Scripture (/study) itself, apart from the notebook tour (tour.js),
// which stays on the chapter pages. Its cards (`DESK_TOUR_STEPS`,
// desk-first-use.mjs) come in two parts, what is in Study and Study's
// commands, run by the same card as the notebook's (tour-runner.js), each
// beside the thing it is about.
//
// **It leaves nothing behind, and writes nothing while it runs** (BVJ, 2026-11-02:
// "make sure everything is in the default layout, then begin the
// demonstration. At the end of the tour, it should put everything back the way
// it found it"). It starts by showing the panes a new reader starts with
// (`openingPlace`, its tabs numbered past the reader's, so the page puts the
// reader's own aside rather than taking one for the tour's) and ends by
// putting the reader's own back; between, every change it makes is the page's
// own `commit`. What keeps that from reaching storage is `freeze(true)`:
// desk-page.js writes nothing while it is on, so a reload or a closed tab
// mid-tour leaves `lit-desk-layout` exactly as it was (BA33's trap, which the
// notebook tour avoids by opening things with `remember: false`). Nothing else
// is written either: the steps press no record-keeping control, and
// `data-desk-tour` keeps Continue reading and a moving bookmark from recording
// the places it passes.
//
// Featherboa's Phase 9b took out the cards whose subject went with the tree
// of split panes (Stay here, New sheet's chooser, Add pane, Layout). Since
// Phase 9c the Sheets and Collections cards point at the sidebar's rows (a
// recent sheet or collection opens its place here, and "All" its list), and
// the commands card at the title row, the icon that folds the sidebar, and
// the sidebar's foot; Phase 13 made
// the cards' words Study's (desk-first-use.mjs).
//
// The tour is started by the reader, and nothing offers it unasked (NX-18;
// Phase 13b took away the window that did): "Start here" at the sidebar's
// head until the tour is taken, and in its Help always; the empty state's
// "Take the tour" while the notebook holds nothing (AC-01); and `?desk-tour`
// on /study's address (the help page links to it).
//
// "Seen" is its own list, `lit-desk-page-tour` (first-use.js), in the notebook
// tour's shape, so finishing one tour says nothing about the others. The
// Sheets tour runs on this page too, in the list of sheets
// (sheets/sheet-tour.js), with its own list.

import {
  DESK_TOUR_PARTS, DESK_TOUR_STEPS, HELP_HREF, SHEET_TOUR_LINK, TOUR_LINK, parseTourState, planTour, withSeen,
} from "../../lib/desk-first-use.mjs";
import { FOLLOWERS, followedPassage, isFollowing, leadLit, openingPlace, tabsOf } from "../../lib/desk-study.mjs";
import { closePanel, currentPanel } from "../lit-panel.js";
import { getDeskTourRaw, saveDeskTourList } from "./first-use.js";
import { createTourRunner, waitFor } from "./tour-runner.js";

/** Whether a tour is running on this page (the runner sets it). */
const touring = () => document.documentElement.hasAttribute("data-desk-tour");
/**
 * A card's link, each in a new tab, since one tour runs at a time: Notes' to
 * the notebook tour, Sheets' to the Sheets tour (in Study's list of sheets),
 * and Collections' to the help page's "How collections work" (it has no
 * tour).
 */
const MORE_LINKS = { mine: TOUR_LINK, sheets: SHEET_TOUR_LINK, collections: `${HELP_HREF}#collections` };
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));

/**
 * The element `find` gives once its size and place have held for three frames
 * (or after `ms`), so a card isn't placed beside a panel still growing.
 */
async function settled(find, ms = 600) {
  const end = performance.now() + ms;
  let last = "";
  let still = 0;
  for (;;) {
    await frame();
    const el = find();
    const r = el?.getBoundingClientRect();
    const now = r ? `${r.top},${r.height}` : "";
    still = now === last ? still + 1 : 0;
    last = now;
    if ((el && still >= 3) || performance.now() > end) return el;
  }
}

/**
 * @param {{ canKeep: boolean, getState: () => object, setState: (next: object) => void,
 *   freeze: (on: boolean) => void, reading: string, panesBox: HTMLElement,
 *   tabBody: (tabId: string) => HTMLElement | null,
 *   sidebar: HTMLElement, titleRow: HTMLElement, helpButton: HTMLElement,
 *   closeMenus?: () => void }} api
 *   The page's own pieces, so the tour acts through the same code a reader's
 *   clicks do. `setState` is the page's `commit`; `freeze` stops its saving;
 *   `reading` is where a new reader's LIT starts; `tabBody` a tab's body;
 *   `sidebar` and `titleRow` are Study's frame (sidebar.js, title-row.js),
 *   whose parts carry `data-tour` names; `helpButton` is where focus comes
 *   back to; `closeMenus` puts away every menu the page has open.
 */
export function createDeskTour(api) {
  const runner = createTourRunner();
  let state = null; // { mine: the reader's state, base: the one the tour runs on }

  const scripture = () => api.getState().scripture;

  /** A tab of the row as drawn, or the "N more" it is folded into. A tab's id is "t" and a number. */
  function tabEl(id) {
    const tab = /^t\d+$/.test(id) ? api.panesBox.querySelector(`.desk-tabrow__tab[data-tab="${id}"]`) : null;
    if (!tab) return null;
    return tab.hidden ? tab.closest(".desk-tabrow")?.querySelector(".desk-tabrow__fold") ?? null : tab;
  }

  /** A sidebar's place by its key ("sheets", "collections"): its `data-tour` name. */
  const place = (key) => api.sidebar.querySelector(`[data-tour="place-${key}"]`);

  // A verse number the reader can see in a LIT tab's text (a hidden one is a
  // 1px box), or null while its chapter is still coming.
  function verseInView(body) {
    const box = body.getBoundingClientRect();
    return (
      Array.from(body.querySelectorAll("sup.vn")).find((n) => {
        const r = n.getBoundingClientRect();
        return r.width > 2 && r.top >= box.top + 8 && r.bottom <= box.bottom - 8;
      }) ?? null
    );
  }

  /* ── What the steps do ────────────────────────────────────────── */

  const STEPS = {
    async panes() {
      // The card sits beside a tab, not a whole row, which in a narrow
      // window is wider than half the screen and would send the card aside.
      const rows = Array.from(api.panesBox.querySelectorAll(".desk-tabrow__tabs"));
      const first = rows[0]?.querySelector(".desk-tabrow__tab:not([hidden])") ?? null;
      return first ? { el: first, marks: rows } : null;
    },

    async mine() {
      const notes = tabsOf(scripture()).find((t) => t.tab.kind === "mine");
      const tab = notes ? tabEl(notes.tab.id) : null;
      return tab ? { el: tab, marks: [tab] } : null;
    },

    // The LIT tab the others follow, and the tabs following it.
    async sync() {
      const p = scripture();
      const lead = leadLit(p);
      const lit = lead ? tabEl(lead.id) : null;
      const followers = tabsOf(p)
        .filter((t) => FOLLOWERS.includes(t.tab.kind) && isFollowing(t.tab))
        .map((t) => tabEl(t.tab.id))
        .filter((t, i, all) => t && all.indexOf(t) === i);
      const marks = [lit, ...followers].filter(Boolean);
      return marks.length ? { el: marks[0], marks } : null;
    },

    // The sidebar's Sheets, the list of sheets' place (E59).
    async sheets() {
      const row = place("sheets");
      return row ? { el: row, marks: [row] } : null;
    },

    // The sidebar's Collections, which opens the Collections page (D13).
    async collections() {
      const row = place("collections");
      return row ? { el: row, marks: [row] } : null;
    },

    // The LIT tab's verse menu, opened as a reader opens it, with its "Add to
    // collection" row marked. Nothing in it is pressed, so nothing is added,
    // and undoing the step closes it.
    async collect({ live = () => true } = {}) {
      const lead = leadLit(scripture());
      const body = lead ? api.tabBody(lead.id) : null;
      if (!body || body.hidden) return null;
      const number = await waitFor(() => verseInView(body));
      if (!number || !live()) return null;
      closePanel();
      number.click();
      runner.later(() => closePanel());
      // Study fills in its actions as the menu opens (Highlight, Note,
      // Bookmark, and its rows; desk/actions.js), and the menu moves up to
      // keep them in the window (lit-panel.js), so the card is placed once it
      // has settled.
      const menu = await settled(() => currentPanel()?.el ?? null);
      if (!live()) return null;
      if (!menu) return { el: number, marks: [number] };
      const row = Array.from(menu.querySelectorAll(".lit-flyout__trigger")).find((b) =>
        b.textContent.trim().startsWith("Add to collection"),
      );
      // In a window too short for the whole menu, it scrolls to show the row.
      row?.scrollIntoView({ block: "nearest", behavior: "instant" });
      return { el: menu, side: "right", marks: row ? [row] : [] };
    },

    // The title row under the header (Phase 9c), the icon that folds the
    // sidebar (E257), and the sidebar's foot, with New… and Help.
    async title() {
      const fold = api.sidebar.querySelector('[data-tour="fold"]');
      const foot = api.sidebar.querySelector(".desk-side__foot");
      return { el: api.titleRow, marks: [api.titleRow, fold, foot].filter(Boolean) };
    },
  };

  /* ── Starting and ending ──────────────────────────────────────── */

  function start({ only = null } = {}) {
    if (runner.running() || touring()) return;
    const mine = api.getState();
    const passage = followedPassage(mine.scripture) ?? api.reading;
    const base = {
      ...mine,
      open: { kind: "scripture" },
      scripture: openingPlace("scripture", null, { passage, seq: mine.scripture.seq }),
    };
    const steps = planTour({
      available: new Set(DESK_TOUR_STEPS.map((s) => s.id)), only, canKeep: api.canKeep, steps: DESK_TOUR_STEPS, parts: DESK_TOUR_PARTS,
    });
    if (!steps.length) return;

    // Seen from the moment it starts, so ending early is the same as ending.
    saveDeskTourList(withSeen(parseTourState(getDeskTourRaw(), DESK_TOUR_STEPS).list, DESK_TOUR_STEPS.map((s) => s.id)));
    state = { mine, base };
    api.closeMenus?.();
    api.freeze(true);
    api.setState(base);
    runner.start({
      steps,
      act: (step, o) => STEPS[step.id]?.(o) ?? null,
      more: (step) => (step.more && MORE_LINKS[step.id] ? { href: MORE_LINKS[step.id], text: step.more, external: true } : null),
      returnTo: api.helpButton,
      // The reader's own panes back, then saving on again.
      finish: () => {
        try {
          api.setState(state.mine);
        } finally {
          api.freeze(false);
        }
      },
    });
  }

  return { start, running: runner.running };
}
