// src/scripts/desk/margin.js
//
// Puts the Notebook panel in the right margin beside the reading column
// (src/lib/desk-margin.mjs has the rules). The panel sits in a "rail": an
// absolutely positioned strip running down the margin to the seam where the
// page meets the footer (on an article it ends at the bottom of the card; see
// desk-frame.js). On a chapter it starts at the top of <main>, right under
// the place line (the surface's `start`), so it runs beside every chapter
// the page has read on into, above the page's own as well as below (BVJ,
// 2026-11-29: John 3, opened from the passage picker, had no Notebook beside
// chapters 1 and 2 while the rail started at its heading). Elsewhere it
// starts so that the panel's "Notebook" heading lines up with the top of the
// page's own heading (BVJ, 2026-10-06).
//
// Inside it the panel is sticky, and its height never changes as the reader
// scrolls (BVJ, 2026-11-29: "it shouldn't be height adjustable anymore"):
// beside the text it is the window's height less the place line, pinned
// where the line sits while the header is away, its top under the header
// while it shows (pane-still.js keeps its list still), and floating it is a
// card of the window's height less the header, the line, and a gap above and
// below (desk.css). Where the page can't show all of it, at the top of the
// page or the footer, the rest is hidden above or below the window.
//
// The rail is re-placed whenever the column or the page changes size (a new
// text size from the Display tray, a window resize, the header's search strip
// opening). When the margin is too narrow, the column's own elements (the
// page's `move` list) are translated left only as far as the panel needs.
// Nothing reflows, so the reader's line stays put, and full-width bands
// keep their full width.
//
// Where even that leaves no room (a narrow window), the notebook floats
// (BVJ, 2026-10-07): expanded, the panel lies over the ends of the lines;
// collapsed, the rail holds only a tab at the window's edge, clear of the
// text. Either way the column moves only as far as the tab needs, so
// expanding and collapsing never moves the text there either.
//
// Beside the text it is the Read page's right pane (BVJ, 2026-11-29: three
// panes, the reader's note and bookmark icons on the left, the text in the
// middle, the Notebook on the right "with no option to close or minimize
// it"), so there it is never folded. It has no box of its own there (BVJ,
// 2026-11-29): the page's background, and a hairline down the rail's left
// edge (desk.css) that meets the place line's progress line at the top and
// the footer's line at the bottom. <html data-desk-panes> says so, which
// Layout.astro's pre-paint script stamps where the first placement will
// hold the panes (firstPaint's `panes`) and this file keeps in step, on
// while the Notebook is open beside the text and off where it floats. Only
// floating does it fold to its tab, starting folded, and the reader opens
// and folds it there; nothing about it is remembered (the start setting and
// its keys retired with the panes; src/lib/desk-start.mjs).
//
// The open notebook keeps its room (Featherboa's Phase 5, BS-15: opening
// and closing the panel moves no scripture, which reverses BVJ's "only the
// expanded notebook makes room" of 2026-10-14). A chapter's column is the
// same open or closed, Featherboa's three columns' text (global.css,
// ScriptureLayout.astro), and the panel takes the 320 margin. While it is
// open (`data-desk-expanded`, which this file owns) the kept widths apply,
// and the column moves left as far as the panel needs where the margin is
// too narrow, keeping the left pane folded to its icons (KEEP_LEFT).
// Floating, the column moves only as far as the tab needs (placeFloating),
// expanded or not. Only opening a closed notebook and closing it (the tour
// putting things back) can move the text, and only where the margin can't
// hold the panel or the reader kept widths; the reader's line is held
// (keepReadingPlace).
//
// A Chapter View chapter opening with the notebook open is already moved
// when this loads (E137): Layout.astro's pre-paint script works out the move
// the first placement will make (firstPaint, desk-margin.mjs) and stamps it
// as --desk-move, which global.css draws, so the page paints once, in place,
// rather than unmoved and then moved. The rail takes that move over as it
// is made (takeOverMove): the same translate, now its own, and the stamp
// gone, so every later move and the move back are this file's as before.
//
// On a Chapter View chapter, with the notebook in the margin, the reader can
// drag the widths of the left margin, the LIT and the notebook
// (widths.js), the lines between the three panes. With widths kept, those
// place everything instead: the notebook at the window's edge at the kept
// width, the column (set by global.css from the same values) GAP before it,
// nothing moved by a translate. Where they don't fit at all, the ordinary
// placement takes over. A chapter's column that opens wider than 660px
// (OpenDyslexic's 45 characters) and leaves the Notebook no room is placed
// the same way, given way toward 660 before the Notebook floats over its
// lines (giveWay, desk-margin.mjs; BVJ, 2026-12-01, Q146), with nothing kept
// and no line to drag, since its text is already under 45 characters.
//
// Floating and expanded, it would hide a link or a footnote reference that
// keyboard focus reaches under it, and no scrolling brings that out (the
// panel covers the page sideways). So when focus lands on something the
// panel hides, the notebook folds to its tab, as Escape folds it (Audit 8,
// XA8-14; WCAG 2.4.11).
//
// Only loaded on a page with a reading column (desk-gate.js checks
// readingSurface first).

import {
  EDGE,
  KEEP_LEFT,
  MOVE_PROP,
  chapterUnits,
  giveWay,
  nextCollapsed,
  placeFloating,
  placeInMargin,
} from "../../lib/desk-margin.mjs";
import { READING_SURFACES, readingSurface } from "../desk-frame.js";
import { WIDTHS_EVENT, applyWidths, clearWidths, createWidths, keptFloatWidth } from "./widths.js";
import { createFloatResize } from "./float-resize.js";
import { keepReadingPlace } from "../keep-reading-place.js";
import { keepClearOfDock } from "../lit-panel.js";

/**
 * @param {HTMLElement} panel the Notebook panel, which this moves into the rail
 * @param {HTMLElement} tab the collapsed notebook's tab, likewise
 * @param {(state: { floating: boolean, collapsed: boolean }) => void} onChange
 *   told whenever the notebook starts or stops floating, or collapses or
 *   expands, including when a placement does it (a window narrowed under it)
 * @param {{ widths?: boolean }} [options] `widths: false` leaves out the
 *   dragged widths: the desk's first stage (first-stage.js) only ever shows
 *   the floating notebook's tab, which the widths never move, and hands the
 *   page to the shell once the panes hold.
 * @returns {{ show: (opts?: { expand?: boolean }) => void, hide: () => void,
 *   collapse: () => void, expand: () => void,
 *   state: () => { floating: boolean, collapsed: boolean }, destroy: () => void }}
 *   `collapse` and `expand` act only where it floats: beside the text it is
 *   the right pane, never folded.
 *   `destroy` hides the rail and stops listening: the first stage handing
 *   the page over to the panel's own rail. The column is left as it is, its
 *   measure and its move, the move stamped again for the next rail to take
 *   over (takeOverMove), so nothing reflows or moves between the two.
 */
/**
 * Whether the rail hides `el`: the topmost thing at the middle of its box is
 * the rail's (XA8-14). Hit-tested rather than compared box to box, so
 * whatever lies over the notebook (a shared panel, a floating window, the
 * undo bar) counts as on top of it, and the rail's empty part, which takes
 * no pointer, counts as nothing.
 * @param {Element} el
 * @param {Element} rail
 */
export function railHides(el, rail) {
  if (!(el instanceof Element) || rail.contains(el)) return false;
  const r = el.getBoundingClientRect();
  if (!r.width && !r.height) return false;
  const hit = document.elementFromPoint?.(r.left + r.width / 2, r.top + r.height / 2);
  return !!hit && rail.contains(hit);
}

export function createRail(panel, tab, onChange = () => {}, { widths: withWidths = true } = {}) {
  const root = document.documentElement;
  const main = document.querySelector("main");
  const surface = readingSurface();
  const columnEls = surface.column.map((s) => document.querySelector(s)).filter(Boolean);
  // Where the rail starts: (`start`) level with an element's top edge, as a
  // chapter's starts with <main>, or else with the panel's "Notebook"
  // heading level with the page's heading.
  const startEl = surface.start ? document.querySelector(surface.start) : null;
  const titleEl = (surface.title && document.querySelector(surface.title)) || main;
  // An element inside another one that moves would move twice, and the next
  // placement would then measure the double move and undo it (the glossary's
  // entries sit inside its hero's wrap), so only the outermost are kept.
  const moveEls = surface.move
    .flatMap((s) => [...document.querySelectorAll(s)])
    .filter((el, _, all) => !all.some((other) => other !== el && other.contains(el)));
  // Where the panel's travel ends, in document coordinates: the page's seam
  // (desk-frame.js), or EDGE above the end of <main> where it has none.
  const endEl = surface.end ? document.querySelector(surface.end.selector) : null;
  const endY = () => {
    if (!endEl) return main.getBoundingClientRect().bottom + window.scrollY - EDGE;
    const box = endEl.getBoundingClientRect();
    return (surface.end.at === "top" ? box.top : box.bottom) + window.scrollY - surface.end.gap;
  };

  const rail = document.createElement("div");
  rail.className = "desk-rail";
  rail.hidden = true;
  rail.append(panel, tab);
  document.body.append(rail);
  const panelTitle = panel.querySelector(".desk-panel__title") ?? panel;
  // The draggable widths: Chapter View chapters only (the first surface).
  const studyColumn = surface === READING_SURFACES[0] ? columnEls[0] : null;
  const widths = studyColumn && withWidths ? createWidths({ column: studyColumn, panel, onChange: () => place() }) : null;
  // The floating panel's left edge, which the reader drags to change its width.
  const floatEdge = createFloatResize(panel, () => place());

  let open = false;
  // How far left the column is moved, in px: the move the page was painted
  // with, where the pre-paint script stamped one (E137), else none yet.
  let shift = takeOverMove();
  // Floating (the margin can't hold the panel) and collapsed to its tab.
  // `opening` is the reader pressing Notebook, which asks to see it.
  let floating = false;
  let collapsed = false;
  let opening = false;

  // The top of the capital letters on an element's first line, in the
  // window: the box of its first character, moved down by the space its font
  // leaves above a capital. Two headings of different sizes then line up by
  // their capitals, the way the eye compares them, rather than by their boxes
  // (a larger font leaves more room above its capitals).
  const measure = document.createElement("canvas").getContext("2d");
  // Text a reader doesn't see is skipped: the glossary's entry headings open
  // with an off-screen label for the site search (.sr-only), which would
  // otherwise stand in for the heading's first letter.
  const visibleText = (n) =>
    /\S/.test(n.nodeValue) && !n.parentElement?.closest(".sr-only, [hidden]");
  const capTop = (el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (visibleText(n) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP),
    });
    const node = walker.nextNode();
    if (!node) return el.getBoundingClientRect().top;
    const i = node.nodeValue.search(/\S/);
    const range = document.createRange();
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    const top = range.getBoundingClientRect().top;
    const cs = getComputedStyle(node.parentElement);
    measure.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = measure.measureText(node.nodeValue[i]);
    const above = m.fontBoundingBoxAscent - m.actualBoundingBoxAscent;
    return top + (Number.isFinite(above) ? above : 0);
  };

  const columnBox = () => {
    const rects = columnEls.map((el) => el.getBoundingClientRect());
    return { left: Math.min(...rects.map((r) => r.left)), right: Math.max(...rects.map((r) => r.right)) };
  };

  // The undo bar stays under the text, not the window, with the Notebook
  // closed too (Q147): the text sits left of center in the three columns,
  // and moves with the window's width (SZ-20), so this follows every
  // placement and, while closed, every resize (`schedule`).
  const centerBar = () => {
    if (!columnEls.length) return;
    const col = columnBox();
    root.style.setProperty("--desk-bar-center", `${(col.left + col.right) / 2}px`);
  };

  // The page's room-making state, on while the notebook is open. Setting it
  // narrows or widens the column, so the reader's line is held through it.
  function setExpanded(on) {
    if (root.hasAttribute("data-desk-expanded") === on) return;
    keepReadingPlace(() => root.toggleAttribute("data-desk-expanded", on));
  }

  /**
   * Take over the move the page was painted with (E137): Layout.astro's
   * pre-paint script stamps it on <html> as MOVE_PROP, a translate that
   * global.css draws on a chapter's column. It becomes this rail's own
   * inline translate, in the same task, so nothing moves, and the stamp
   * goes, so setShift's "" really is no move. Returns how far left that
   * is, in px; 0 with no stamp, or on a page the stamp isn't drawn on.
   */
  function takeOverMove() {
    const stamped = -parseFloat(root.style.getPropertyValue(MOVE_PROP));
    root.style.removeProperty(MOVE_PROP);
    if (!studyColumn || !root.hasAttribute("data-desk-expanded") || !(stamped > 0)) return 0;
    for (const el of moveEls) el.style.translate = `${-stamped}px 0`;
    return stamped;
  }

  function setShift(next) {
    if (next === shift) return;
    shift = next;
    for (const el of moveEls) el.style.translate = next ? `${-next}px 0` : "";
    // The margin notes (notes-margin.js) measure from the column, and a
    // translate fires no resize.
    document.dispatchEvent(new CustomEvent("desk:column-moved"));
  }

  // The room the last placement kept, to tell when the Notebook grows.
  let lastDock = 0;

  // A chapter's column given way toward 660 for the Notebook (Q146), worked
  // out from the units the pre-paint script works it out from, so the first
  // placement meets the page's stamp exactly; null where it needn't or can't.
  const givenWay = (viewport) =>
    giveWay({
      viewport,
      ...chapterUnits({
        face: root.getAttribute("data-font") || "",
        size: root.getAttribute("data-size") || "",
        rootPx: parseFloat(getComputedStyle(root).fontSize),
      }),
    });

  function place() {
    const before = { floating, collapsed };
    if (!open) {
      setExpanded(false);
      setShift(0);
      clearWidths();
      widths?.hideHandles();
      floatEdge.update({ visible: false });
      rail.hidden = true;
      floating = collapsed = false;
      root.removeAttribute("data-desk-panes");
      root.style.removeProperty("--desk-dock-width");
      centerBar();
      lastDock = 0;
      report(before);
      return;
    }
    // Open, the page has the notebook's room (BS-15), set first, since
    // everything below measures the column it gives.
    setExpanded(true);
    const viewport = root.clientWidth;
    const wasFloating = floating;
    // The reader's widths, where kept and where they fit. Applied first, since
    // they set the column (global.css) that everything else measures.
    const lay = widths?.layout() ?? null;
    let box;
    // Whether the column has given way for the Notebook (Q146).
    let gave = null;
    if (lay && !lay.over) {
      applyWidths(lay);
      floating = false;
      collapsed = nextCollapsed({ floating, wasFloating, collapsed, opening });
      opening = false;
      box = { left: lay.panelLeft, width: lay.width, shift: 0 };
    } else {
      clearWidths();
      // A chapter keeps its left pane, folded to its icons (KEEP_LEFT: a
      // note's circle and a bookmark's lane; the three panes, BVJ
      // 2026-11-29).
      const keepLeft = studyColumn ? KEEP_LEFT : 0;
      const m = { viewport, column: columnBox(), main: main.getBoundingClientRect(), shift, keepLeft };
      const at = placeInMargin(m);
      // No room beside a chapter's column that opens wider than 660: it gives
      // way toward 660 before the Notebook floats over its lines (Q146).
      gave = at.over && studyColumn ? givenWay(viewport) : null;
      if (gave) applyWidths(gave);
      floating = at.over && !gave;
      collapsed = nextCollapsed({ floating, wasFloating, collapsed, opening });
      opening = false;
      if (gave) {
        box = { left: gave.panelLeft, width: gave.width, shift: 0 };
      } else if (floating) {
        // The tab never lies over the text, so the column moves, but only as
        // far as the tab needs (often not at all), expanded or folded.
        const f = placeFloating({ ...m, width: keptFloatWidth() });
        box = collapsed ? { ...f.tab, shift: f.shift } : { ...f.panel, shift: f.shift };
      } else {
        box = at;
      }
    }
    // The Read page's three panes: the Notebook beside a chapter's text, not
    // floating over it (never folded there: nextCollapsed).
    root.toggleAttribute("data-desk-panes", !!studyColumn && !floating);
    setShift(box.shift);

    // Measured after the move, in document coordinates. Without a `start`,
    // the panel is shown first so its own heading can be measured: the rail
    // starts that far above the page's heading, and the collapsed tab level
    // with the top of the heading's capitals. Its height is desk.css's.
    rail.style.left = `${box.left + window.scrollX}px`;
    rail.style.width = `${box.width}px`;
    rail.classList.toggle("desk-rail--floating", floating);
    rail.classList.toggle("desk-rail--collapsed", collapsed);
    rail.hidden = false;
    const top = startEl
      ? startEl.getBoundingClientRect().top + window.scrollY
      : collapsed
        ? capTop(titleEl) + window.scrollY
        : capTop(titleEl) + window.scrollY - (capTop(panelTitle) - panel.getBoundingClientRect().top);
    const bottom = endY();
    rail.style.top = `${top}px`;
    rail.style.height = `${Math.max(0, bottom - top)}px`;
    // The handles run down the same stretch as the panel, in the margin only,
    // and not where the column has given way, whose text can't narrow further.
    if (widths && !floating && !collapsed && !gave) {
      widths.placeHandles({ top, height: bottom - top, column: columnBox(), panelLeft: box.left });
    } else widths?.hideHandles();
    floatEdge.update({
      visible: floating && !collapsed,
      width: Math.round(box.width),
      viewport,
    });

    // For the floating panels (desk-frame.js) and the undo bar. From the
    // window's edge, scrollbar included, since that's what lit-panel.js
    // measures against (window.innerWidth).
    const dock = window.innerWidth - box.left;
    root.style.setProperty("--desk-dock-width", `${dock}px`);
    // A shared panel already open stays where it was put, so one the Notebook
    // has just grown under moves clear of it (BA28).
    if (dock > lastDock) keepClearOfDock();
    lastDock = dock;
    const col = columnBox();
    root.style.setProperty("--desk-bar-center", `${(col.left + col.right) / 2}px`);
    report(before);
  }

  function report(before) {
    if (before.floating !== floating || before.collapsed !== collapsed) onChange({ floating, collapsed });
  }

  // One placement per frame, however many observers fire. Closed, nothing is
  // placed, but the undo bar's center still follows the column.
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (open) place();
      else centerBar();
    });
  };
  const observer = new ResizeObserver(schedule);
  for (const el of [main, ...columnEls, document.querySelector(".site-header")]) if (el) observer.observe(el);
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  // Forgetting the widths re-places at once, inside the reset's
  // keepReadingPlace, so the reader's line holds through the reflow. A drag
  // places as it goes (widths.js).
  const onWidths = (e) => {
    if (!e.detail?.kept && open) place();
  };
  document.addEventListener(WIDTHS_EVENT, onWidths);
  // The headings are measured by their fonts' capitals, so place again once
  // the web fonts are in.
  document.fonts?.ready.then(schedule);

  /** Fold to the tab, where it floats; beside the text it is never folded. */
  function fold() {
    if (collapsed || !floating) return;
    collapsed = true;
    place();
    onChange({ floating, collapsed });
  }

  // Focus landing under the floating panel folds it (XA8-14). Checked a
  // frame later, once the browser has scrolled the focused element into view.
  const onFocusIn = (e) => {
    if (!open || !floating || collapsed) return;
    const target = e.target;
    requestAnimationFrame(() => {
      if (!open || !floating || collapsed || document.activeElement !== target) return;
      if (railHides(target, rail)) fold();
    });
  };
  document.addEventListener("focusin", onFocusIn);

  return {
    // `expand`: the reader asked to see it, so it opens expanded even in a
    // narrow window. A page opening doesn't: floating, it starts folded.
    show({ expand = false } = {}) {
      open = true;
      opening = expand;
      place();
    },
    hide() {
      open = false;
      place();
    },
    collapse: () => fold(),
    expand() {
      if (!collapsed) return;
      collapsed = false;
      place();
      onChange({ floating, collapsed });
    },
    state: () => ({ floating, collapsed }),
    /** Whether a width can be set here: the lines between the columns, or the floating Notebook's edge (Q436). */
    canSetWidths: () => Boolean(widths?.shown() || floatEdge.shown()),
    openWidths: (opener) => (widths?.shown() ? widths : floatEdge).openMenu(opener),
    destroy() {
      open = false;
      // The column stays put for the rail that takes over: its translate goes
      // back to the stamp it was painted with, which global.css draws while
      // data-desk-expanded stays on (E137), and the next rail takes it over.
      if (shift && studyColumn) root.style.setProperty(MOVE_PROP, `${-shift}px 0`);
      for (const el of moveEls) el.style.translate = "";
      widths?.hideHandles();
      floatEdge.update({ visible: false });
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
      document.removeEventListener(WIDTHS_EVENT, onWidths);
      document.removeEventListener("focusin", onFocusIn);
      rail.remove();
    },
  };
}
