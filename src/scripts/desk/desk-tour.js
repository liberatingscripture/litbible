// src/scripts/desk/desk-tour.js
//
// The Study Desk tour (STUDY-DESK-FIXES.md E24; BVJ, 2026-11-02): a tour of /desk
// itself, apart from the notebook tour (tour.js), which stays on the chapter
// pages. Its cards (`DESK_TOUR_STEPS`, desk-first-use.mjs) come in two parts,
// what is on the desk and the commands that change it, run by the same card
// as the notebook's (tour-runner.js), each beside the thing it is about.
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
// of split panes (Stay here, New sheet's chooser, Add pane, Layout), and the
// Sheets and Collections cards point at the command row's links, since both
// open on their own pages until Phase 9d. Phase 13 rewrites the tour.
//
// The tour is started by the reader: "Take the tour" in the page's title menu,
// `?desk-tour` on /desk's address (the help page links to it), or "Take the
// tour now" in the offer. The offer is a window (float-window.js, as the
// notebook's) the first time /desk opens; "Remind me later", the ×, Escape, or
// leaving all mean the same, and leave a quiet line at the top of the title
// menu (`lineWanted`) until the tour is taken or the reader says "Not now."
// "Don't show this again" is `never`, which also ends the offers of new steps.
//
// "Seen" is its own list, `lit-desk-page-tour` (first-use.js), in the notebook
// tour's shape, so finishing one tour says nothing about the others. The
// Sheets tour runs on the Sheets page (sheets/sheet-tour.js), where /desk's
// `?sheet-tour` forwards.

import {
  DESK_TOUR_PARTS, DESK_TOUR_STEPS, HELP_HREF, SHEET_TOUR_PAGE_LINK, TOUR_LINK, localDay, parseTourState, planTour,
  tourOffer, withLater, withNever, withOffered, withSeen,
} from "../../lib/desk-first-use.mjs";
import { FOLLOWERS, followedPassage, isFollowing, leadLit, openingPlace, tabsOf } from "../../lib/desk-study.mjs";
import { createFloatWindow } from "../float-window.js";
import { closePanel, currentPanel } from "../lit-panel.js";
import { getDeskTourRaw, saveDeskTourList } from "./first-use.js";
import { createTourRunner, waitFor } from "./tour-runner.js";

const el = (tag, className, text) => {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
};
const today = () => localDay(new Date());
/** Whether a tour is running on this page (the runner sets it). */
const touring = () => document.documentElement.hasAttribute("data-desk-tour");
/**
 * A card's link: Notes' to the notebook tour, Sheets' to the Sheets tour (on
 * the Sheets page), and Collections' to the help page's "How collections
 * work" (it has no tour).
 */
const MORE_LINKS = { mine: TOUR_LINK, sheets: SHEET_TOUR_PAGE_LINK, collections: `${HELP_HREF}#collections` };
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
 *   titleButton: HTMLElement, titleMenu: HTMLElement, commandRow: HTMLElement,
 *   openTitleMenu: () => void, closeTitleMenu: (o?: object) => void, closePrintMenu?: () => void,
 *   onLineChange?: () => void }} api
 *   The page's own pieces, so the tour acts through the same code a reader's
 *   clicks do. `setState` is the page's `commit`; `freeze` stops its saving;
 *   `reading` is where a new reader's LIT starts; `tabBody` a tab's body.
 */
export function createDeskTour(api) {
  const runner = createTourRunner();
  let state = null; // { mine: the reader's state, base: the one the tour runs on }

  const room = () => api.panesBox.getBoundingClientRect();
  const scripture = () => api.getState().scripture;

  /** A tab of the row as drawn, or the "N more" it is folded into. A tab's id is "t" and a number. */
  function tabEl(id) {
    const tab = /^t\d+$/.test(id) ? api.panesBox.querySelector(`.desk-tabrow__tab[data-tab="${id}"]`) : null;
    if (!tab) return null;
    return tab.hidden ? tab.closest(".desk-tabrow")?.querySelector(".desk-tabrow__fold") ?? null : tab;
  }

  /** A command row link to `path`'s page (New sheet…, New collection…). */
  const commandLink = (path) => api.commandRow.querySelector(`a[href^="${path}"]`);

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

    // New sheet… under the header, which opens the Sheets page (E59).
    async sheets() {
      const link = commandLink("/sheets/");
      return link ? { el: link, marks: [link] } : null;
    },

    // New collection… under the header, which opens the Collections page (D13).
    async collections() {
      const link = commandLink("/collections/");
      return link ? { el: link, marks: [link] } : null;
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

    // The command row under the header (E68), and the title button that
    // holds the rest.
    async title() {
      return { el: api.commandRow, marks: [api.commandRow, api.titleButton] };
    },
  };

  /* ── Starting and ending ──────────────────────────────────────── */

  function start({ only = null } = {}) {
    if (runner.running() || touring()) return;
    offerWin.close("take");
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
    api.onLineChange?.();
    state = { mine, base };
    api.closeTitleMenu({ focus: false });
    api.closePrintMenu?.();
    api.freeze(true);
    api.setState(base);
    runner.start({
      steps,
      act: (step, o) => STEPS[step.id]?.(o) ?? null,
      more: (step) => (step.more && MORE_LINKS[step.id] ? { href: MORE_LINKS[step.id], text: step.more, external: true } : null),
      returnTo: api.titleButton,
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

  /* ── The offer ────────────────────────────────────────────────── */

  const offerWin = createFloatWindow({
    heading: "Study Desk tour",
    title: "Take a short tour of the Study Desk?",
    className: "desk-offer",
    attrs: { "data-desk-dock": "" },
    place: placeOffer,
    onClose: () => {
      offer = null;
      api.onLineChange?.();
    },
  });
  const offerText = el("p", "desk-offer__lead");
  const offerRow = el("div", "desk-offer__row");
  const yes = el("button", "desk-offer__go", "Take the tour now");
  yes.type = "button";
  const later_ = el("button", "desk-offer__later", "Remind me later");
  later_.type = "button";
  const never = el("button", "desk-offer__never", "Don’t show this again");
  never.type = "button";
  offerRow.append(yes, later_);
  offerWin.body.append(offerText, offerRow, never);

  let offer = null; // { kind, ids } while the offer is up

  /** The offer is made when /desk has opened and nothing is in the way. */
  function maybeOffer() {
    if (offer || runner.running() || touring()) return;
    const o = tourOffer(getDeskTourRaw(), { today: today(), steps: DESK_TOUR_STEPS });
    if (!o.kind) return;
    // Until it's answered, an offer shown counts as "remind me later," so
    // leaving it, or going on to the next page, never brings it straight back.
    saveDeskTourList(withLater(o.list, today()));
    offer = o;
    offerWin.title.textContent = o.kind === "first" ? "Take a short tour of the Study Desk?" : "There’s something new in the tour.";
    offerText.textContent =
      o.kind === "first"
        ? "It takes a minute and shows you the panes and their tabs, sheets, collections, and the commands. Nothing it does is saved."
        : "Want a look at what’s new?";
    yes.textContent = o.kind === "first" ? "Take the tour now" : "Show me what’s new";
    offerWin.show();
    api.onLineChange?.();
  }

  // At the bottom right of the panes, clear of every pane's row of tabs
  // (E73: at the top right it covered a pane's controls).
  function placeOffer(w) {
    const GAP = 16;
    const width = Math.min(300, innerWidth - 2 * GAP);
    w.style.width = `${width}px`; // first, since its height follows from it
    const box = room();
    const bottom = Math.min(innerHeight, box.bottom) - GAP;
    const top = Math.max(GAP, box.top + GAP, bottom - w.offsetHeight);
    w.style.left = `${innerWidth - width - GAP}px`;
    w.style.top = `${top}px`;
  }

  yes.addEventListener("click", () => {
    const o = offer;
    offerWin.close("take");
    const { list } = parseTourState(getDeskTourRaw(), DESK_TOUR_STEPS);
    saveDeskTourList(o?.kind === "new" ? withOffered(list, o.ids) : withOffered(list));
    start({ only: o?.kind === "new" ? o.ids : null });
  });
  later_.addEventListener("click", () => offerWin.close("later"));
  never.addEventListener("click", () => {
    saveDeskTourList(withNever(parseTourState(getDeskTourRaw(), DESK_TOUR_STEPS).list));
    offerWin.close("never");
  });

  /* ── The quiet line in the title menu ─────────────────────────── */

  /**
   * Whether the title menu carries its line: there is a tour to offer (never
   * taken, or with steps the reader hasn't seen), the reader hasn't said "Not
   * now" or "Don't show this again," and the offer isn't on the screen.
   */
  const lineWanted = () =>
    !offer && !runner.running() && Boolean(tourOffer(getDeskTourRaw(), { steps: DESK_TOUR_STEPS }).kind);

  /** "Not now": the same as "Don't show this again." */
  function declineLine() {
    saveDeskTourList(withNever(parseTourState(getDeskTourRaw(), DESK_TOUR_STEPS).list));
    api.onLineChange?.();
  }

  return { start, maybeOffer, lineWanted, declineLine, running: runner.running, offering: () => Boolean(offer) };
}
