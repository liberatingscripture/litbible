// src/scripts/desk/sheets/sheet-tour.js
//
// The Sheets tour (STUDY-DESK-FIXES.md E63; BVJ, 2026-11-09: "I think a third
// tour for Sheets is warranted, though it will likely be shorter"). Eight
// cards in two parts, making a sheet and then using one (`SHEET_TOUR_STEPS`,
// desk-first-use.mjs), run by the card the other two tours use
// (tour-runner.js), each beside the thing it is about and showing it: the
// list of sheets, the templates, a sheet's parts, where a passage comes from,
// a passage's blanks and footnotes, the row that adds the rest, then
// printing, sharing, and presenting.
//
// **It runs in Study, in the place of the list of sheets** (Featherboa's
// Phase 13; SH-40). It ran on the Sheets page from Phase 9b until then, and
// that page's own list and editor, which only the tour still showed, went
// with it. desk-page.js makes it from the page's own pieces (the `api`,
// below), as it makes the Study tour, and starts it from the list's "Take the
// Sheets tour" (`desk:sheet-tour`) and from `?sheet-tour` on the address,
// which /sheets forwards there. Nothing offers it unasked (NX-18).
//
// **It leaves nothing behind and writes nothing**, the Study tour's way (BVJ,
// 2026-11-02): it notes the reader's state, freezes the page's saving
// (desk-page.js's `frozen`, so a reload mid-tour finds `lit-desk-layout` as
// it was), and shows the list of sheets in a pane made for the tour
// (`renew`); at the end it commits the reader's state back, in a pane made
// again, and saving comes back on. The tour's sheet is the editor's example
// mode (`setExample` in sheet-editor.js): a new sheet started there is
// changed in memory and never written, not by its first change and not by
// anything that would write a new sheet first (the sheet's row: Print…,
// Share…, Present, More's lines), and it goes with the tour's pane. A sheet
// the reader opens from the list meanwhile is theirs and saves as usual; the
// next step brings the list back in a new pane. All the tour stores is its
// seen list (`lit-desk-sheet-tour`), through first-use.js.
//
// **Every step stands on its own**, so Back, "Skip this part," and a run of
// some steps alone each find what they need: `editor()` brings the list's
// place back wherever the reader has gone, `ensureSheet` starts the tour's
// sheet where the editor shows anything else (a template the reader picks
// meanwhile, unwritten, becomes the tour's sheet), and `ensurePassage` adds
// its passage where the sheet has none. A step's `later` undoes only what it
// opened (the templates, a part chosen, a passage's Blanks), never the sheet,
// which the end drops.
//
// The api, desk-page.js's:
//   canKeep        a notebook to keep sheets in; with none, no tour
//   getState()     the page's state; `setState(next)` is its `commit`
//   freeze(on)     the page's saving off (true), or on again (false)
//   renew()        the next draw makes the place's own pane again
//   own()          the place's own pane (place-pane.js), or null
//   closeMenus()   every menu the page has open, put away
//   helpButton     where focus goes at the end when nothing nearer shows
//   passage()      the passage the tour adds, { bookKey, chapter, verse }

import { SHEET_TOUR_PARTS, SHEET_TOUR_STEPS, parseTourState, planTour, withSeen } from "../../../lib/desk-first-use.mjs";
import { passageFromVerses } from "../../../lib/desk-sheet-passages.mjs";
import { verseCount } from "../../../data/verse-counts.js";
import { loadChapterPage } from "../chapter-page.js";
import { getSheetTourRaw, saveSheetTourList } from "../first-use.js";
import { createTourRunner, waitFor } from "../tour-runner.js";

/** The template the tour's sheet starts from. */
const TEMPLATE = "bible-study";
/** How long a passage's blanks may take to be drawn: its chapter is fetched first. */
const PASSAGE_WAIT = 3000;
/** The place of the list of sheets (desk-study.mjs's `LISTS`). */
const LIST = Object.freeze({ kind: "sheet-list" });

/** Whether a tour is running on this page (the runner sets it). */
const touring = () => document.documentElement.hasAttribute("data-desk-tour");
/** Whether an element is drawn at all (a `hidden` one, or one inside one, isn't). */
const drawn = (el) => Boolean(el?.isConnected && el.getClientRects().length);

/**
 * Brings `target` into view in the nearest box that scrolls it (the sheet's
 * desk, the list's pane), never the window, which the runner puts back only
 * at the end.
 */
function bring(target) {
  if (!target?.isConnected) return;
  let box = target.parentElement;
  while (box && box !== document.body) {
    if (box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY)) break;
    box = box.parentElement;
  }
  if (!box || box === document.body) return;
  const PAD = 12;
  const b = box.getBoundingClientRect();
  const r = target.getBoundingClientRect();
  if (r.top < b.top + PAD || r.height > b.height - 2 * PAD) box.scrollTop += r.top - b.top - PAD;
  else if (r.bottom > b.bottom - PAD) box.scrollTop += r.bottom - b.bottom + PAD;
}

/** One of the sheet's row's commands (sheet-row.js), by its words. */
const rowButton = (ed, words) =>
  Array.from(ed.el.querySelectorAll(".desk-sheet__top-end button")).find((b) => b.textContent.trim() === words) ?? null;

/**
 * @param {object} api The page's own pieces (this file's header), so the tour
 *   acts through the same code a reader's presses do.
 * @returns {{ start: (options?: { only?: string[] | null }) => void, running: () => boolean }}
 */
export function createSheetTour(api) {
  const runner = createTourRunner();
  let state = null; // { mine: the reader's state, sheetId: the tour's sheet } while it runs

  const later = (fn) => runner.later(fn);

  /** The editor in the list's pane, while the list's place is open. */
  const shownEditor = () => (api.getState().open?.kind === LIST.kind ? api.own()?.editor ?? null : null);

  /** The list's "Take the Sheets tour" (my-sheets.js), where the list shows. */
  const tourLink = () => api.own()?.el.querySelector(".desk-sheet__tour") ?? null;

  /**
   * The editor the tour acts on, the one in the list's pane, in example mode:
   * where the reader has gone elsewhere (a sheet opened from the list, a
   * place in the sidebar), the list's place again, in a new pane.
   */
  function editor() {
    let ed = shownEditor();
    if (!ed) {
      api.renew();
      api.setState({ ...api.getState(), open: LIST });
      ed = shownEditor();
    }
    ed?.setExample(true);
    return ed;
  }

  /** The tour's sheet in `ed`, from `template`, in memory. */
  function startSheet(ed, template = TEMPLATE) {
    ed.setExample(true);
    ed.startFrom(template);
    state.sheetId = ed.sheet()?.id ?? null;
  }

  /**
   * The editor showing the tour's own sheet: started from the Bible study
   * template where the editor shows anything else (the list, or nothing yet).
   * A new sheet the reader started from the list's templates during the
   * tour, never written, is the tour's from then on.
   */
  function ensureSheet() {
    if (!state) return null;
    const ed = editor();
    if (!ed) return null;
    const s = ed.sheet();
    if (s && ed.unwritten() && s.id !== state.sheetId) state.sheetId = s.id;
    if (!s || s.id !== state.sheetId) startSheet(ed);
    return ed;
  }

  /** The list's head row, once the list is drawn (it reads the notebook first). */
  const listHead = (ed) => ed.el.querySelector(".desk-sheet__list > .desk-sheet__list-head");

  /** The editor showing the list, which it shows again if it shows a sheet. */
  async function ensureList(live) {
    const ed = editor();
    if (!ed) return null;
    if (ed.sheet()) ed.showList();
    const head = await waitFor(() => listHead(ed));
    return live() && head ? ed : null;
  }

  /** A card's place beside the sheet's page, where its own thing isn't there. */
  const besideSheet = (ed) => ({ el: ed.el.querySelector(".desk-sheet__sheet-view") ?? ed.el, side: "left", marks: [] });

  /** The card of the sheet's first passage, or null. */
  function passageCard(ed) {
    const m = ed.sheet()?.modules.find((x) => x.type === "passage");
    return m ? ed.el.querySelector(`.desk-sheet__module[data-module-id="${CSS.escape(m.id)}"]`) : null;
  }

  /**
   * The tour's passage on its sheet, added in memory where the sheet has
   * none: up to two verses of the passage Study follows, from its verse, read
   * from the chapter's page as any passage is. Resolves the passage's card,
   * or null.
   */
  async function ensurePassage(ed, live) {
    if (ed.sheet()?.modules.some((x) => x.type === "passage")) return passageCard(ed);
    const p = await api.passage();
    if (!p || !live()) return null;
    const start = p.verse ?? 1;
    const end = Math.max(start, Math.min(start + 1, verseCount(p.bookKey, p.chapter)));
    let text = null;
    try {
      const source = await loadChapterPage(p.bookKey, p.chapter);
      text = source.textBox ? source.anchorText() : null;
    } catch (_) {} // offline: the passage is added unread, and its card says so
    // Only onto the tour's own sheet, while the step is still showing: a
    // step the reader has moved past, or a tour that has ended, adds nothing.
    if (!live() || !state || ed.sheet()?.id !== state.sheetId) return null;
    await ed.addPassage(passageFromVerses(text, { bookKey: p.bookKey, chapter: p.chapter }, start, end, ed.contentVersion()));
    return live() ? passageCard(ed) : null;
  }

  /* ── What the steps do ────────────────────────────────────────── */

  // Each is handed `live()`, false once the reader has moved on or the tour
  // has ended, so a step that waited does nothing more.
  const STEPS = {
    // The list, beside its head's buttons, with them and the rows marked.
    async list({ live }) {
      const ed = await ensureList(live);
      if (!ed) return null;
      const head = listHead(ed);
      const acts = head.querySelector(".desk-sheet__list-acts");
      const at = drawn(acts) ? acts : head;
      const rows = ed.el.querySelector(".desk-sheet__list > .desk-lists__rows");
      return { el: at, marks: [at, drawn(rows) ? rows : null].filter(Boolean) };
    },

    // The templates, open as "New sheet…" opens them. Choosing nothing, the
    // step makes nothing; a choice makes the tour's sheet, in memory.
    async templates({ live }) {
      const ed = await ensureList(live);
      if (!ed) return null;
      const chooser = ed.el.querySelector(".desk-sheet__list > .desk-sheet__templates");
      if (!chooser) return null;
      if (chooser.hidden) {
        const fresh = ed.el.querySelector('.desk-sheet__list [data-focus-key="new-sheet"]');
        if (fresh) fresh.click();
        else chooser.toggle?.();
      }
      later(() => {
        if (chooser.isConnected && !chooser.hidden) chooser.shut?.();
      });
      bring(chooser);
      return { el: chooser, side: "right", marks: [chooser] };
    },

    // The tour's sheet, its first part chosen, so that part's controls line
    // shows above it, marked. The card goes above the part where neither side
    // of it holds the card (`tight`), clear of the line.
    async parts({ live }) {
      const ed = ensureSheet();
      if (!ed) return null;
      const first = await waitFor(() => ed.el.querySelector(".desk-sheet__modules > .desk-sheet__module"));
      if (!live()) return null;
      if (!first) return besideSheet(ed);
      ed.choosePart(first.dataset.moduleId);
      later(() => ed.choosePart(null));
      bring(first);
      const head = first.querySelector(":scope > .desk-sheet__module-head");
      return { el: first, side: "left", tight: true, marks: [head ?? first] };
    },

    // The passage form a template's reading part opens by itself while the
    // sheet has no passage; once it has one, the reading part.
    async passage({ live }) {
      const ed = ensureSheet();
      if (!ed) return null;
      const form = await waitFor(() => ed.el.querySelector(".desk-sheet__insert-form"), 600);
      if (!live()) return null;
      if (form) {
        bring(form);
        // Above the form where it fills the column, so its Add button shows.
        return { el: form, side: "left", tight: true, marks: [form] };
      }
      const reading = passageCard(ed) ?? ed.el.querySelector(".desk-sheet__modules > .desk-sheet__module");
      if (!reading) return besideSheet(ed);
      bring(reading);
      return { el: reading, side: "left", tight: true, marks: [reading] };
    },

    // A passage added for the tour, chosen, with the menu at its words open
    // on a key term (its line's "Try a key term," E293), or, where it has
    // blanks already or no key term, its All blanks open; "Footnotes" marked
    // too. Offline (no chapter read, so no blanks), beside the passage itself.
    async blanks({ live }) {
      const ed = ensureSheet();
      if (!ed) return null;
      const card = await ensurePassage(ed, live);
      if (!live()) return null;
      if (!card) return besideSheet(ed);
      ed.choosePart(card.dataset.moduleId);
      later(() => ed.choosePart(null));
      const tools = await waitFor(() => {
        const t = card.querySelector(".desk-sheet__passage-tools");
        return t && !t.hidden ? t : null;
      }, PASSAGE_WAIT);
      if (!live()) return null;
      if (!tools) {
        bring(card);
        return { el: card, side: "left", tight: true, marks: [card] };
      }
      const toggles = Array.from(tools.querySelectorAll(".desk-sheet__float-btn"));
      const notes = toggles.find((b) => b.textContent.trim() === "Footnotes") ?? null;
      const tryTerm = tools.querySelector(".desk-sheet__try");
      bring(card);
      if (tryTerm) {
        // As a mouse press, so the menu opens without taking focus from the
        // tour's card (a key's press puts focus in it).
        tryTerm.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
        const menu = await waitFor(() => {
          const m = card.querySelector(".desk-sheet__blank-menu");
          return m && !m.hidden ? m : null;
        }, 600);
        // A press outside closes it without moving focus (blank-menu.js).
        later(() => document.dispatchEvent(new Event("pointerdown")));
        if (!live()) return null;
        return { el: menu ?? card, side: "left", tight: true, marks: [tryTerm, menu, notes].filter(Boolean) };
      }
      const blanks = toggles.find((b) => b.textContent.trim().startsWith("All blanks") && !b.closest("[hidden]")) ?? null;
      if (blanks?.getAttribute("aria-expanded") !== "true") blanks?.click();
      later(() => {
        if (blanks?.isConnected && blanks.getAttribute("aria-expanded") === "true") blanks.click();
      });
      const float = blanks ? document.getElementById(blanks.getAttribute("aria-controls")) : null;
      return { el: drawn(float) ? float : card, side: "left", tight: true, marks: [blanks, notes, drawn(float) ? float : null].filter(Boolean) };
    },

    // The row under the page that adds the rest (not a passage form's row of
    // the same class).
    async words({ live }) {
      const ed = ensureSheet();
      if (!ed || !live()) return null;
      const row = ed.el.querySelector(".desk-sheet__add > .desk-sheet__add-row");
      if (!row) return besideSheet(ed);
      bring(row);
      return { el: row, side: "left", tight: true, marks: [row] };
    },

    // The sheet's row: the two copies above the page, Print…, Share…, and
    // More, which act on the copy the page shows.
    async print({ live }) {
      const ed = ensureSheet();
      if (!ed || !live()) return null;
      const end = ed.el.querySelector(".desk-sheet__top-end");
      if (!end) return besideSheet(ed);
      const copies = ed.el.querySelector(".desk-sheet__copies .kit-tabs");
      const more = ed.el.querySelector(".desk-sheet__top-end .desk-sheet__more");
      return { el: end, marks: [copies, rowButton(ed, "Print…"), rowButton(ed, "Share…"), more].filter(Boolean) };
    },

    async present({ live }) {
      const ed = ensureSheet();
      if (!ed || !live()) return null;
      const present = rowButton(ed, "Present");
      if (!present) return besideSheet(ed);
      return { el: present, marks: [present] };
    },
  };

  /* ── Starting and ending ──────────────────────────────────────── */

  function start({ only = null } = {}) {
    // Not over another tour, whose run this runner doesn't know (TR7-6).
    if (runner.running() || touring()) return;
    // Every step is a `notebook` one: where the browser keeps no notebook,
    // there is no tour.
    const steps = planTour({
      available: new Set(SHEET_TOUR_STEPS.map((s) => s.id)), only, canKeep: api.canKeep,
      steps: SHEET_TOUR_STEPS, parts: SHEET_TOUR_PARTS,
    });
    if (!steps.length) return;
    // Noted before the tour's pane takes the place of what was pressed.
    const from = document.activeElement;
    const mine = api.getState();
    api.closeMenus?.();
    api.freeze(true);
    // The list's place in a pane of the tour's own, even where the list was
    // open already (always a new state, which the page's `commit` draws).
    api.renew();
    api.setState({ ...mine, open: LIST });
    if (!api.own()?.editor) {
      try {
        api.renew();
        api.setState(mine);
      } finally {
        api.freeze(false);
      }
      return;
    }
    // Seen from the moment it starts, so ending early is the same as ending.
    saveSheetTourList(withSeen(parseTourState(getSheetTourRaw(), SHEET_TOUR_STEPS).list, SHEET_TOUR_STEPS.map((s) => s.id)));
    state = { mine, sheetId: null };
    runner.start({
      steps,
      act: (step, o) => STEPS[step.id]?.(o) ?? null,
      // `body` (a start by the address) is no place to return to, nor is the
      // list's "Take the Sheets tour," which went with the reader's pane: the
      // fallback then (TR7-9).
      returnTo: from instanceof HTMLElement && from !== document.body ? from : null,
      returnFallback: () => tourLink() ?? api.helpButton ?? null,
      finish,
    });
  }

  /**
   * The reader's state back, in a pane made again (the tour's goes, and its
   * sheet, never written, with it), then saving on again. Where the reader
   * was in the list, the runner waits for its "Take the Sheets tour" to be
   * drawn again, so focus lands there.
   */
  function finish() {
    const back = state?.mine ?? null;
    state = null;
    try {
      api.renew();
      if (back) api.setState(back);
    } finally {
      api.freeze(false);
    }
    return back?.open?.kind === LIST.kind ? waitFor(tourLink, 1000) : null;
  }

  return { start, running: runner.running };
}
