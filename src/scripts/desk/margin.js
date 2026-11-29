// src/scripts/desk/margin.js
//
// Puts the Notebook panel in the right margin beside the reading column
// (src/lib/desk-margin.mjs has the rules). The panel sits in a "rail": an
// absolutely positioned strip running down the margin to just above the seam
// where the page meets the footer's colour (a license band above the footer
// counts as footer; on an article it ends at the bottom of the card; see
// desk-frame.js). It starts so that the panel's "Notebook" heading lines up
// with the top of the page's own heading ("Romans 8"; BVJ, 2026-10-06).
// Inside it the panel is sticky, so it starts there and pins EDGE from the
// top of the window as the reader scrolls. Its height is set so its bottom
// stays EDGE above the bottom of the window, or at the rail's end once that
// comes into view.
//
// The rail is re-placed whenever the column or the page changes size (a new
// text size from the Display tray, a window resize, the header's search strip
// opening). When the margin is too narrow, the column's own elements (the
// page's `move` list) are translated left only as far as the panel needs.
// Nothing reflows, so the reader's line stays put, and full-width bands such
// as the license band keep their full width.
//
// Where even that leaves no room (a narrow window), the notebook floats
// (BVJ, 2026-10-07): expanded, the panel lies over the ends of the lines;
// collapsed, the rail holds only a tab at the window's edge, clear of the
// text. Either way the column moves only as far as the tab needs, so
// expanding and collapsing never moves the text there either.
//
// In the margin the reader can minimize it to the same tab (BVJ,
// 2026-10-09). It starts minimized (BVJ, 2026-10-13), and the reader's choice
// is remembered
// (localStorage['lit-desk-min']: "1" minimized, "0" restored) so the next
// page opens the same way, unless the reader chose a start of their own on
// the notebook page (src/lib/desk-start.mjs); pressing Notebook or the tab
// restores the panel.
//
// The open notebook keeps its room whether it is expanded or minimized
// (Featherboa's Phase 5, BS-15: opening and closing the panel moves no
// scripture, which reverses BVJ's "only the expanded notebook makes room" of
// 2026-10-14). A chapter's column is the same open or closed, Featherboa's
// three columns' text (global.css, ScriptureLayout.astro), and the panel
// takes the 320 margin. While it is open (`data-desk-expanded`, which this
// file owns) the kept widths apply, and the column moves left as far as the
// expanded panel needs where the margin is too narrow. Minimized, the tab
// waits at the window's edge beside that same column. Floating, the column
// moves only as far as the tab needs (placeFloating), expanded or not. Only
// opening a closed notebook and closing it (a reader's "Closed" start, the
// tour putting things back) can move the text, and only where the margin
// can't hold the panel or the reader kept widths; the reader's line is held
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
// (widths.js). With widths kept, those place everything instead: the
// notebook at the window's edge at the kept width (minimized, its tab at the
// edge), the column (set by global.css from the same values) GAP before it,
// nothing moved by a translate. Where they don't fit at all, the ordinary
// placement takes over.
//
// Floating and expanded, it would hide a link or a footnote reference that
// keyboard focus reaches under it, and no scrolling brings that out (the
// panel covers the page sideways). So when focus lands on something the
// panel hides, the notebook folds to its tab, as Escape folds it, without
// remembering the fold (Audit 8, XA8-14; WCAG 2.4.11).
//
// Only loaded on a page with a reading column (desk-gate.js checks
// readingSurface first).

import {
  EDGE,
  KEEP_LEFT,
  MOVE_PROP,
  TAB_EDGE,
  TAB_WIDTH,
  nextCollapsed,
  panelHeight,
  placeFloating,
  placeInMargin,
} from "../../lib/desk-margin.mjs";
import { READING_SURFACES, readingSurface } from "../desk-frame.js";
import { WIDTHS_EVENT, createWidths, keptFloatWidth } from "./widths.js";
import { createFloatResize } from "./float-resize.js";
import { MIN_KEY, startState } from "../../lib/desk-start.mjs";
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
 *   the minimized tab, which the widths never move.
 * @returns {{ show: (opts?: { expand?: boolean, remember?: boolean }) => void, hide: () => void,
 *   collapse: () => void, expand: (opts?: { remember?: boolean }) => void,
 *   state: () => { floating: boolean, collapsed: boolean }, destroy: () => void }}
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
  // Where the panel starts: its "Notebook" heading level with the page's
  // heading, or (`start`) its top edge level with an element's top edge.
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
  // Whether that showing is remembered: the tour's isn't (BA33).
  let openingKept = true;
  // The reader's own minimize, as opposed to collapsing because it floats.
  let minimized = true;
  try { minimized = startState((k) => localStorage.getItem(k)).minimized; } catch (_) {}
  // `remember: false` changes this page alone: the tour expands the notebook
  // to show it and writes nothing, so a tour cut short by a reload or a link
  // leaves the next page as the reader had it (BA33).
  const keepMinimized = (on, remember = true) => {
    minimized = on;
    if (!remember) return;
    try { localStorage.setItem(MIN_KEY, on ? "1" : "0"); } catch (_) {}
  };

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

  // Down to EDGE above the bottom of the window, wherever the panel's top is:
  // it pins EDGE below the header and the place line, which stay at the
  // window's top (desk.css, `.desk-panel`'s sticky top, read back here).
  function fitHeight() {
    const pin = Number.parseFloat(getComputedStyle(panel).top);
    panel.style.height = `${panelHeight(rail.getBoundingClientRect(), window.innerHeight, Number.isFinite(pin) ? pin : EDGE)}px`;
  }

  // The room the last placement kept, to tell when the Notebook grows.
  let lastDock = 0;

  function place() {
    const before = { floating, collapsed };
    if (!open) {
      setExpanded(false);
      setShift(0);
      widths?.clear();
      widths?.hideHandles();
      floatEdge.update({ visible: false });
      rail.hidden = true;
      floating = collapsed = false;
      root.style.removeProperty("--desk-dock-width");
      centerBar();
      lastDock = 0;
      report(before);
      return;
    }
    // Open, the page has the notebook's room, minimized or not (BS-15), set
    // first, since everything below measures the column it gives.
    setExpanded(true);
    const viewport = root.clientWidth;
    const wasFloating = floating;
    // The collapsed notebook's tab, at the window's edge, beside a column
    // moved `by`: the expanded placement's move in the margin, so minimizing
    // and restoring never move the text.
    const tabAt = (by) => ({ left: viewport - TAB_EDGE - TAB_WIDTH, width: TAB_WIDTH, shift: by });
    // The reader's widths, where kept and where they fit. Applied first, since
    // they set the column (global.css) that everything else measures.
    const lay = widths?.layout() ?? null;
    let box;
    if (opening) keepMinimized(false, openingKept);
    if (lay && !lay.over) {
      widths.apply(lay);
      floating = false;
      collapsed = nextCollapsed({ floating, wasFloating, collapsed, opening, minimized });
      opening = false;
      box = collapsed ? tabAt(0) : { left: lay.panelLeft, width: lay.width, shift: 0 };
    } else {
      widths?.clear();
      // A chapter keeps room on its left for a footnote's Pin (E81).
      const keepLeft = studyColumn ? KEEP_LEFT : 0;
      const m = { viewport, column: columnBox(), main: main.getBoundingClientRect(), shift, keepLeft };
      const at = placeInMargin(m);
      floating = at.over;
      collapsed = nextCollapsed({ floating, wasFloating, collapsed, opening, minimized });
      opening = false;
      if (floating) {
        // The tab never lies over the text, so the column moves, but only as
        // far as the tab needs (often not at all), expanded or folded.
        const f = placeFloating({ ...m, width: keptFloatWidth() });
        box = collapsed ? { ...f.tab, shift: f.shift } : { ...f.panel, shift: f.shift };
      } else {
        box = collapsed ? tabAt(at.shift) : at;
      }
    }
    setShift(box.shift);

    // Measured after the move, in document coordinates. The panel is shown
    // first so its own heading can be measured: the rail starts that far
    // above the page's heading. The collapsed tab starts level with the top
    // of the heading's capitals.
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
    if (!collapsed) fitHeight();
    // The handles run down the same stretch as the panel, in the margin only.
    if (widths && !floating && !collapsed) {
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

  // Scrolling moves the panel's top (natively, being sticky) until it pins,
  // and brings the rail's end into view at the footer; the height follows.
  let fitting = false;
  const onScroll = () => {
    if (!open || collapsed || fitting) return;
    fitting = true;
    requestAnimationFrame(() => {
      fitting = false;
      fitHeight();
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  /** Fold to the tab; `remember: false` for a fold the reader didn't ask for. */
  function fold(remember = true) {
    if (collapsed) return;
    collapsed = true;
    keepMinimized(true, remember);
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
      if (railHides(target, rail)) fold(false);
    });
  };
  document.addEventListener("focusin", onFocusIn);

  return {
    // `expand`: the reader asked to see it, so it opens expanded even in a
    // narrow window. Restoring it on a new page doesn't.
    show({ expand = false, remember = true } = {}) {
      open = true;
      opening = expand;
      openingKept = remember;
      place();
    },
    hide() {
      open = false;
      place();
    },
    collapse: () => fold(),
    expand({ remember = true } = {}) {
      if (!collapsed) return;
      collapsed = false;
      keepMinimized(false, remember);
      place();
      onChange({ floating, collapsed });
    },
    state: () => ({ floating, collapsed }),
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
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener(WIDTHS_EVENT, onWidths);
      document.removeEventListener("focusin", onFocusIn);
      rail.remove();
    },
  };
}
